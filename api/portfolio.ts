import crypto from 'node:crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { getAuthenticatedAdmin, getEnvValue } from './_lib/auth.js';

interface IncomingRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerResponse {
  status: (code: number) => ServerResponse;
  setHeader: (name: string, value: string | string[]) => void;
  json: (payload: Record<string, unknown>) => void;
  send: (body: Buffer | string) => void;
}

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
};

function parseBody(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  return null;
}

function getQueryParam(req: IncomingRequest, key: string): string {
  const fromObj = req.query?.[key];
  if (typeof fromObj === 'string') return fromObj;
  if (Array.isArray(fromObj) && typeof fromObj[0] === 'string') return fromObj[0];
  if (req.url) {
    try {
      const u = new URL(req.url, 'http://localhost');
      return u.searchParams.get(key) || '';
    } catch {
      return '';
    }
  }
  return '';
}

async function ensureTables(sql: NeonQueryFunction<false, false>) {
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_state (
      id TEXT PRIMARY KEY,
      overrides JSONB NOT NULL DEFAULT '{}'::jsonb,
      views BIGINT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_media (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    INSERT INTO portfolio_state (id, overrides, views)
    VALUES ('main', '{}'::jsonb, 0)
    ON CONFLICT (id) DO NOTHING
  `;
}

export default async function handler(req: IncomingRequest, res: ServerResponse): Promise<void> {
  const dbUrl = getEnvValue('DATABASE_URL') || getEnvValue('POSTGRES_URL');
  const action = getQueryParam(req, 'action');
  const mediaId = getQueryParam(req, 'media');

  // Serve uploaded media stored in PostgreSQL
  if (req.method === 'GET' && mediaId) {
    if (!dbUrl) {
      res.status(404).json({ error: 'Database not configured.' });
      return;
    }
    try {
      const sql = neon(dbUrl);
      await ensureTables(sql);
      const rows = (await sql`
        SELECT mime_type, data_base64, filename
        FROM portfolio_media
        WHERE id = ${mediaId}
        LIMIT 1
      `) as Array<{ mime_type: string; data_base64: string; filename: string }>;

      if (!rows || rows.length === 0) {
        res.status(404).json({ error: 'Media asset not found.' });
        return;
      }

      const row = rows[0];
      const buffer = Buffer.from(row.data_base64, 'base64');
      res.setHeader('Content-Type', row.mime_type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.status(200).send(buffer);
      return;
    } catch (err) {
      console.error('Error reading media from database:', err);
      res.status(500).json({ error: 'Failed to load media asset.' });
      return;
    }
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (!dbUrl) {
    if (req.method === 'GET') {
      res.status(200).json({
        dbMode: 'static',
        overrides: null,
        views: null,
      });
      return;
    }
    if (req.method === 'POST' && action === 'view') {
      res.status(200).json({ ok: true, dbMode: 'static', views: null });
      return;
    }
    res.status(503).json({
      error:
        'Persistent remote database (DATABASE_URL) is not configured on this deployment. Run locally with `pnpm dev` to persist directly to disk, or add a Neon PostgreSQL DATABASE_URL in Vercel Environment Variables.',
      code: 'DB_NOT_CONFIGURED',
    });
    return;
  }

  const sql = neon(dbUrl);

  try {
    await ensureTables(sql);

    if (req.method === 'GET') {
      const rows = (await sql`
        SELECT overrides, views, updated_at
        FROM portfolio_state
        WHERE id = 'main'
        LIMIT 1
      `) as Array<{ overrides: Record<string, unknown>; views: string | number; updated_at: string }>;

      const row = rows[0];
      res.status(200).json({
        dbMode: 'postgres',
        overrides: row?.overrides ?? {},
        views: Number(row?.views ?? 0),
        updatedAt: row?.updated_at ?? null,
      });
      return;
    }

    // Public profile view increment
    if (req.method === 'POST' && action === 'view') {
      const rows = (await sql`
        UPDATE portfolio_state
        SET views = views + 1
        WHERE id = 'main'
        RETURNING views
      `) as Array<{ views: string | number }>;
      res.status(200).json({ ok: true, dbMode: 'postgres', views: Number(rows[0]?.views ?? 0) });
      return;
    }

    // All mutations below require an authenticated Admin session
    const session = getAuthenticatedAdmin(req.headers?.cookie);
    if (!session.authenticated) {
      res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Panel.' });
      return;
    }

    // Upload image or PDF asset to Postgres media table
    if (req.method === 'POST' && action === 'upload') {
      const body = parseBody(req.body);
      const filename = typeof body?.filename === 'string' ? body.filename : 'asset';
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl : '';
      const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Expected a valid base64 data URL.' });
        return;
      }

      const ext = filename.split('.').pop()?.toLowerCase() || '';
      const mimeType = MIME_MAP[ext];
      if (!mimeType) {
        res.status(400).json({
          error: 'Unsupported file format. Upload JPG, PNG, WEBP, SVG, or PDF files.',
        });
        return;
      }

      const base64Data = match[2];
      const bytes = Buffer.from(base64Data, 'base64').byteLength;
      if (bytes > 3.2 * 1024 * 1024) {
        res.status(400).json({
          error: 'File exceeds the 3.2 MB serverless upload limit. Optimize the file or paste a hosted URL.',
        });
        return;
      }

      const id = `${crypto.randomUUID()}.${ext}`;
      await sql`
        INSERT INTO portfolio_media (id, filename, mime_type, data_base64)
        VALUES (${id}, ${filename.slice(0, 120)}, ${mimeType}, ${base64Data})
      `;
      res.status(200).json({ ok: true, url: `/api/portfolio?media=${encodeURIComponent(id)}` });
      return;
    }

    if (req.method === 'DELETE' && mediaId) {
      await sql`DELETE FROM portfolio_media WHERE id = ${mediaId}`;
      res.status(200).json({ ok: true });
      return;
    }

    // Save full overrides state
    if (req.method === 'PUT' || req.method === 'POST') {
      const body = parseBody(req.body);
      if (!body) {
        res.status(400).json({ error: 'Invalid JSON payload.' });
        return;
      }

      await sql`
        UPDATE portfolio_state
        SET overrides = ${JSON.stringify(body)}::jsonb,
            updated_at = NOW()
        WHERE id = 'main'
      `;

      res.status(200).json({
        ok: true,
        dbMode: 'postgres',
        message: 'Saved persistently to Neon PostgreSQL.',
      });
      return;
    }

    res.setHeader('Allow', 'GET, POST, PUT, DELETE');
    res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('Portfolio database error:', err);
    res.status(500).json({ error: 'Database operation failed.' });
  }
}

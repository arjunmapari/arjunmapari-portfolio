import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  ADMIN_COOKIE_NAME,
  getAuthenticatedAdmin,
  hashPasswordScrypt,
  readAdminConfig,
  signSessionToken,
  verifyPassword,
  verifyUsername,
} from './api/_lib/auth.js';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const ENV_FILE = path.resolve(ROOT_DIR, '.env');
const ADMIN_ENV_FILE = path.resolve(ROOT_DIR, '.env.admin.local');
const OVERRIDES_FILE = path.resolve(ROOT_DIR, 'src', 'data', 'portfolioOverrides.json');
const METRICS_FILE = path.resolve(ROOT_DIR, 'src', 'data', 'portfolioMetrics.json');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const UPLOADS_DIR = path.resolve(PUBLIC_DIR, 'uploads');
const RESUME_FILE = path.resolve(PUBLIC_DIR, 'resume', 'Arjun-Mapari-Resume.pdf');

const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);
const ALLOWED_CERT_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.pdf']);

function parseEnvFile(filePath: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

function loadDotEnv(): Record<string, string> {
  return {
    ...parseEnvFile(ENV_FILE),
    ...parseEnvFile(ADMIN_ENV_FILE),
  };
}

function upsertAdminEnv(updates: Record<string, string>): void {
  const existingLines = fs.existsSync(ADMIN_ENV_FILE)
    ? fs.readFileSync(ADMIN_ENV_FILE, 'utf8').split(/\r?\n/)
    : [];
  const handled = new Set<string>();
  const nextLines = existingLines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) return line;
    const key = trimmed.slice(0, eq).trim();
    if (key in updates) {
      handled.add(key);
      return `${key}=${updates[key]}`;
    }
    return line;
  });

  for (const [k, v] of Object.entries(updates)) {
    if (!handled.has(k)) {
      nextLines.push(`${k}=${v}`);
    }
  }

  fs.writeFileSync(
    ADMIN_ENV_FILE,
    nextLines.filter((l, i, arr) => i < arr.length - 1 || l !== '').join('\n') + '\n',
    'utf8',
  );
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function isLocalRequest(req: IncomingMessage): boolean {
  const host = (req.headers.host || '').split(':')[0].toLowerCase();
  const origin = req.headers.origin;
  if (host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]') return false;
  if (origin) {
    try {
      const originHost = new URL(origin).hostname.toLowerCase();
      if (originHost !== 'localhost' && originHost !== '127.0.0.1') return false;
    } catch {
      return false;
    }
  }
  return true;
}

function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('Invalid JSON object payload.'));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('Malformed JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function readLocalOverrides(): Record<string, unknown> {
  try {
    if (!fs.existsSync(OVERRIDES_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(OVERRIDES_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function readLocalViews(): number {
  try {
    if (!fs.existsSync(METRICS_FILE)) return 0;
    const parsed = JSON.parse(fs.readFileSync(METRICS_FILE, 'utf8')) as { views?: unknown };
    return typeof parsed.views === 'number' && Number.isFinite(parsed.views) ? parsed.views : 0;
  } catch {
    return 0;
  }
}

function writeLocalViews(views: number): void {
  fs.mkdirSync(path.dirname(METRICS_FILE), { recursive: true });
  fs.writeFileSync(METRICS_FILE, JSON.stringify({ views }, null, 2) + '\n', 'utf8');
}

function localPortfolioApiPlugin(): Plugin {
  return {
    name: 'local-portfolio-admin-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          next();
          return;
        }

        const parsedUrl = new URL(req.url, 'http://localhost');
        const pathname = parsedUrl.pathname;

        // Only intercept /api/admin-auth and /api/portfolio locally
        if (pathname !== '/api/admin-auth' && pathname !== '/api/portfolio') {
          next();
          return;
        }

        if (!isLocalRequest(req)) {
          sendJson(res, 403, { error: 'Local dev API only accepts localhost requests.' });
          return;
        }

        const envMap = loadDotEnv();

        // ── /api/admin-auth ────────────────────────────────────────────
        if (pathname === '/api/admin-auth') {
          if (req.method === 'GET') {
            const auth = getAuthenticatedAdmin(req.headers.cookie, envMap);
            sendJson(res, 200, {
              configured: auth.configured,
              authenticated: auth.authenticated,
              username: auth.username,
              canSetupLocally: true,
            });
            return;
          }

          if (req.method === 'DELETE') {
            res.setHeader(
              'Set-Cookie',
              `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
            );
            sendJson(res, 200, { ok: true, authenticated: false });
            return;
          }

          if (req.method === 'POST') {
            try {
              const body = await readJsonBody(req, 64 * 1024);
              const mode = typeof body.mode === 'string' ? body.mode : 'login';
              const username = typeof body.username === 'string' ? body.username.trim() : '';
              const password = typeof body.password === 'string' ? body.password : '';
              const currentConfig = readAdminConfig(envMap);

              if (mode === 'setup') {
                if (currentConfig.configured) {
                  sendJson(res, 409, {
                    error: 'Admin credentials are already configured in .env.',
                  });
                  return;
                }
                if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
                  sendJson(res, 400, {
                    error: 'Username must be at least 3 characters (letters, numbers, ., _, -).',
                  });
                  return;
                }
                if (password.length < 8) {
                  sendJson(res, 400, {
                    error: 'Password must be at least 8 characters long.',
                  });
                  return;
                }

                const passwordHash = hashPasswordScrypt(password);
                const sessionSecret = crypto.randomBytes(32).toString('hex');
                upsertAdminEnv({
                  ADMIN_USERNAME: username,
                  ADMIN_PASSWORD_HASH: passwordHash,
                  ADMIN_SESSION_SECRET: sessionSecret,
                });

                const token = signSessionToken(username, sessionSecret);
                res.setHeader(
                  'Set-Cookie',
                  `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
                );
                sendJson(res, 200, {
                  ok: true,
                  configured: true,
                  authenticated: true,
                  username,
                });
                return;
              }

              if (!currentConfig.configured) {
                sendJson(res, 503, {
                  error: 'Admin credentials are not configured yet.',
                  code: 'NOT_CONFIGURED',
                });
                return;
              }

              if (!verifyUsername(username, currentConfig.username) || !verifyPassword(password, currentConfig)) {
                sendJson(res, 401, { error: 'Invalid admin username or password.' });
                return;
              }

              const token = signSessionToken(currentConfig.username, currentConfig.sessionSecret);
              res.setHeader(
                'Set-Cookie',
                `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
              );
              sendJson(res, 200, {
                ok: true,
                authenticated: true,
                username: currentConfig.username,
              });
            } catch (err) {
              sendJson(res, 400, {
                error: err instanceof Error ? err.message : 'Authentication error.',
              });
            }
            return;
          }

          sendJson(res, 405, { error: 'Method not allowed.' });
          return;
        }

        // ── /api/portfolio ─────────────────────────────────────────────
        const action = parsedUrl.searchParams.get('action') || '';

        if (req.method === 'GET') {
          sendJson(res, 200, {
            dbMode: 'local-disk',
            overrides: readLocalOverrides(),
            views: readLocalViews(),
          });
          return;
        }

        if (req.method === 'POST' && action === 'view') {
          const nextViews = readLocalViews() + 1;
          writeLocalViews(nextViews);
          sendJson(res, 200, { ok: true, dbMode: 'local-disk', views: nextViews });
          return;
        }

        // Protected Admin mutations below
        const session = getAuthenticatedAdmin(req.headers.cookie, envMap);
        if (!session.authenticated) {
          sendJson(res, 401, { error: 'Authentication required. Please sign in.' });
          return;
        }

        if (req.method === 'POST' && action === 'upload') {
          try {
            const body = await readJsonBody(req, 16 * 1024 * 1024);
            const filename = typeof body.filename === 'string' ? body.filename : '';
            const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
            const target = typeof body.target === 'string' ? body.target : 'upload';

            const base64Match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/);
            if (!base64Match) {
              sendJson(res, 400, { error: 'Expected a valid base64 data URL.' });
              return;
            }

            const buffer = Buffer.from(base64Match[2], 'base64');
            const ext = path.extname(filename).toLowerCase();

            if (target === 'resume') {
              if (ext !== '.pdf') {
                sendJson(res, 400, { error: 'Resume must be a .pdf file.' });
                return;
              }
              if (buffer.byteLength > 10 * 1024 * 1024) {
                sendJson(res, 400, { error: 'Resume PDF exceeds 10 MB limit.' });
                return;
              }
              fs.mkdirSync(path.dirname(RESUME_FILE), { recursive: true });
              fs.writeFileSync(RESUME_FILE, buffer);
              sendJson(res, 200, {
                ok: true,
                url: `/resume/Arjun-Mapari-Resume.pdf?v=${Date.now()}`,
              });
              return;
            }

            if (target === 'certificate') {
              if (!ALLOWED_CERT_EXT.has(ext)) {
                sendJson(res, 400, {
                  error: 'Certificate must be PNG, JPG, JPEG, WEBP, SVG, or PDF.',
                });
                return;
              }
            } else if (!ALLOWED_IMAGE_EXT.has(ext)) {
              sendJson(res, 400, {
                error: 'Unsupported image format. Use PNG, JPG, JPEG, WEBP, or SVG.',
              });
              return;
            }

            if (buffer.byteLength > 8 * 1024 * 1024) {
              sendJson(res, 400, { error: 'File exceeds 8 MB upload limit.' });
              return;
            }

            if (target === 'profile' || target === 'cover') {
              const destName = `${target}${ext}`;
              const destPath = path.resolve(PUBLIC_DIR, destName);
              if (!destPath.startsWith(PUBLIC_DIR)) {
                sendJson(res, 400, { error: 'Invalid upload destination.' });
                return;
              }
              fs.mkdirSync(PUBLIC_DIR, { recursive: true });
              fs.writeFileSync(destPath, buffer);
              sendJson(res, 200, {
                ok: true,
                url: `/${destName}?v=${Date.now()}`,
              });
              return;
            }

            const rawStem =
              path.basename(filename, ext).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 48) || 'asset';
            const destName = `${rawStem}-${Date.now()}${ext}`;
            const destPath = path.resolve(UPLOADS_DIR, destName);
            if (!destPath.startsWith(UPLOADS_DIR)) {
              sendJson(res, 400, { error: 'Invalid upload destination.' });
              return;
            }
            fs.mkdirSync(UPLOADS_DIR, { recursive: true });
            fs.writeFileSync(destPath, buffer);
            sendJson(res, 200, {
              ok: true,
              url: `/uploads/${destName}`,
            });
          } catch (err) {
            sendJson(res, 400, {
              error: err instanceof Error ? err.message : 'Upload failed.',
            });
          }
          return;
        }

        if (req.method === 'DELETE') {
          const mediaPath = parsedUrl.searchParams.get('mediaPath') || '';
          const cleanRel = mediaPath.split('?')[0].replace(/^\/+/, '');
          if (cleanRel.startsWith('uploads/')) {
            const full = path.resolve(PUBLIC_DIR, cleanRel);
            if (full.startsWith(UPLOADS_DIR) && fs.existsSync(full)) {
              fs.unlinkSync(full);
            }
          }
          sendJson(res, 200, { ok: true });
          return;
        }

        if (req.method === 'PUT' || req.method === 'POST') {
          try {
            const body = await readJsonBody(req, 4 * 1024 * 1024);
            fs.mkdirSync(path.dirname(OVERRIDES_FILE), { recursive: true });
            fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(body, null, 2) + '\n', 'utf8');
            sendJson(res, 200, {
              ok: true,
              dbMode: 'local-disk',
              message: 'Saved changes directly to src/data/portfolioOverrides.json.',
            });
          } catch (err) {
            sendJson(res, 400, {
              error: err instanceof Error ? err.message : 'Unable to save overrides.',
            });
          }
          return;
        }

        sendJson(res, 405, { error: 'Method not allowed.' });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localPortfolioApiPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});

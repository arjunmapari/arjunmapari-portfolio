import {
  ADMIN_COOKIE_NAME,
  getAuthenticatedAdmin,
  readAdminConfig,
  signSessionToken,
  verifyPassword,
  verifyUsername,
} from './_lib/auth.js';

interface IncomingRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerResponse {
  status: (code: number) => ServerResponse;
  setHeader: (name: string, value: string | string[]) => void;
  json: (payload: Record<string, unknown>) => void;
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
}

export default async function handler(req: IncomingRequest, res: ServerResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const status = getAuthenticatedAdmin(req.headers?.cookie);
    res.status(200).json({
      configured: status.configured,
      authenticated: status.authenticated,
      username: status.username,
      canSetupLocally: false,
    });
    return;
  }

  if (req.method === 'DELETE') {
    res.setHeader(
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    );
    res.status(200).json({ ok: true, authenticated: false });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, DELETE');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const config = readAdminConfig();
  if (!config.configured) {
    res.status(503).json({
      error:
        'Admin credentials are not configured. Add ADMIN_USERNAME and ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in Vercel Environment Variables.',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  const body = parseBody(req.body);
  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username.trim() || !password) {
    res.status(400).json({ error: 'Please enter both username and password.' });
    return;
  }

  const validUser = verifyUsername(username, config.username);
  const validPass = verifyPassword(password, config);

  if (!validUser || !validPass) {
    res.status(401).json({ error: 'Invalid admin username or password.' });
    return;
  }

  const token = signSessionToken(config.username, config.sessionSecret);
  const proto = String(req.headers?.['x-forwarded-proto'] || '');
  const secureFlag = proto.includes('https') ? '; Secure' : '';

  res.setHeader(
    'Set-Cookie',
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secureFlag}`,
  );
  res.status(200).json({
    ok: true,
    authenticated: true,
    username: config.username,
  });
}

import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'portfolio_admin_session';

export interface AdminCredentialsConfig {
  username: string;
  passwordPlain: string;
  passwordHash: string;
  sessionSecret: string;
  configured: boolean;
}

export function getEnvValue(
  name: string,
  extraEnv?: Record<string, string | undefined>,
): string {
  const procEnv =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  return (extraEnv?.[name] ?? procEnv[name] ?? '').trim();
}

export function readAdminConfig(extraEnv?: Record<string, string | undefined>): AdminCredentialsConfig {
  const username = getEnvValue('ADMIN_USERNAME', extraEnv);
  const passwordPlain = getEnvValue('ADMIN_PASSWORD', extraEnv);
  const passwordHash = getEnvValue('ADMIN_PASSWORD_HASH', extraEnv);
  const explicitSecret = getEnvValue('ADMIN_SESSION_SECRET', extraEnv);

  const configured =
    username.length >= 2 && (passwordHash.length > 0 || passwordPlain.length >= 4);

  const sessionSecret =
    explicitSecret ||
    crypto
      .createHash('sha256')
      .update(`portfolio-admin-secret:${username}:${passwordHash || passwordPlain}`)
      .digest('hex');

  return {
    username,
    passwordPlain,
    passwordHash,
    sessionSecret,
    configured,
  };
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(
  submitted: string,
  config: AdminCredentialsConfig,
): boolean {
  if (!submitted) return false;

  if (config.passwordHash.startsWith('scrypt:')) {
    const parts = config.passwordHash.split(':');
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    if (!salt || !storedHex) return false;
    const derived = crypto.scryptSync(submitted, salt, 64);
    const stored = Buffer.from(storedHex, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  }

  if (config.passwordPlain.length > 0) {
    const a = crypto.createHash('sha256').update(submitted).digest();
    const b = crypto.createHash('sha256').update(config.passwordPlain).digest();
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

export function verifyUsername(submitted: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(submitted.trim().toLowerCase()).digest();
  const b = crypto.createHash('sha256').update(expected.trim().toLowerCase()).digest();
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(username: string, secret: string, ttlMs = 1000 * 60 * 60 * 24): string {
  const payloadObj = {
    u: username,
    exp: Date.now() + ttlMs,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('hex');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
): { valid: boolean; username?: string } {
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return { valid: false };

  const payloadB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('hex');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return { valid: false };
    }
    return { valid: true, username: parsed.u };
  } catch {
    return { valid: false };
  }
}

export function parseCookies(headerValue: string | string[] | undefined): Record<string, string> {
  const raw = Array.isArray(headerValue) ? headerValue.join('; ') : headerValue || '';
  const map: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch {
        map[key] = val;
      }
    }
  }
  return map;
}

export function getAuthenticatedAdmin(
  cookieHeader: string | string[] | undefined,
  extraEnv?: Record<string, string | undefined>,
): { configured: boolean; authenticated: boolean; username?: string } {
  const config = readAdminConfig(extraEnv);
  if (!config.configured) {
    return { configured: false, authenticated: false };
  }
  const cookies = parseCookies(cookieHeader);
  const token = cookies[ADMIN_COOKIE_NAME] || '';
  if (!token) {
    return { configured: true, authenticated: false };
  }
  const verified = verifySessionToken(token, config.sessionSecret);
  if (!verified.valid) {
    return { configured: true, authenticated: false };
  }
  return {
    configured: true,
    authenticated: true,
    username: verified.username,
  };
}

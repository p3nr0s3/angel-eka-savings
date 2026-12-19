import crypto from 'crypto';

const COOKIE_NAME = 'ae_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

function getAppPassword() {
  return process.env.APP_PASSWORD || '';
}

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  // Fallback derived from APP_PASSWORD so sessions survive restarts if SESSION_SECRET wasn't set
  const pwd = getAppPassword() || 'angel-eka-local-dev';
  return crypto.createHash('sha256').update(`session-key:${pwd}`).digest('hex');
}

function sign(payload) {
  return crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAuthConfigured() {
  return getAppPassword().length > 0;
}

export function verifyPassword(input) {
  const expected = getAppPassword();
  if (!expected) return true; // Allows first-run local preview if APP_PASSWORD isn't set
  if (typeof input !== 'string' || !input) return false;
  return safeEqual(input, expected);
}

function shouldUseSecureCookie(req) {
  if (req) {
    if (req.secure) return true;
    const proto = req.headers?.['x-forwarded-proto'];
    if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
    return false;
  }
  return process.env.NODE_ENV === 'production';
}

export function issueSessionCookie(res, req) {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('base64url');
  const payload = `${expiresAt}.${nonce}`;
  const signature = sign(payload);
  const token = `${payload}.${signature}`;

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookie(req),
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

export function clearSessionCookie(res, req) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookie(req),
    path: '/',
  });
}

export function isAuthenticated(req) {
  if (!isAuthConfigured()) return true;
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expiresAtStr, nonce, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;

  const payload = `${expiresAtStr}.${nonce}`;
  const expectedSig = sign(payload);
  return safeEqual(sig, expectedSig);
}

export function requireAuth(req, res, next) {
  if (isAuthenticated(req)) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized. Please unlock with your shared PIN/password.' });
}

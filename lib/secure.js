import crypto from 'node:crypto';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set to a random string of at least 32 characters.');
  return s;
}
export const hmac = (v, label = 'session') => crypto.createHmac('sha256', `${label}:${secret()}`).update(v).digest('base64url');
export function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// A database id from untrusted input: a positive 32-bit integer, or 0.
export const toId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n <= 2147483647 ? n : 0; };

// Only paths on this site: "/something", never "//host" or "/\host".
export const safePath = (p, fallback = '/dashboard') => (typeof p === 'string' && /^\/(?![/\\])[\w\-/?=&]*$/.test(p) ? p : fallback);

// Flash messages in the URL are signed so nobody can link to the site with a fake message.
export const flashSig = (kind, msg) => hmac(`${kind}\n${msg}`, 'flash').slice(0, 22);

// Hackatime tokens are encrypted before they are stored.
const key = () => crypto.createHash('sha256').update(`hackatime-token:${secret()}`).digest();
export function seal(text) {
  if (!text) return null;
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return `v1.${iv.toString('base64url')}.${enc.toString('base64url')}.${c.getAuthTag().toString('base64url')}`;
}
export function unseal(stored) {
  if (!stored) return null;
  if (!stored.startsWith('v1.')) return stored; // saved before encryption was added
  try {
    const [, iv, enc, tag] = stored.split('.');
    const d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64url'));
    d.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([d.update(Buffer.from(enc, 'base64url')), d.final()]).toString('utf8');
  } catch { return null; }
}

// Requests that change something must come from this site.
export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return req.headers.get('sec-fetch-site') !== 'cross-site';
  try { return new URL(origin).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; }
}

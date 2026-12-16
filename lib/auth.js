import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import crypto from 'node:crypto';
import { db } from './db';

const COOKIE = 'hs_session';
const DAYS = 30;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set to a random string of at least 32 characters.');
  return s;
}
const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');

export function sessionCookie(userId) {
  const exp = Date.now() + DAYS * 864e5;
  const v = `${userId}.${exp}`;
  return { name: COOKIE, value: `${v}.${sign(v)}`, options: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: DAYS * 86400 } };
}

export async function currentUser() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [id, exp, sig] = raw.split('.');
  if (!id || !exp || !sig) return null;
  const good = sign(`${id}.${exp}`);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  if (Date.now() > +exp) return null;
  const sql = await db();
  const [u] = await sql`select * from users where id=${+id}`;
  return u || null;
}

export async function requireUser() {
  const u = await currentUser();
  if (!u) redirect('/api/auth/login');
  return u;
}

export async function requireAdmin() {
  const u = await requireUser();
  if (!u.is_admin) redirect('/dashboard');
  return u;
}

export function isAdminEmail(email) {
  const list = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!email && list.includes(email.toLowerCase());
}

export async function upsertUser(info) {
  const sql = await db();
  const row = {
    hca_id: info.sub,
    name: info.name || [info.given_name, info.family_name].filter(Boolean).join(' ') || null,
    email: info.email || null,
    slack_id: info.slack_id || null,
    verification_status: info.verification_status || null,
    ysws_eligible: !!info.ysws_eligible,
    address: info.address ? sql.json(info.address) : null,
  };
  const admin = isAdminEmail(row.email);
  const [u] = await sql`
    insert into users ${sql({ ...row, is_admin: admin })}
    on conflict (hca_id) do update set name=excluded.name, email=excluded.email, slack_id=excluded.slack_id,
      verification_status=excluded.verification_status, ysws_eligible=excluded.ysws_eligible, address=excluded.address,
      is_admin = users.is_admin or excluded.is_admin
    returning *`;
  return u;
}

export function formatAddress(a) {
  if (!a) return '';
  return [a.street_address, [a.locality, a.region, a.postal_code].filter(Boolean).join(', '), a.country].filter(Boolean).join('\n');
}

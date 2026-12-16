import { NextResponse } from 'next/server';
import { upsertUser, sessionCookie } from '@/lib/auth';
import { db, q } from '@/lib/db';

// Local testing only. Never active on Vercel.
export async function GET(req) {
  if (process.env.DEV_LOGIN !== '1' || process.env.VERCEL || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get('host') || '')) return new NextResponse('Not found', { status: 404 });
  const who = new URL(req.url).searchParams.get('as') || 'dev';
  const user = await upsertUser({
    sub: `ident!${who}`, name: who === 'admin' ? 'Admin Tester' : 'Dev Tester', email: `${who}@example.com`,
    slack_id: 'U00DEV', verification_status: 'verified', ysws_eligible: true,
    address: { street_address: '15 Falls Rd', locality: 'Shelburne', region: 'VT', postal_code: '05482', country: 'US' },
  });
  if (who === 'admin') await q`update users set is_admin=true where id=${user.id}`;
  const c = sessionCookie(user);
  const res = NextResponse.redirect(new URL('/dashboard', req.url));
  res.cookies.set(c.name, c.value, c.options);
  return res;
}

import { NextResponse } from 'next/server';
import { appUrl } from '@/lib/hca';
import { HACKATIME } from '@/lib/hackatime';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { safePath, seal } from '@/lib/secure';

const fail = (msg) => new NextResponse(`Connecting Hackatime failed: ${msg}\n\nGo back and try again.`, { status: 400 });

export async function GET(req) {
  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL('/api/auth/login', appUrl(req)));
  const url = new URL(req.url);
  if (url.searchParams.get('error')) return fail('you cancelled, or Hackatime said no.');
  const code = url.searchParams.get('code');
  if (!code || url.searchParams.get('state') !== req.cookies.get('ht_state')?.value) return fail('the link expired.');

  const tok = await fetch(`${HACKATIME}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code,
      redirect_uri: `${appUrl(req)}/api/hackatime/callback`,
      client_id: process.env.HACKATIME_CLIENT_ID, client_secret: process.env.HACKATIME_CLIENT_SECRET,
    }),
    cache: 'no-store',
  });
  if (!tok.ok) return fail(`Hackatime rejected the code (${tok.status}).`);
  const { access_token } = await tok.json();
  if (!access_token) return fail('Hackatime sent no token.');

  const me = await fetch(`${HACKATIME}/api/v1/authenticated/me`, { headers: { Authorization: `Bearer ${access_token}` }, cache: 'no-store' });
  if (!me.ok) return fail(`could not read your Hackatime account (${me.status}).`);
  const info = await me.json();
  const sql = await db();
  if (info.id != null) {
    const [other] = await sql`select 1 from users where hackatime_user_id=${String(info.id)} and id<>${user.id}`;
    if (other) return fail('that Hackatime account is already connected to another Homescreen account. Each person uses their own.');
  }
  await sql`update users set hackatime_token=${seal(access_token)}, hackatime_user_id=${info.id != null ? String(info.id) : null},
    slack_id=coalesce(slack_id, ${info.slack_id || null}) where id=${user.id}`;

  const res = NextResponse.redirect(new URL(safePath(req.cookies.get('ht_back')?.value), appUrl(req)));
  res.cookies.delete('ht_state'); res.cookies.delete('ht_back');
  return res;
}

import { NextResponse } from 'next/server';
import { HCA, appUrl } from '@/lib/hca';
import { upsertUser, sessionCookie } from '@/lib/auth';

const fail = (msg) => new NextResponse(`Login failed: ${msg}\n\nGo back and try again.`, { status: 400 });

export async function GET(req) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (url.searchParams.get('error')) return fail('you cancelled, or Hack Club Auth said no.');
  if (!code || !state || state !== req.cookies.get('hs_state')?.value) return fail('the login link expired.');

  const tok = await fetch(`${HCA}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.HCA_CLIENT_ID,
      client_secret: process.env.HCA_CLIENT_SECRET,
      redirect_uri: `${appUrl(req)}/api/auth/callback`,
      code,
      grant_type: 'authorization_code',
    }),
    cache: 'no-store',
  });
  if (!tok.ok) return fail(`Hack Club Auth rejected the code (${tok.status}).`);
  const { access_token } = await tok.json();
  if (!access_token) return fail('Hack Club Auth sent no token.');

  const ui = await fetch(`${HCA}/oauth/userinfo`, { headers: { Authorization: `Bearer ${access_token}` }, cache: 'no-store' });
  if (!ui.ok) return fail(`could not read your profile (${ui.status}).`);
  const info = await ui.json();
  if (!info.sub) return fail('no account id returned.');

  const user = await upsertUser(info);
  const c = sessionCookie(user);
  const res = NextResponse.redirect(new URL('/dashboard', appUrl(req)));
  res.cookies.set(c.name, c.value, c.options);
  res.cookies.delete('hs_state');
  return res;
}

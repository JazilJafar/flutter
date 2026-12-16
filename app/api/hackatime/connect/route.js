import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { appUrl } from '@/lib/hca';
import { HACKATIME, fakeHackatime } from '@/lib/hackatime';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';

// Sends the user to Hackatime to allow Homescreen to read their projects and hours.
export async function GET(req) {
  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL('/api/auth/login', req.url));
  const back = new URL(req.url).searchParams.get('back') || '/dashboard';
  const safeBack = /^\/[\w\-/?=&]*$/.test(back) ? back : '/dashboard';

  if (!process.env.HACKATIME_CLIENT_ID) {
    if (fakeHackatime()) {
      await q`update users set hackatime_user_id='dev' where id=${user.id}`;
      return NextResponse.redirect(new URL(safeBack, req.url));
    }
    return new NextResponse('Hackatime connection is not set up yet: HACKATIME_CLIENT_ID is missing.', { status: 503 });
  }
  const state = crypto.randomBytes(24).toString('base64url');
  const u = new URL(`${HACKATIME}/oauth/authorize`);
  u.searchParams.set('client_id', process.env.HACKATIME_CLIENT_ID);
  u.searchParams.set('redirect_uri', `${appUrl(req)}/api/hackatime/callback`);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('scope', 'profile read');
  u.searchParams.set('state', state);
  const res = NextResponse.redirect(u);
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 600 };
  res.cookies.set('ht_state', state, opts);
  res.cookies.set('ht_back', safeBack, opts);
  return res;
}

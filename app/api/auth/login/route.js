import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { HCA, appUrl } from '@/lib/hca';




export async function GET(req) {
  if (!process.env.HCA_CLIENT_ID) {
    if (process.env.DEV_LOGIN === '1' && !process.env.VERCEL) return NextResponse.redirect(new URL('/api/auth/dev', req.url));
    return new NextResponse('Login is not set up yet: HCA_CLIENT_ID is missing.', { status: 503 });
  }
  const state = crypto.randomBytes(24).toString('base64url');
  const u = new URL(`${HCA}/oauth/authorize`);
  u.searchParams.set('client_id', process.env.HCA_CLIENT_ID);
  u.searchParams.set('redirect_uri', `${appUrl(req)}/api/auth/callback`);
  u.searchParams.set('response_type', 'code');
  // Community HCA apps may only use these scopes. If Hack Club HQ makes the app official, add "address" via HCA_SCOPES.
  u.searchParams.set('scope', process.env.HCA_SCOPES || 'openid profile email name slack_id verification_status');
  u.searchParams.set('state', state);
  const res = NextResponse.redirect(u);
  res.cookies.set('hs_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 600 });
  return res;
}

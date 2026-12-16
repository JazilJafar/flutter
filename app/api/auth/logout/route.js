import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { sameOrigin } from '@/lib/secure';

// Logging out ends every session of this account, on every device.
export async function POST(req) {
  if (!sameOrigin(req)) return new NextResponse('Forbidden', { status: 403 });
  const user = await currentUser().catch(() => null);
  if (user) await q`update users set session_epoch=session_epoch+1 where id=${user.id}`;
  const res = NextResponse.redirect(new URL('/', req.url), 303);
  res.cookies.delete('hs_session');
  return res;
}

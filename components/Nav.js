import { unstable_rethrow } from 'next/navigation';
import { currentUser } from '@/lib/auth';

export default async function Nav() {
  let user = null;
  try { user = await currentUser(); } catch (e) { unstable_rethrow(e); /* otherwise the site still renders if the database or secret is missing */ }
  return (
    <nav aria-label="Main"><div className="wrap">
      <a className="logo" href="/"><img src="/logo-wordmark.png" alt="Homescreen" width="600" height="279" /></a>
      <div className="links">
        <a href="/guide">Guide</a>
        <a href="/shop">Shop</a>
        {user?.is_admin && <a href="/admin">Admin</a>}
        {user ? <a className="cta" href="/dashboard">Dashboard</a> : <a className="cta" href="/api/auth/login">Log in</a>}
      </div>
    </div></nav>
  );
}

import { unstable_rethrow } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { wallet } from '@/lib/db';
import Clock from './Clock';
import Dock from './Dock';

// A phone status bar at the top, and the dock at the bottom.
export default async function Nav() {
  let user = null, coins = null;
  try {
    user = await currentUser();
    if (user) coins = (await wallet(user.id)).balance;
  } catch (e) { unstable_rethrow(e); /* otherwise the site still renders if the database or secret is missing */ }
  return (
    <>
      <header className="sbar">
        <span className="time"><Clock /></span>
        <a className="slogo" href="/"><img src="/logo-icon.png" alt="" width="28" height="28" />Homescreen</a>
        <span className="sright">
          {user ? <a href="/shop" className="coins">{coins} coins</a> : <a href="/api/auth/login">Log in</a>}
          <i className="sig" aria-hidden="true"><b /><b /><b /><b /></i>
          <i className="batt" aria-hidden="true"><b /></i>
        </span>
      </header>
      <Dock loggedIn={!!user} admin={!!user?.is_admin} />
    </>
  );
}

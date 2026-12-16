import { requireUser } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { hours, isConnected, trackingStartLabel } from '@/lib/hackatime';
import OrpheusTour, { ReplayTour } from '@/components/OrpheusTour';
import { createProject, disconnectHackatime } from '@/app/actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard · Homescreen' };

export default async function Dashboard() {
  const user = await requireUser();
  const sql = await db();
  const projects = await sql`select * from projects where user_id=${user.id} order by updated_at desc`;
  const w = await wallet(user.id);
  const orders = await sql`select o.*, i.name from orders o join items i on i.id=o.item_id where o.user_id=${user.id} order by o.created_at desc limit 5`;
  const first = (user.name || '').split(' ')[0];

  return (
    <main className="page"><div className="wrap">
      <div className="spread">
        <h1>Hi{first ? `, ${first}` : ''}!</h1>
        <form action="/api/auth/logout" method="post"><button className="btn s sm">Log out</button></form>
      </div>
      {!user.ysws_eligible && (
        <div className="note">Your Hack Club account isn&apos;t verified yet. You can start building now, but you&apos;ll need to <a href="https://auth.hackclub.com">verify your identity</a> before you submit.</div>
      )}
      {isConnected(user) ? (
        <form action={disconnectHackatime} className="row muted" style={{ marginTop: 10 }}>✓ Hackatime connected <button className="linkbtn">Disconnect</button></form>
      ) : (
        <div className="note spread"><span>Connect Hackatime so we can see your projects and hours.</span><a className="btn p sm" href="/api/hackatime/connect?back=/dashboard">Connect Hackatime</a></div>
      )}

      <div className="stats">
        <div className="stat"><b>{w.balance}</b><span>coins</span></div>
        <div className="stat"><b>{w.hours}</b><span>approved hours</span></div>
        <div className="stat"><b>{w.approved}</b><span>approved apps</span></div>
        <div className="stat"><b>{w.downloads}</b><span>top downloads</span></div>
      </div>

      <div className="spread"><h2>Your apps</h2><form action={createProject}><button className="btn p sm">New project</button></form></div>
      {projects.length === 0 ? (
        <div className="note">No projects yet. New to making apps? Start with the <a href="/guide">todo app guide</a>, then come back and add it here.</div>
      ) : (
        <div className="list">
          {projects.map((p) => (
            <a className="item" key={p.id} href={`/projects/${p.id}`}>
              <div className="spread"><h3>{p.name || 'Untitled app'}</h3><span className={`badge ${p.status}`}>{p.status === 'changes' ? 'needs changes' : p.status}</span></div>
              <p className="muted">
                {p.framework === 'react-native' ? 'React Native' : 'Flutter'}
                {p.hackatime_seconds != null && ` · ${hours(p.hackatime_seconds)}h in Hackatime`}
                {p.status === 'approved' && ` · ${p.approved_hours}h approved · +${Math.round(p.approved_hours * 10)} coins`}
              </p>
            </a>
          ))}
        </div>
      )}

      <OrpheusTour name={first} since={trackingStartLabel()} open={!user.onboarded_at} />
      <div className="spread"><h2>Steps</h2><ReplayTour /></div>
      <ol>
        <li>Set up <a href="https://hackatime.hackclub.com">Hackatime</a> in your editor and connect it here, so your hours count (from {trackingStartLabel()}).</li>
        <li>Build an app in Flutter or React Native for at least 4 hours.</li>
        <li>Get 5 people to try it and write down what they said.</li>
        <li>Submit it here. Once it&apos;s approved, get the $25 Google Play fee grant from the <a href="/shop">shop</a> and publish.</li>
        <li>Add your Play Store link. More downloads unlock more prizes.</li>
      </ol>

      <div className="spread"><h2>Recent orders</h2><a href="/shop">Shop</a></div>
      {orders.length === 0 ? <p className="muted">Nothing yet.</p> : (
        <div className="list">{orders.map((o) => (
          <div className="item" key={o.id}><div className="spread"><b>{o.name}</b><span className={`badge ${o.status}`}>{o.status}</span></div>
            {o.admin_notes && <p className="muted">{o.admin_notes}</p>}</div>
        ))}</div>
      )}
    </div></main>
  );
}

import { requireUser } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { hours, isConnected, trackingStartLabel } from '@/lib/hackatime';
import OrpheusTour, { ReplayTour } from '@/components/OrpheusTour';
import { createProject, disconnectHackatime } from '@/app/actions';
import PageHead, { Figs, Status } from '@/components/PageHead';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard · Homescreen' };

export default async function Dashboard() {
  const user = await requireUser();
  const sql = await db();
  const projects = await sql`select * from projects where user_id=${user.id} order by updated_at desc`;
  const w = await wallet(user.id);
  const orders = await sql`select o.*, i.name from orders o join items i on i.id=o.item_id where o.user_id=${user.id} order by o.created_at desc limit 5`;
  const first = (user.name || '').split(' ')[0];

  const fw = (f) => (f === 'react-native' ? 'React Native' : 'Flutter');

  return (
    <>
      <PageHead
        title={`Hi${first ? `, ${first}` : ''}.`}
        right={<div className="row"><ReplayTour /><form action="/api/auth/logout" method="post"><button className="btn s sm">Log out</button></form></div>}
      >
        <Figs items={[['coins', w.balance, true], ['approved hours', w.hours], ['approved apps', w.approved], ['top downloads', w.downloads]]} />
      </PageHead>
      <main className="page"><div className="wrap">
        {!user.ysws_eligible && (
          <div className="notice"><span>Your Hack Club account isn&apos;t verified yet. You can start building, but you need to verify before you submit.</span><a className="btn s sm" href="https://auth.hackclub.com">Verify</a></div>
        )}
        {isConnected(user) ? (
          <form action={disconnectHackatime} className="notice"><span>Hackatime is connected. Hours count from {trackingStartLabel()}.</span><button className="linkbtn muted">Disconnect</button></form>
        ) : (
          <div className="notice"><span>Connect Hackatime so we can see your projects and hours.</span><a className="btn p sm" href="/api/hackatime/connect?back=/dashboard">Connect Hackatime</a></div>
        )}

        <section className="sec">
          <div className="sechead"><h2>Your apps</h2><form action={createProject}><button className="btn p sm">New project</button></form></div>
          {projects.length === 0 ? (
            <p className="empty">Nothing here yet. New to making apps? Start with the <a href="/guide">todo app guide</a>, then come back and add your project.</p>
          ) : (
            <ul className="rows">
              {projects.map((p) => (
                <li key={p.id}><a className="rowl" href={`/projects/${p.id}`}>
                  <span className="rname">{p.name || 'Untitled app'}</span>
                  <Status s={p.status} />
                  <span className="rmeta">
                    {fw(p.framework)}
                    {p.hackatime_seconds != null && `, ${hours(p.hackatime_seconds)} hours in Hackatime`}
                    {p.status === 'approved' && `, ${Number(p.approved_hours)} approved, +${Math.round(p.approved_hours * 10)} coins`}
                  </span>
                </a></li>
              ))}
            </ul>
          )}
        </section>

        <section className="sec">
          <div className="sechead"><h2>Recent orders</h2><a href="/shop">Go to the shop</a></div>
          {orders.length === 0 ? <p className="empty muted">No orders yet.</p> : (
            <ul className="rows">{orders.map((o) => (
              <li key={o.id}><div className="rowl">
                <span className="rname" style={{ fontSize: 19 }}>{o.name}</span>
                <Status s={o.status} />
                <span className="rmeta">{new Date(o.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}{o.admin_notes && `. ${o.admin_notes}`}</span>
              </div></li>
            ))}</ul>
          )}
        </section>
        <OrpheusTour name={first} since={trackingStartLabel()} open={!user.onboarded_at} />
      </div></main>
    </>
  );
}

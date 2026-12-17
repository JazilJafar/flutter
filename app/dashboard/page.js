import { requireUser } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { hours, isConnected, trackingStartLabel } from '@/lib/hackatime';
import OrpheusTour, { ReplayTour } from '@/components/OrpheusTour';
import { createProject, disconnectHackatime } from '@/app/actions';
import PageHead, { Figs } from '@/components/PageHead';
import Icon from '@/components/Icons';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard · Homescreen' };

export default async function Dashboard() {
  const user = await requireUser();
  const sql = await db();
  const projects = await sql`select * from projects where user_id=${user.id} order by updated_at desc`;
  const w = await wallet(user.id);
  const first = (user.name || '').split(' ')[0];

  const fw = (f) => (f === 'react-native' ? 'React Native' : 'Flutter');

  return (
    <>
      <PageHead
        title={`Hi${first ? `, ${first}` : ''}.`}
        right={<div className="row"><ReplayTour /><form action="/api/auth/logout" method="post"><button className="btn s sm">Log out</button></form></div>}
      >
        <Figs items={[['coins', w.balance, true], [w.hours === 1 ? 'approved hour' : 'approved hours', w.hours], [w.approved === 1 ? 'approved app' : 'approved apps', w.approved], ['downloads on your best app', w.downloads]]} />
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
          <div className="sechead"><h2>Your apps</h2></div>
          <ul className="appgrid">
            {projects.map((p) => (
              <li key={p.id}><a className="app" href={`/projects/${p.id}`}>
                <span className={`ico ${p.status}`}>{(p.name || '?').trim().charAt(0).toUpperCase()}{p.status === 'changes' && <i className="badge">!</i>}</span>
                <span className="aname">{p.name || 'Untitled app'}</span>
                <span className="astat">{({ draft: 'Draft', submitted: 'In review', changes: 'Needs changes', approved: 'Approved', rejected: 'Not approved' })[p.status]}</span>
                <span className="sr">{fw(p.framework)}{p.hackatime_seconds != null && `, ${hours(p.hackatime_seconds)} hours`}</span>
              </a></li>
            ))}
            <li><form action={createProject}><button className="app"><span className="ico add"><Icon name="plus" size={30} /></span><span className="aname">New app</span><span className="astat">&nbsp;</span></button></form></li>
          </ul>
          {projects.length === 0 && <p className="empty">Nothing here yet. Tap New app to start one. New to making apps? Start with the <a href="/guide">todo app guide</a>.</p>}
        </section>

        <OrpheusTour name={first} since={trackingStartLabel()} open={!user.onboarded_at} />
      </div></main>
    </>
  );
}

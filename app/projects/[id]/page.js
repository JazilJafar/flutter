import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { toId } from '@/lib/secure';
import { db } from '@/lib/db';
import { hours, listProjects, isConnected, projectNames, trackingStartLabel } from '@/lib/hackatime';
import { saveProject, saveAndSubmitProject, refreshProjectHours, unsubmitProject, deleteProject } from '@/app/actions';
import Flash from '@/components/Flash';
import PageHead, { Figs, Status } from '@/components/PageHead';

export const dynamic = 'force-dynamic';

const STATUS = {
  draft: 'Not submitted yet.',
  submitted: 'Submitted. Waiting for a reviewer.',
  changes: 'A reviewer asked for changes. Fix them and submit again.',
  approved: 'Approved! Your coins are in your balance.',
  rejected: 'This project was not approved.',
};

export default async function Project({ params, searchParams }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const sql = await db();
  const [p] = await sql`select * from projects where id=${toId(id)} and user_id=${user.id}`;
  if (!p) notFound();
  const edit = ['draft', 'changes'].includes(p.status);
  const connected = isConnected(user);
  const chosen = projectNames(p.hackatime_projects);
  let htList = [], htError = null;
  if (edit && connected) {
    try { htList = await listProjects(user); } catch (e) { htError = e.message; }
    for (const n of chosen) if (!htList.some((x) => x.name === n)) htList.push({ name: n, total_seconds: null });
  }
  const testers = [...p.testers, ...Array(5).fill({ name: '', feedback: '' })].slice(0, 5);
  const h = hours(p.hackatime_seconds);

  const figs = [['hours in Hackatime', h ?? '0', true]];
  if (p.status === 'approved') figs.push(['approved hours', Number(p.approved_hours)], ['coins earned', Math.round(p.approved_hours * 10)], ['downloads (checked)', p.downloads]);

  return (
    <>
      <PageHead title={p.name || 'Untitled app'} back={['/dashboard', 'Dashboard']} sub={STATUS[p.status]} right={<Status s={p.status} />}>
        <Figs items={figs} />
      </PageHead>
      <main className="page"><div className="wrap">
      <Flash sp={sp} />
      {p.review_notes && <div className="notice" style={{ display: 'block' }}><b>Notes from the reviewer</b><p style={{ margin: '6px 0 0' }}>{p.review_notes}</p></div>}
      {edit && (
        <form action={refreshProjectHours} className="notice">
          <input type="hidden" name="id" value={p.id} />
          <span>Hours count from {trackingStartLabel()}. You need at least 4.</span>
          <button className="btn s sm">Check Hackatime</button>
        </form>
      )}

      <div style={{ height: 28 }} />
      <form action={saveProject} className="f">
        <input type="hidden" name="id" value={p.id} />
        <fieldset disabled={!edit} style={{ gap: 22 }}>
          <label>App name<input name="name" defaultValue={p.name} maxLength={80} placeholder="Tiny Todo" /></label>
          <label>What does it do?<textarea name="description" defaultValue={p.description} maxLength={1500} placeholder="A todo list that…" /></label>
          <label>Built with
            <select name="framework" defaultValue={p.framework}><option value="flutter">Flutter</option><option value="react-native">React Native</option></select>
          </label>
          <label>GitHub repo<small>Must be public.</small><input name="repo_url" type="url" defaultValue={p.repo_url} placeholder="https://github.com/you/app" /></label>
          <label>Demo link (optional)<small>A video, APK download or web build so reviewers can try it.</small><input name="demo_url" type="url" defaultValue={p.demo_url} /></label>
          <fieldset className="group">
            <legend>Hackatime projects</legend>
            {!edit ? <p style={{ margin: 0 }}>{p.hackatime_projects || 'None'}</p>
            : connected && !htError ? (<>
              <input type="hidden" name="ht_list" value="1" />
              <p className="muted" style={{ margin: 0 }}>Tick the Hackatime projects you worked on for this app. Hours shown are since {trackingStartLabel()}, the only time that counts.</p>
              {htList.length === 0 && <p style={{ margin: 0 }}>No projects in Hackatime yet. Code a bit with Hackatime running, then reload this page.</p>}
              <div className="htlist">{htList.map((x) => (
                <label key={x.name} className="htrow">
                  <input type="checkbox" name="ht" value={x.name} defaultChecked={chosen.includes(x.name)} />
                  <span className="htname">{x.name}</span>
                  <span className="muted">{x.total_seconds != null ? `${hours(x.total_seconds)}h` : ''}</span>
                </label>
              ))}</div>
            </>) : (<>
              {htError && <p className="flash err" style={{ margin: 0 }}>{htError}</p>}
              <p style={{ margin: 0 }}>Connect your Hackatime account and we&apos;ll list your projects here, so you can pick the ones for this app.</p>
              <p style={{ margin: 0 }}><a className="btn p sm" href={`/api/hackatime/connect?back=/projects/${p.id}`}>Connect Hackatime</a></p>
              <details><summary className="muted">Or type the names</summary>
                <input name="hackatime_projects" defaultValue={p.hackatime_projects} placeholder="tiny_todo" style={{ marginTop: 8 }} aria-label="Hackatime project names, separated by commas" />
              </details>
            </>)}
          </fieldset>
          <fieldset className="group">
            <legend>5 testers</legend>
            <p className="muted" style={{ margin: 0 }}>Who tried your app, and what did they say?</p>
            {testers.map((t, i) => (
              <div className="tester" key={i}>
                <input name={`t${i}_name`} defaultValue={t.name} placeholder={`Tester ${i + 1} name`} maxLength={100} aria-label={`Tester ${i + 1} name`} />
                <textarea name={`t${i}_feedback`} defaultValue={t.feedback} placeholder="What they said" style={{ minHeight: 46 }} maxLength={1500} aria-label={`Tester ${i + 1} feedback`} />
              </div>
            ))}
          </fieldset>
        </fieldset>
        <label className="group">Google Play link<small>Add it once your app is live.</small><input name="play_url" type="url" defaultValue={p.play_url} placeholder="https://play.google.com/store/apps/details?id=…" /></label>
        <div className="row">
          <button className="btn s">Save</button>
          {edit && <button className="btn p" formAction={saveAndSubmitProject}>Submit for review</button>}
        </div>
      </form>

      <div className="row" style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid var(--rule)' }}>
        {p.status === 'submitted' && <form action={unsubmitProject}><input type="hidden" name="id" value={p.id} /><button className="btn s sm">Unsubmit to edit</button></form>}
        {edit && <form action={deleteProject}><input type="hidden" name="id" value={p.id} /><button className="btn d sm">Delete project</button></form>}
      </div>
      </div></main>
    </>
  );
}

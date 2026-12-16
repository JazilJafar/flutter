import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { hours, hackatimeProjects } from '@/lib/hackatime';
import { saveProject, saveAndSubmitProject, refreshProjectHours, unsubmitProject, deleteProject } from '@/app/actions';
import Flash from '@/components/Flash';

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
  const [p] = await sql`select * from projects where id=${+id || 0} and user_id=${user.id}`;
  if (!p) notFound();
  const edit = ['draft', 'changes'].includes(p.status);
  const suggestions = edit ? await hackatimeProjects(user.slack_id) : [];
  const testers = [...p.testers, ...Array(5).fill({ name: '', feedback: '' })].slice(0, 5);
  const h = hours(p.hackatime_seconds);

  return (
    <main className="page"><div className="wrap">
      <p><a href="/dashboard">← Dashboard</a></p>
      <div className="spread"><h1>{p.name || 'Untitled app'}</h1><span className={`badge ${p.status}`}>{p.status === 'changes' ? 'needs changes' : p.status}</span></div>
      <p className="lead">{STATUS[p.status]}</p>
      <Flash sp={sp} />
      {p.review_notes && <div className="note"><b>Reviewer notes</b><br />{p.review_notes}</div>}

      <div className="stats">
        <div className="stat"><b>{h ?? '–'}</b><span>hours in Hackatime</span></div>
        {p.status === 'approved' && <div className="stat"><b>{Number(p.approved_hours)}</b><span>approved hours</span></div>}
        {p.status === 'approved' && <div className="stat"><b>{p.downloads}</b><span>downloads (checked)</span></div>}
      </div>
      {edit && (
        <form action={refreshProjectHours} className="row" style={{ marginBottom: 20 }}>
          <input type="hidden" name="id" value={p.id} />
          <button className="btn s sm">Check Hackatime</button>
          <span className="muted">Counts time since you created this project. Needs at least 4 hours.</span>
        </form>
      )}

      <form action={saveProject} className="f">
        <input type="hidden" name="id" value={p.id} />
        <fieldset disabled={!edit} style={{ border: 0, padding: 0, display: 'grid', gap: 16 }}>
          <label>App name<input name="name" defaultValue={p.name} maxLength={80} placeholder="Tiny Todo" /></label>
          <label>What does it do?<textarea name="description" defaultValue={p.description} maxLength={1500} placeholder="A todo list that…" /></label>
          <label>Built with
            <select name="framework" defaultValue={p.framework}><option value="flutter">Flutter</option><option value="react-native">React Native</option></select>
          </label>
          <label>GitHub repo<small>Must be public.</small><input name="repo_url" type="url" defaultValue={p.repo_url} placeholder="https://github.com/you/app" /></label>
          <label>Demo link (optional)<small>A video, APK download or web build so reviewers can try it.</small><input name="demo_url" type="url" defaultValue={p.demo_url} /></label>
          <label>Hackatime project name(s)<small>Separate with commas.{suggestions.length > 0 && ` Yours: ${suggestions.slice(0, 8).join(', ')}`}</small>
            <input name="hackatime_projects" defaultValue={p.hackatime_projects} list="ht" placeholder="tiny_todo" />
            <datalist id="ht">{suggestions.map((n) => <option key={n} value={n} />)}</datalist>
          </label>
          <fieldset>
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
        <label>Google Play link<small>Add it once your app is live.</small><input name="play_url" type="url" defaultValue={p.play_url} placeholder="https://play.google.com/store/apps/details?id=…" /></label>
        <div className="row">
          <button className="btn s">Save</button>
          {edit && <button className="btn p" formAction={saveAndSubmitProject}>Submit for review</button>}
        </div>
      </form>

      <div className="row" style={{ marginTop: 30 }}>
        {p.status === 'submitted' && <form action={unsubmitProject}><input type="hidden" name="id" value={p.id} /><button className="btn s sm">Unsubmit to edit</button></form>}
        {edit && <form action={deleteProject}><input type="hidden" name="id" value={p.id} /><button className="btn d sm">Delete project</button></form>}
      </div>
    </div></main>
  );
}

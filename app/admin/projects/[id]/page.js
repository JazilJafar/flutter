import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { toId } from '@/lib/secure';
import { db } from '@/lib/db';
import { hours } from '@/lib/hackatime';
import { reviewProject, adminRefreshHours } from '@/app/actions';
import AdminTabs from '@/components/AdminTabs';
import PageHead, { Status } from '@/components/PageHead';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';

const L = ({ href }) => (href ? <a href={href} target="_blank" rel="noreferrer">{href}</a> : <span className="muted">none</span>);

export default async function Review({ params, searchParams }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const sql = await db();
  const [p] = await sql`select p.*, u.name as uname, u.email, u.slack_id, u.ysws_eligible, u.verification_status, (u.hackatime_token is not null) as ht_connected
    from projects p join users u on u.id=p.user_id where p.id=${toId(id)}`;
  if (!p) notFound();
  const h = hours(p.hackatime_seconds);
  return (
    <>
    <PageHead title={p.name || 'Untitled'} back={['/admin', 'Review queue']} sub={p.description} right={<Status s={p.status} />}><AdminTabs on="/admin" /></PageHead>
    <main className="page"><div className="wrap">
      <Flash sp={sp} />
      <p>{p.description}</p>
      <div className="tablewrap"><table className="facts"><tbody>
        <tr><th>Maker</th><td>{p.uname}, {p.email}, Slack {p.slack_id || 'none'}, {p.ysws_eligible ? 'YSWS eligible' : <b>not eligible ({p.verification_status || 'unknown'})</b>}</td></tr>
        <tr><th>Framework</th><td>{p.framework}</td></tr>
        <tr><th>Repo</th><td><L href={p.repo_url} /></td></tr>
        <tr><th>Demo</th><td><L href={p.demo_url} /></td></tr>
        <tr><th>Play Store</th><td><L href={p.play_url} /></td></tr>
        <tr><th>Hackatime</th><td>{p.hackatime_projects}, {p.ht_connected ? 'connected' : 'not connected (public stats)'}, <b>{h ?? 0} hours</b>{p.hackatime_checked_at && <span className="muted"> (checked {new Date(p.hackatime_checked_at).toLocaleString('en-US')})</span>}
          <form action={adminRefreshHours} style={{ display: 'inline', marginLeft: 10 }}><input type="hidden" name="id" value={p.id} /><button className="btn s sm">Refresh</button></form></td></tr>
      </tbody></table></div>

      <section className="sec"><div className="sechead"><h2>Testers</h2></div>
      <ul className="rows">{p.testers.map((t, i) => <li key={i} style={{ padding: '14px 0' }}><b>{t.name || 'No name'}</b><p style={{ margin: '4px 0 0' }}>{t.feedback}</p></li>)}</ul></section>

      <section className="sec"><div className="sechead" style={{ marginBottom: 22 }}><h2>Review</h2></div>
      <form action={reviewProject} className="f">
        <input type="hidden" name="id" value={p.id} />
        <label>Decision
          <select name="status" defaultValue={p.status === 'draft' ? 'submitted' : p.status}>
            <option value="submitted">Still waiting</option><option value="approved">Approve</option>
            <option value="changes">Ask for changes</option><option value="rejected">Reject</option>
          </select>
        </label>
        <label>Approved hours<small>Each hour = 10 coins. Lower it if some time doesn&apos;t look real.</small>
          <input name="approved_hours" type="number" step="0.1" min="0" defaultValue={p.approved_hours ?? h ?? 0} /></label>
        <label>Verified downloads<small>Check the Play Store page. Use the bracket shown there (10, 50, 100, 500…).</small>
          <input name="downloads" type="number" min="0" defaultValue={p.downloads} /></label>
        <label>Notes to the maker<textarea name="review_notes" defaultValue={p.review_notes} /></label>
        <div><button className="btn p">Save review</button></div>
      </form></section>
    </div></main>
    </>
  );
}

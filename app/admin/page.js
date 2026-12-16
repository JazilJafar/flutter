import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { hours } from '@/lib/hackatime';
import AdminTabs from '@/components/AdminTabs';
import PageHead, { Status } from '@/components/PageHead';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin · Homescreen' };

export default async function Admin({ searchParams }) {
  await requireAdmin();
  const { show = 'submitted' } = await searchParams;
  const sql = await db();
  const filter = ['submitted', 'approved', 'changes', 'rejected', 'draft'].includes(show) ? show : 'submitted';
  const rows = await sql`select p.*, u.name as uname, u.email from projects p join users u on u.id=p.user_id
    where p.status=${filter} order by coalesce(p.submitted_at, p.updated_at) asc limit 200`;
  const counts = Object.fromEntries((await sql`select status, count(*)::int as n from projects group by status`).map((r) => [r.status, r.n]));
  return (
    <>
    <PageHead title="Review queue"><AdminTabs on="/admin" /></PageHead>
    <main className="page"><div className="wrap">
      <div className="filters">{['submitted', 'changes', 'approved', 'rejected', 'draft'].map((s) => (
        <a key={s} href={`/admin?show=${s}`} className={s === filter ? 'on' : ''}>{{ submitted: 'Waiting', changes: 'Needs changes', approved: 'Approved', rejected: 'Not approved', draft: 'Drafts' }[s]} ({counts[s] || 0})</a>
      ))}</div>
      {rows.length === 0 ? <p className="empty muted" style={{ borderTop: '2px solid var(--ink)' }}>Nothing here.</p> : (
        <ul className="rows" style={{ borderTop: '2px solid var(--ink)' }}>{rows.map((p) => (
          <li key={p.id}><a className="rowl" href={`/admin/projects/${p.id}`}>
            <span className="rname">{p.name || 'Untitled'}</span>
            <span className="status" style={{ color: 'var(--ink)' }}>{hours(p.hackatime_seconds) ?? 0} h</span>
            <span className="rmeta">{p.uname || p.email}, {p.framework === 'react-native' ? 'React Native' : 'Flutter'}, {p.submitted_at ? `submitted ${new Date(p.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'not submitted'}</span>
          </a></li>
        ))}</ul>
      )}
    </div></main>
    </>
  );
}

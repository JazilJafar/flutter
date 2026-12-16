import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { hours } from '@/lib/hackatime';
import AdminTabs from '@/components/AdminTabs';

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
    <main className="page"><div className="wrap">
      <h1>Admin</h1>
      <AdminTabs on="/admin" />
      <div className="sub">{['submitted', 'changes', 'approved', 'rejected', 'draft'].map((s) => (
        <a key={s} href={`/admin?show=${s}`} className={s === filter ? 'on' : ''}>{s} ({counts[s] || 0})</a>
      ))}</div>
      {rows.length === 0 ? <p className="muted">Nothing here.</p> : (
        <div className="list">{rows.map((p) => (
          <a className="item" key={p.id} href={`/admin/projects/${p.id}`}>
            <div className="spread"><h3>{p.name || 'Untitled'}</h3><span className="muted">{hours(p.hackatime_seconds) ?? '–'}h</span></div>
            <p className="muted">{p.uname || p.email} · {p.framework} · {p.submitted_at ? `submitted ${new Date(p.submitted_at).toLocaleDateString('en-US')}` : 'not submitted'}</p>
          </a>
        ))}</div>
      )}
    </div></main>
  );
}

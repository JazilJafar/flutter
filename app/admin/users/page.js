import { requireAdmin } from '@/lib/auth';
import { db, q } from '@/lib/db';
import { setAdmin } from '@/app/actions';
import AdminTabs from '@/components/AdminTabs';
import PageHead from '@/components/PageHead';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';

export default async function Users({ searchParams }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const rows = await q`select u.*, (select count(*)::int from projects p where p.user_id=u.id) as projects,
    (select coalesce(sum(approved_hours),0)::float from projects p where p.user_id=u.id and p.status='approved') as hours
    from users u order by u.created_at desc limit 500`;
  return (
    <>
    <PageHead title="Users"><AdminTabs on="/admin/users" /></PageHead>
    <main className="page"><div className="wrap">
      <Flash sp={sp} />
      <div className="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Eligible</th><th>Projects</th><th>Hours</th><th>Admin</th></tr></thead><tbody>
        {rows.map((u) => (
          <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.ysws_eligible ? 'yes' : 'no'}</td><td>{u.projects}</td><td>{u.hours}</td>
            <td>{u.id === me.id ? 'you' : (
              <form action={setAdmin}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="on" value={u.is_admin ? '0' : '1'} />
                <button className="btn s sm">{u.is_admin ? 'Remove admin' : 'Make admin'}</button></form>)}</td></tr>
        ))}
      </tbody></table></div>
    </div></main>
    </>
  );
}

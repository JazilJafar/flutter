import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { updateOrder } from '@/app/actions';
import AdminTabs from '@/components/AdminTabs';
import PageHead, { Status } from '@/components/PageHead';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';

export default async function Orders({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const show = ['pending', 'fulfilled', 'rejected'].includes(sp.show) ? sp.show : 'pending';
  const sql = await db();
  const rows = await sql`select o.*, i.name as item, u.name as uname, u.email from orders o join items i on i.id=o.item_id join users u on u.id=o.user_id
    where o.status=${show} order by o.created_at asc limit 300`;
  return (
    <>
    <PageHead title="Orders"><AdminTabs on="/admin/orders" /></PageHead>
    <main className="page"><div className="wrap">
      <div className="filters">{[['pending', 'To send'], ['fulfilled', 'Sent'], ['rejected', 'Rejected']].map(([s, l]) => <a key={s} href={`/admin/orders?show=${s}`} className={s === show ? 'on' : ''}>{l}</a>)}</div>
      <Flash sp={sp} />
      {rows.length === 0 ? <p className="empty muted" style={{ borderTop: '2px solid var(--ink)' }}>Nothing here.</p> : (
        <ul className="rows" style={{ borderTop: '2px solid var(--ink)' }}>{rows.map((o) => (
          <li key={o.id} style={{ padding: '18px 0' }}>
            <div className="spread"><span className="rname">{o.item}</span><span className="muted">{o.price} coins, {new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div>
            <p>{o.uname}, {o.email}</p>
            {o.address && <p style={{ whiteSpace: 'pre-line' }}>{o.address}</p>}
            {o.notes && <p className="muted">Note: {o.notes}</p>}
            <form action={updateOrder} className="row" style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} style={{ width: 'auto' }}><option value="pending">To send</option><option value="fulfilled">Sent</option><option value="rejected">Rejected (refunds coins)</option></select>
              <input name="admin_notes" defaultValue={o.admin_notes} placeholder="Note to the maker, like a tracking number" style={{ flex: 1, minWidth: 200 }} />
              <button className="btn p sm">Save</button>
            </form>
          </li>
        ))}</ul>
      )}
    </div></main>
    </>
  );
}

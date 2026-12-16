import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { updateOrder } from '@/app/actions';
import AdminTabs from '@/components/AdminTabs';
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
    <main className="page"><div className="wrap">
      <h1>Orders</h1>
      <AdminTabs on="/admin/orders" />
      <div className="sub">{['pending', 'fulfilled', 'rejected'].map((s) => <a key={s} href={`/admin/orders?show=${s}`} className={s === show ? 'on' : ''}>{s}</a>)}</div>
      <Flash sp={sp} />
      {rows.length === 0 ? <p className="muted">Nothing here.</p> : (
        <div className="list">{rows.map((o) => (
          <div className="item" key={o.id}>
            <div className="spread"><h3>{o.item}</h3><span className="muted">{o.price} coins · {new Date(o.created_at).toLocaleDateString('en-US')}</span></div>
            <p>{o.uname} · {o.email}</p>
            {o.address && <p style={{ whiteSpace: 'pre-line' }}>{o.address}</p>}
            {o.notes && <p className="muted">“{o.notes}”</p>}
            <form action={updateOrder} className="row" style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} style={{ width: 'auto' }}><option value="pending">pending</option><option value="fulfilled">fulfilled</option><option value="rejected">rejected (refund)</option></select>
              <input name="admin_notes" defaultValue={o.admin_notes} placeholder="Note to maker (tracking number…)" style={{ flex: 1, minWidth: 200 }} />
              <button className="btn p sm">Save</button>
            </form>
          </div>
        ))}</div>
      )}
    </div></main>
  );
}

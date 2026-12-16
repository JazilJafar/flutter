import { currentUser } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { blocker } from '@/lib/shop';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop · Homescreen' };

export default async function Shop({ searchParams }) {
  const sp = await searchParams;
  const user = await currentUser();
  const sql = await db();
  const items = await sql`select * from items where active order by sort, id`;
  const w = user ? await wallet(user.id) : null;
  const owned = user ? Object.fromEntries((await sql`select item_id, count(*)::int as n from orders where user_id=${user.id} and status<>'rejected' group by item_id`).map((r) => [r.item_id, r.n])) : {};
  const orders = user ? await sql`select o.*, i.name from orders o join items i on i.id=o.item_id where o.user_id=${user.id} order by o.created_at desc` : [];

  return (
    <main className="page"><div className="wrap">
      <div className="spread"><h1>Shop</h1>{w && <span className="badge" style={{ fontSize: 18, textTransform: "none" }}>{w.balance} coins</span>}</div>
      <p className="lead">Every approved hour earns 10 coins. Prizes unlock as your apps get downloads.</p>
      <Flash sp={sp} />
      {!user && <div className="note"><a href="/api/auth/login">Log in</a> to see what you can get.</div>}
      <div className="shopgrid">
        {items.map((it) => {
          const why = w ? blocker(it, w, owned[it.id] || 0) : null;
          return (
            <div className={`item prod${why ? ' locked' : ''}`} key={it.id}>
              <div className="pic"><img src={it.image_url || '/shop/default.webp'} alt="" loading="lazy" /></div>
              <h3>{it.name}</h3>
              <p className="muted">{it.price === 0 ? 'Free' : `${it.price} coins`}{it.min_downloads > 0 && ` · ${it.min_downloads}+ downloads`}</p>
              <p>{it.description}</p>
              {user && <p style={{ marginTop: 14 }}>{why ? <span className="muted">{why}</span> : <a className="btn p sm" href={`/shop/${it.id}`}>Get it</a>}</p>}
            </div>
          );
        })}
      </div>
      {orders.length > 0 && (<>
        <h2>Your orders</h2>
        <div className="tablewrap"><table><thead><tr><th>Item</th><th>Coins</th><th>Status</th><th>Note</th><th>Date</th></tr></thead><tbody>
          {orders.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.price}</td><td><span className={`badge ${o.status}`}>{o.status}</span></td><td>{o.admin_notes}</td><td>{new Date(o.created_at).toLocaleDateString('en-US')}</td></tr>)}
        </tbody></table></div>
      </>)}
    </div></main>
  );
}

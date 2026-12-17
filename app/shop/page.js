import { currentUser } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { blocker } from '@/lib/shop';
import Flash from '@/components/Flash';
import PageHead, { Figs, Status } from '@/components/PageHead';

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
    <>
      <PageHead title="Shop" sub="Every approved hour earns 10 coins. The prizes unlock as your apps get downloads on Google Play.">
        {w ? <Figs items={[['coins to spend', w.balance, true], ['downloads on your best app', w.downloads]]} />
           : <p className="sub"><a href="/api/auth/login">Log in</a> to see what you can get.</p>}
      </PageHead>
      <main className="page"><div className="wrap">
        <Flash sp={sp} />
        <div className="prods">
          {items.map((it) => {
            const why = w ? blocker(it, w, owned[it.id] || 0) : null;
            return (
              <div className="prod" key={it.id}>
                <div className="pic"><img src={it.image_url || '/shop/default.webp'} alt="" loading="lazy" /></div>
                <h3>{it.name}</h3>
                <p className="price">{it.price === 0 ? 'Free' : `${it.price} coins`}{it.min_downloads > 0 && <span> at {it.min_downloads}+ downloads</span>}</p>
                <p className="d">{it.description}</p>
                {user && <div className="act">{why ? <span className="why">{why}</span> : <a className="btn p sm" href={`/shop/${it.id}`}>Get it</a>}</div>}
              </div>
            );
          })}
        </div>

        {orders.length > 0 && (
          <section className="sec">
            <div className="sechead"><h2>Your orders</h2></div>
            <div className="tablewrap"><table><thead><tr><th>Item</th><th>Coins</th><th>Status</th><th>Note</th><th>Date</th></tr></thead><tbody>
              {orders.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.price}</td><td><Status s={o.status} /></td><td>{o.admin_notes}</td><td>{new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td></tr>)}
            </tbody></table></div>
          </section>
        )}
      </div></main>
    </>
  );
}

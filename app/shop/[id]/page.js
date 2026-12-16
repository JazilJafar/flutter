import { notFound } from 'next/navigation';
import { requireUser, formatAddress } from '@/lib/auth';
import { toId } from '@/lib/secure';
import { db, wallet } from '@/lib/db';
import { blocker } from '@/lib/shop';
import { buyItem } from '@/app/actions';
import Flash from '@/components/Flash';
import PageHead from '@/components/PageHead';

export const dynamic = 'force-dynamic';

export default async function Item({ params, searchParams }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const sql = await db();
  const [it] = await sql`select * from items where id=${toId(id)} and active`;
  if (!it) notFound();
  const w = await wallet(user.id);
  const [{ n }] = await sql`select count(*)::int as n from orders where user_id=${user.id} and item_id=${it.id} and status<>'rejected'`;
  const why = blocker(it, w, n);

  return (
    <>
      <PageHead title={it.name} back={['/shop', 'Shop']} sub={`${it.price === 0 ? 'Free' : `${it.price} coins`}. You have ${w.balance} coins.`} />
      <main className="page"><div className="wrap">
        <Flash sp={sp} />
        <div className="itemgrid">
          <div className="pic" style={{ margin: 0 }}><img src={it.image_url || '/shop/default.webp'} alt="" /></div>
          <div>
            <p className="lead">{it.description}</p>
            {why ? <p className="notice" style={{ borderTop: '1px solid var(--rule)' }}>{why}.</p> : (
              <form action={buyItem} className="f">
                <input type="hidden" name="item" value={it.id} />
                {it.needs_address && <label>Shipping address<small>Where should we send it?</small><textarea id="address" name="address" defaultValue={formatAddress(user.address)} required minLength={10} /></label>}
                <label>Anything we should know? (optional)<textarea id="notes" name="notes" placeholder={it.needs_address ? 'Shirt size, and so on' : ''} /></label>
                <div><button className="btn p">{it.price === 0 ? 'Claim it' : `Spend ${it.price} coins`}</button></div>
              </form>
            )}
          </div>
        </div>
      </div></main>
    </>
  );
}

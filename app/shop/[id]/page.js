import { notFound } from 'next/navigation';
import { requireUser, formatAddress } from '@/lib/auth';
import { db, wallet } from '@/lib/db';
import { blocker } from '@/lib/shop';
import { buyItem } from '@/app/actions';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';

export default async function Item({ params, searchParams }) {
  const user = await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const sql = await db();
  const [it] = await sql`select * from items where id=${+id || 0} and active`;
  if (!it) notFound();
  const w = await wallet(user.id);
  const [{ n }] = await sql`select count(*)::int as n from orders where user_id=${user.id} and item_id=${it.id} and status<>'rejected'`;
  const why = blocker(it, w, n);

  return (
    <main className="page"><div className="wrap">
      <p><a href="/shop">← Shop</a></p>
      <div className="pic big"><img src={it.image_url || '/shop/default.webp'} alt="" /></div>
      <h1>{it.name}</h1>
      <p className="lead">{it.description}</p>
      <Flash sp={sp} />
      <p><b>{it.price === 0 ? 'Free' : `${it.price} coins`}</b> · you have {w.balance} coins</p>
      {why ? <div className="note">{why}.</div> : (
        <form action={buyItem} className="f">
          <input type="hidden" name="item" value={it.id} />
          {it.needs_address && <label>Shipping address<small>From your Hack Club account. Fix it here if it&apos;s wrong.</small><textarea name="address" defaultValue={formatAddress(user.address)} required minLength={10} /></label>}
          <label>Anything we should know? (optional)<textarea name="notes" placeholder={it.needs_address ? 'Shirt size, etc.' : ''} /></label>
          <div><button className="btn p">{it.price === 0 ? 'Claim it' : `Spend ${it.price} coins`}</button></div>
        </form>
      )}
    </div></main>
  );
}

import { requireAdmin } from '@/lib/auth';
import { db, q } from '@/lib/db';
import { saveItem } from '@/app/actions';
import AdminTabs from '@/components/AdminTabs';
import PageHead from '@/components/PageHead';
import Flash from '@/components/Flash';

export const dynamic = 'force-dynamic';

function ItemForm({ it }) {
  const v = it || { name: '', description: '', price: 0, requires_approved: false, min_downloads: 0, per_user_limit: null, needs_address: true, active: true, sort: 0, image_url: '' };
  return (
    <form action={saveItem} className="f" style={{ maxWidth: 'none', padding: '26px 0', borderBottom: '1px solid var(--rule)' }}>
      <input type="hidden" name="id" value={it?.id || ''} />
      <label>Name<input name="name" defaultValue={v.name} required /></label>
      <div className="row" style={{ alignItems: 'end' }}>
        {v.image_url && <div className="pic" style={{ width: 150, margin: 0 }}><img src={v.image_url} alt="" /></div>}
        <label style={{ flex: 1 }}>Image<small>A link to a picture (https://…), or one of ours: /shop/stickers.webp, /shop/sticker-pack.webp, /shop/tshirt.webp, /shop/hoodie.webp, /shop/tote.webp, /shop/mystery.webp, /shop/play-grant.webp</small>
          <input name="image_url" defaultValue={v.image_url} placeholder="https://… or /shop/….webp" /></label>
      </div>
      <label>Description<textarea name="description" defaultValue={v.description} style={{ minHeight: 60 }} /></label>
      <div className="grid2">
        <label>Price (coins)<input name="price" type="number" min="0" defaultValue={v.price} /></label>
        <label>Min downloads<input name="min_downloads" type="number" min="0" defaultValue={v.min_downloads} /></label>
        <label>Limit per person<small>Empty = no limit</small><input name="per_user_limit" type="number" min="0" defaultValue={v.per_user_limit ?? ''} /></label>
        <label>Order<input name="sort" type="number" defaultValue={v.sort} /></label>
      </div>
      <div className="row">
        <label className="row"><input type="checkbox" name="requires_approved" defaultChecked={v.requires_approved} /> Needs approved project</label>
        <label className="row"><input type="checkbox" name="needs_address" defaultChecked={v.needs_address} /> Ships (ask address)</label>
        <label className="row"><input type="checkbox" name="active" defaultChecked={v.active} /> Shown in shop</label>
      </div>
      <div><button className="btn p sm">{it ? 'Save' : 'Add item'}</button></div>
    </form>
  );
}

export default async function Items({ searchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const items = await q`select * from items order by sort, id`;
  return (
    <>
    <PageHead title="Shop items"><AdminTabs on="/admin/items" /></PageHead>
    <main className="page"><div className="wrap">
      <Flash sp={sp} />
      <div style={{ borderTop: '2px solid var(--ink)' }}>{items.map((it) => <ItemForm key={it.id} it={it} />)}</div>
      <section className="sec"><div className="sechead"><h2>New item</h2></div>
      <ItemForm />
      </section>
    </div></main>
    </>
  );
}

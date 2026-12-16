export default function AdminTabs({ on }) {
  const t = [['/admin', 'Review queue'], ['/admin/orders', 'Orders'], ['/admin/items', 'Shop items'], ['/admin/users', 'Users']];
  return <div className="tabs">{t.map(([h, l]) => <a key={h} href={h} className={on === h ? 'on' : ''}>{l}</a>)}</div>;
}

// The top of each page's app window: title, optional back link, subtitle, actions and figures.
export default function PageHead({ title, back, sub, right, children }) {
  return (
    <header className="phead"><div className="wrap">
      {back && <a className="back" href={back[0]}>‹ {back[1]}</a>}
      <div className="spread" style={{ alignItems: 'flex-end' }}><h1>{title}</h1>{right}</div>
      {sub && <p className="sub">{sub}</p>}
      {children}
    </div></header>
  );
}

// Numbers written in a line, like "25 coins   6.5 approved hours".
export function Figs({ items }) {
  return (
    <ul className="nums">
      {items.map(([label, value, hot]) => <li key={label} className={hot ? 'hot' : ''}><b>{value}</b> {label}</li>)}
    </ul>
  );
}

export function Status({ s }) {
  const label = { draft: 'Draft', submitted: 'Waiting for review', changes: 'Needs changes', approved: 'Approved', rejected: 'Not approved', pending: 'Pending', fulfilled: 'Sent' }[s] || s;
  return <span className={`status ${s}`}>{label}</span>;
}

import { notFound } from 'next/navigation';
import { steps, renderStep } from '@/lib/guide';
import GuideKeys from '@/components/GuideKeys';


export async function generateMetadata({ params }) {
  const { step } = await params;
  const s = steps().find((x) => x.slug === step);
  return { title: s ? `${s.title} · Flutter guide · Homescreen` : 'Guide · Homescreen' };
}

export default async function Step({ params }) {
  const { step } = await params;
  const all = steps();
  const i = all.findIndex((s) => s.slug === step);
  if (i < 0) notFound();
  const s = all[i], prev = all[i - 1], next = all[i + 1];
  const pct = Math.round(((i + 1) / all.length) * 100);

  return (
    <main className="page"><div className="wrap gwrap">
      <aside className="gside" aria-label="Guide steps">
        <a href="/guide" style={{ display: 'block', fontWeight: 700, color: 'var(--ink)', marginBottom: 10 }}>Flutter guide</a>
        <ol>{all.map((x, j) => (
          <li key={x.slug}><a href={`/guide/${x.slug}`} className={j === i ? 'on' : j < i ? 'past' : ''} aria-current={j === i ? 'step' : undefined}><span>{j + 1}</span>{x.title}</a></li>
        ))}</ol>
      </aside>
      <article className="gmain">
        <p className="gcount">Step {i + 1} of {all.length}</p>
        <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
        <h1>{s.title}</h1>
        <div className="md" dangerouslySetInnerHTML={{ __html: renderStep(s.md) }} />
        <div className="pager">
          {prev ? <a className="pg" href={`/guide/${prev.slug}`}><b>← Previous</b><small>{prev.title}</small></a> : <span />}
          {next ? <a className="pg nx" href={`/guide/${next.slug}`}><b>Next →</b><small>{next.title}</small></a>
                : <a className="pg nx" href="/dashboard"><b>Done →</b><small>Go to your dashboard</small></a>}
        </div>
        <GuideKeys prev={prev && `/guide/${prev.slug}`} next={next && `/guide/${next.slug}`} />
      </article>
    </div></main>
  );
}

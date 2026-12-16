import { steps } from '@/lib/guide';

export const metadata = { title: 'Guide: your first Flutter app · Homescreen' };

export default function GuideHome() {
  const all = steps();
  return (
    <main className="page"><div className="wrap guide">
      <h1>Your first app: a todo list in Flutter</h1>
      <p className="lead">Never made an app? Start here. {all.length} short steps take you from installing Flutter to publishing on Google Play. Every piece of code is explained.</p>
      <p><a className="btn p" href={`/guide/${all[0].slug}`}>Start the guide →</a></p>
      <ol className="steplist">
        {all.map((s, i) => <li key={s.slug}><a href={`/guide/${s.slug}`}><span>{i + 1}</span>{s.title}</a></li>)}
      </ol>
    </div></main>
  );
}

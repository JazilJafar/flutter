import { steps } from '@/lib/guide';
import PageHead from '@/components/PageHead';

export const metadata = { title: 'Guide: your first Flutter app · Homescreen' };

export default function GuideHome() {
  const all = steps();
  return (
    <>
      <PageHead title="Your first app: a todo list in Flutter" sub={`Never made an app? Start here. ${all.length} short steps take you from installing Flutter to publishing on Google Play, and every piece of code is explained.`}>
        <p style={{ margin: '26px 0 0' }}><a className="btn p" href={`/guide/${all[0].slug}`}>Start the guide →</a></p>
      </PageHead>
      <main className="page"><div className="wrap" style={{ maxWidth: 780 }}>
        <ol className="steplist">
          {all.map((s, i) => <li key={s.slug}><a href={`/guide/${s.slug}`}><span>{i + 1}</span>{s.title}</a></li>)}
        </ol>
      </div></main>
    </>
  );
}

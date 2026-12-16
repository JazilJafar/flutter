'use client';
import { useEffect, useState, useTransition } from 'react';
import { finishOnboarding } from '@/app/actions';

// Homiee, the Homescreen dinosaur, walks new makers through how Homescreen works.
export default function OrpheusTour({ name, since, open: startOpen }) {
  const [open, setOpen] = useState(startOpen);
  const [i, setI] = useState(0);
  const [, start] = useTransition();

  const steps = [
    { t: `Hi${name ? ` ${name}` : ''}! I'm Homiee`, b: <>I&apos;m the Homescreen dinosaur. Welcome to <b>Homescreen</b>, where you make an app and publish it on Google Play. Let me show you how it works!</> },
    { t: 'First, connect Hackatime', b: <>Hackatime counts how long you code. Press <b>Connect Hackatime</b> on your dashboard. Only time since <b>{since}</b> counts, and you need at least <b>4 hours</b>.</> },
    { t: 'Build an app', b: <>Make an app in <b>Flutter</b> or <b>React Native</b>. Never made one? My <a href="/guide">step-by-step guide</a> helps you build a todo app from zero.</> },
    { t: 'Get 5 people to try it', b: <>Ask <b>5 people</b> to try your app. Friends, family, classmates: anyone counts! Write down what each of them said, and fix what they found.</> },
    { t: 'Submit it here', b: <>Press <b>New project</b>, fill it in, tick your Hackatime projects and submit. A reviewer checks it. Every approved hour = <b>10 coins</b> for the <a href="/shop">shop</a>.</> },
    { t: 'Publish it', b: <>Once you&apos;re approved, claim the <b>$25 Google Play fee grant</b> in the shop and publish your app. Then add your Play Store link to your project.</> },
    { t: 'More downloads, more prizes', b: <>At <b>10+</b> downloads you get stickers, at <b>50+</b> a Hack Club t-shirt, and at <b>500+</b> a mystery prize. Share your app with everyone you know.</> },
    { t: "That's it. Go make something!", b: <>Stuck? Ask in the <a href="https://hackclub.com/slack">Hack Club Slack</a>. People there are nice, and someone has hit the same problem before. You can watch this tour again from your dashboard.</> },
  ];
  const last = i === steps.length - 1;

  const close = () => { setOpen(false); start(() => finishOnboarding()); };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, steps.length - 1));
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0));
    };
    addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  });

  useEffect(() => {
    const replay = () => { setI(0); setOpen(true); };
    addEventListener('orpheus-tour', replay);
    return () => removeEventListener('orpheus-tour', replay);
  }, []);

  if (!open) return null;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-t">
      <div className="tourbox">
        <button className="tourskip" onClick={close}>Skip</button>
        <img className="orph" src="/orpheus.webp" alt="Homiee, the Homescreen dinosaur" width="630" height="640" />
        <div className="bubble" key={i}>
          <h2 id="tour-t">{steps[i].t}</h2>
          <p>{steps[i].b}</p>
          <div className="spread" style={{ marginTop: 18 }}>
            <span className="count">{i + 1} of {steps.length}</span>
            <div className="row">
              {i > 0 && <button className="btn s sm" onClick={() => setI(i - 1)}>← Back</button>}
              {last ? <button className="btn p sm" onClick={close} autoFocus>Let&apos;s go!</button>
                    : <button className="btn p sm" onClick={() => setI(i + 1)} autoFocus>Next →</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReplayTour() {
  return <button className="btn s sm" onClick={() => dispatchEvent(new Event('orpheus-tour'))}>Watch Homiee&apos;s tour again</button>;
}

import Script from 'next/script';
import Clock from '@/components/Clock';
import Icon from '@/components/Icons';

const APPS = [
  ['/api/auth/login', 'Start', 'start', 'sky'],
  ['/guide', 'Guide', 'guide', ''],
  ['/shop', 'Shop', 'shop', ''],
  ['https://hackclub.com/slack', 'Slack', 'chat', ''],
];

export default function Home() {
  return (
    <>
      <header className="hero" id="top">
        <canvas id="bf" aria-hidden="true"></canvas>
        <div className="lock">
          <p className="date"><Clock date /></p>
          <h1><img className="big" src="/logo-full.png" alt="Homescreen: Make an app. Publish it." width="1300" height="634" /></h1>
          <p className="ysws">a Hack Club YSWS for teens</p>
          <ul className="icons">
            {APPS.map(([href, label, icon, tone]) => (
              <li key={label}><a className="app" href={href}><span className={`ico ${tone}`}><Icon name={icon} size={32} /></span><span className="aname">{label}</span></a></li>
            ))}
          </ul>
        </div>
      </header>

      <section className="widgets" id="how" aria-label="About Homescreen">
        <div className="wg wide rv">
          <p className="wl">How it works</p>
          <ol className="steps">
            <li><b>Build</b><span>Make an app in Flutter or React Native. Spend at least 4 hours on it.</span></li>
            <li><b>Test</b><span>Get 5 people to try it and give you feedback.</span></li>
            <li><b>Ship</b><span>We pay the $25 Google Play fee. Publish it.</span></li>
          </ol>
        </div>

        <div className="wg tall rv">
          <p className="wl">Downloads unlock</p>
          <ul className="unlock">
            <li><b>10+</b><span>Stickers</span></li>
            <li><b>50+</b><span>Hack Club t-shirt</span></li>
            <li><b>500+</b><span>Mystery prize</span></li>
          </ul>
        </div>

        <a className="wg sky rv" href="/shop">
          <p className="wl">Shop</p>
          <b className="wbig">10</b>
          <span>coins for every approved hour</span>
        </a>

        <a className="wg navy rv" href="/guide">
          <p className="wl">Guide</p>
          <b className="wmid">Never made an app?</b>
          <span>Build a todo app in Flutter, step by step.</span>
        </a>

        <div className="wg wide cta rv" id="join">
          <div>
            <p className="wl">Ready?</p>
            <b className="wmid">Join the Hack Club Slack and start building.</b>
          </div>
          <div className="btns"><a className="btn p" href="/api/auth/login">Start building</a><a className="btn s" href="https://hackclub.com/slack">Join the Slack</a></div>
        </div>
      </section>
      <Script src="/home.js" strategy="afterInteractive" />
    </>
  );
}

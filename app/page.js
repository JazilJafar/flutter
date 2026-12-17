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

      <main className="note" id="how">
        <h2>How it works</h2>
        <p>Make an app in Flutter or React Native and put at least 4 hours into it. Hackatime keeps track of your time.</p>
        <p>Give it to 5 people. Let them use it and tell you what they think, then fix what bugs them.</p>
        <p>Submit it here. Once a reviewer approves it, we pay the $25 Google Play developer fee and you publish it.</p>
        <p className="muted">Never made an app? The <a href="/guide">guide</a> walks you through a todo app in Flutter, one step at a time.</p>

        <h2>Then get people to download it</h2>
        <ul>
          <li><b>10 downloads</b> gets you Hack Club stickers.</li>
          <li><b>50 downloads</b> gets you a Hack Club t-shirt.</li>
          <li><b>500 downloads</b> gets you a mystery prize.</li>
        </ul>
        <p>You also get 10 coins for every approved hour to spend in the <a href="/shop">shop</a>.</p>

        <p className="btns"><a className="btn p" href="/api/auth/login">Start building</a><a className="btn s" href="https://hackclub.com/slack">Ask in Slack</a></p>
      </main>
      <Script src="/home.js" strategy="afterInteractive" />
    </>
  );
}

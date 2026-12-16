import Script from 'next/script';

export default function Home() {
  return (
    <>
      <header className="hero band" id="top">
        <canvas id="bf" aria-hidden="true"></canvas>
        <div className="wrap"><div>
          <h1><img className="big" src="/logo-full.png" alt="Homescreen: Make an app. Publish it." width="1300" height="634" /></h1>
          <div className="btns"><a className="btn p" href="/api/auth/login">Start building</a><a className="btn s" href="#how">How it works</a></div>
          <br /><span className="ysws">a Hack Club YSWS</span>
        </div></div>
      </header>

      <section className="how band" id="how"><div className="wrap">
        <h2 className="rv">How it works</h2>
        <div className="grid3">
          <div className="card rv"><h3>Build</h3><p>Make an app in Flutter or React Native. Spend at least 4 hours on it.</p></div>
          <div className="card rv"><h3>Test</h3><p>Get 5 people to try it and give you feedback.</p></div>
          <div className="card rv"><h3>Ship</h3><p>We pay the $25 Google Play fee. Publish it.</p></div>
        </div>
        <p className="rv" style={{ marginTop: 24 }}>Never made an app? <a href="/guide">Follow our guide to build a todo app in Flutter.</a></p>
      </div></section>

      <section className="prizes band" id="prizes"><div className="wrap">
        <h2 className="rv">Reach more, unlock stuff</h2>
        <div className="pz">
          <div className="rv"><b>10+</b>Stickers</div>
          <div className="rv"><b>50+</b>Hack Club t-shirt</div>
          <div className="rv"><b>500+</b>Mystery prize</div>
        </div>
        <p className="rv" style={{ marginTop: 24 }}>Every approved hour also earns you 10 coins for the <a href="/shop">shop</a>.</p>
      </div></section>

      <section className="join band" id="join"><div className="wrap">
        <h2 className="rv">Ready?</h2>
        <p>Join the Hack Club Slack and start building.</p>
        <div className="btns"><a className="btn p" href="https://hackclub.com/slack">Join the Slack</a><a className="btn s" href="https://docs.flutter.dev/get-started">Install Flutter</a><a className="btn s" href="https://reactnative.dev/docs/environment-setup">Start with React Native</a></div>
      </div></section>
      <Script src="/home.js" strategy="afterInteractive" />
    </>
  );
}

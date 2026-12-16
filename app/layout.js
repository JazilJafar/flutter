import './globals.css';
import Nav from '@/components/Nav';

export const metadata = {
  title: 'Homescreen: Make an app. Publish it.',
  description: 'A Hack Club YSWS. Build an app in Flutter or React Native, and we pay the $25 Google Play developer fee.',
  icons: { icon: '/logo-icon.png' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Nav />
        {children}
        <footer>A <a href="https://hackclub.com">Hack Club</a> YSWS</footer>
      </body>
    </html>
  );
}

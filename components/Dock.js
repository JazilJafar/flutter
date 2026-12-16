'use client';
import { usePathname } from 'next/navigation';
import Icon from './Icons';

// The dock at the bottom of every page, like the one on a phone's home screen.
export default function Dock({ loggedIn, admin }) {
  const path = usePathname() || '/';
  const items = [
    ['/', 'Home', 'home'],
    ['/guide', 'Guide', 'guide'],
    ['/shop', 'Shop', 'shop'],
    loggedIn ? ['/dashboard', 'My apps', 'apps'] : ['/api/auth/login', 'Log in', 'user'],
    ...(admin ? [['/admin', 'Admin', 'admin']] : []),
  ];
  const on = (href) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`) || (href === '/dashboard' && path.startsWith('/projects')));
  return (
    <nav className="dock" aria-label="Main">
      {items.map(([href, label, icon]) => (
        <a key={href} href={href} className={on(href) ? 'on' : ''} aria-current={on(href) ? 'page' : undefined}>
          <span className="dico"><Icon name={icon} /></span>
          <span className="dl">{label}</span>
        </a>
      ))}
    </nav>
  );
}

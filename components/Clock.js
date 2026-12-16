'use client';
import { useEffect, useState } from 'react';

// The time in the status bar, like on a phone. Empty until the browser knows the local time.
export default function Clock({ date = false }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <span suppressHydrationWarning>&nbsp;</span>;
  if (date) return <span>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>;
  return <span>{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/, '')}</span>;
}

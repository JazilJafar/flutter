'use client';
import { useEffect } from 'react';

// Arrow keys move between steps; every code block gets a Copy button.
export default function GuideKeys({ prev, next }) {
  useEffect(() => {
    let gone = false;
    const onKey = (e) => {
      if (gone) return;
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight' && next) { gone = true; location.href = next; }
      if (e.key === 'ArrowLeft' && prev) { gone = true; location.href = prev; }
    };
    addEventListener('keydown', onKey);
    const added = [];
    document.querySelectorAll('.md pre').forEach((pre) => {
      if (pre.querySelector('.copy')) return;
      const b = document.createElement('button');
      b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
      b.onclick = async () => {
        try { await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText); b.textContent = 'Copied!'; }
        catch { b.textContent = 'Select and copy'; }
        setTimeout(() => (b.textContent = 'Copy'), 1500);
      };
      pre.appendChild(b); added.push(b);
    });
    return () => { removeEventListener('keydown', onKey); added.forEach((b) => b.remove()); };
  }, [prev, next]);
  return null;
}

// Simple line icons for the dock and app icons. 24x24, drawn with the current colour.
const P = {
  home: <><path d="M4 11.5 12 5l8 6.5" /><path d="M6.5 10v9h11v-9" /><path d="M10 19v-5h4v5" /></>,
  guide: <><path d="M5 5.5c2.5-1 5-1 7 .8v13c-2-1.8-4.5-1.8-7-.8z" /><path d="M19 5.5c-2.5-1-5-1-7 .8v13c2-1.8 4.5-1.8 7-.8z" /></>,
  shop: <><path d="M6 8h12l-1 11H7z" /><path d="M9 8V7a3 3 0 0 1 6 0v1" /></>,
  apps: <><rect x="5" y="5" width="5.5" height="5.5" rx="1.6" /><rect x="13.5" y="5" width="5.5" height="5.5" rx="1.6" /><rect x="5" y="13.5" width="5.5" height="5.5" rx="1.6" /><rect x="13.5" y="13.5" width="5.5" height="5.5" rx="1.6" /></>,
  admin: <><path d="M12 4.5 18.5 7v5c0 4-2.8 6.6-6.5 7.5C8.3 18.6 5.5 16 5.5 12V7z" /><path d="m9.3 12 2 2 3.6-3.8" /></>,
  start: <><path d="M8 5.5v13l10.5-6.5z" /></>,
  chat: <><path d="M5 6.5h14v9H10l-4 3v-3H5z" /></>,
  plus: <><path d="M12 6v12M6 12h12" /></>,
  user: <><circle cx="12" cy="9" r="3.5" /><path d="M5.5 19c1-3.4 3.6-5 6.5-5s5.5 1.6 6.5 5" /></>,
};
export default function Icon({ name, size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  );
}

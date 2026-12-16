import { unseal } from './secure';

const BASE = process.env.HACKATIME_URL || 'https://hackatime.hackclub.com';
export const HACKATIME = BASE;

// Only coding time from this day on counts (UTC). Can be changed with the TRACKING_START env var (YYYY-MM-DD).
export const TRACKING_START = /^\d{4}-\d{2}-\d{2}$/.test(process.env.TRACKING_START || '') ? process.env.TRACKING_START : '2026-11-01';
export const trackingStartLabel = () => new Date(`${TRACKING_START}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const projectNames = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
export const hours = (s) => (s == null ? null : Math.round((s / 3600) * 10) / 10);

// Local testing without network: DEV_LOGIN users get fake Hackatime data.
export const fakeHackatime = () => process.env.DEV_LOGIN === '1' && !process.env.VERCEL;
const FAKE = [
  { name: 'tiny_todo', total_seconds: 19200, most_recent_heartbeat: new Date().toISOString() },
  { name: 'homework-tracker', total_seconds: 7400, most_recent_heartbeat: new Date(Date.now() - 864e5).toISOString() },
  { name: 'dotfiles', total_seconds: 1500, most_recent_heartbeat: new Date(Date.now() - 20 * 864e5).toISOString() },
];

export const hackatimeEnabled = () => !!process.env.HACKATIME_CLIENT_ID || fakeHackatime();
export const isConnected = (user) => !!user?.hackatime_token || (fakeHackatime() && !!user?.hackatime_user_id);

async function api(user, path) {
  if (!unseal(user.hackatime_token)) throw new Error('Your Hackatime connection expired. Connect Hackatime again.');
  const r = await fetch(`${BASE}${path}`, { headers: { Authorization: `Bearer ${unseal(user.hackatime_token)}` }, cache: 'no-store' });
  if (r.status === 401 || r.status === 403) throw new Error('Your Hackatime connection expired. Connect Hackatime again.');
  if (!r.ok) throw new Error(`Hackatime returned an error (${r.status}). Try again later.`);
  return r.json();
}

// The user's Hackatime projects with total time, newest first. Needs a connected account.
export async function listProjects(user) {
  if (fakeHackatime() && !user.hackatime_token) return FAKE;
  const j = await api(user, `/api/v1/authenticated/projects?start_date=${TRACKING_START}`);
  return (j.projects || []).filter((p) => p.name && !p.archived)
    .sort((a, b) => String(b.most_recent_heartbeat || '').localeCompare(String(a.most_recent_heartbeat || '')));
}

const day = (d) => new Date(d).toISOString().slice(0, 10);

// Seconds coded on the given Hackatime projects since `since`. Throws with a readable message on failure.
export async function hackatimeSeconds(user, names, since) {
  if (!names.length) throw new Error('Pick your Hackatime project(s) first.');
  if (fakeHackatime() && !user.hackatime_token) return FAKE.filter((p) => names.includes(p.name)).reduce((a, p) => a + p.total_seconds, 0);

  if (user.hackatime_token) {
    // Hackatime allows at most 366 days per request.
    const start = new Date(Math.max(new Date(since).getTime(), Date.now() - 365 * 864e5));
    const q = new URLSearchParams({ projects: names.join(','), start_date: day(start), end_date: day(Date.now()) });
    const j = await api(user, `/api/v1/authenticated/project_time?${q}`);
    return Math.round(j.total_seconds || 0);
  }

  // Not connected: fall back to public stats via Slack ID.
  if (!user.slack_id) throw new Error('Connect Hackatime so we can read your hours.');
  const u = new URL(`${BASE}/api/v1/users/${encodeURIComponent(user.slack_id)}/stats`);
  u.searchParams.set('total_seconds', 'true');
  u.searchParams.set('filter_by_project', names.join(','));
  u.searchParams.set('start_date', new Date(since).toISOString());
  const r = await fetch(u, { cache: 'no-store' });
  if (r.status === 404) throw new Error('Hackatime could not find you. Connect Hackatime instead.');
  if (r.status === 403) throw new Error('Your Hackatime stats are private. Connect Hackatime instead.');
  if (!r.ok) throw new Error(`Hackatime returned an error (${r.status}). Try again later.`);
  return Math.round((await r.json()).total_seconds || 0);
}

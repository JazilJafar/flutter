const BASE = process.env.HACKATIME_URL || 'https://hackatime.hackclub.com';

export const projectNames = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

// Seconds coded on the given Hackatime projects since `since`. Throws with a readable message on failure.
export async function hackatimeSeconds(slackId, names, since) {
  if (!slackId) throw new Error('Your Hack Club account has no Slack ID linked, so we cannot look up Hackatime.');
  if (!names.length) throw new Error('Add the Hackatime project name(s) first.');
  const u = new URL(`${BASE}/api/v1/users/${encodeURIComponent(slackId)}/stats`);
  u.searchParams.set('total_seconds', 'true');
  u.searchParams.set('filter_by_project', names.join(','));
  u.searchParams.set('start_date', new Date(since).toISOString());
  const r = await fetch(u, { cache: 'no-store' });
  if (r.status === 404) throw new Error('Hackatime could not find you. Make sure you have a Hackatime account linked to your Slack.');
  if (r.status === 403) throw new Error('Your Hackatime stats are private. Turn on public stats in Hackatime settings.');
  if (!r.ok) throw new Error(`Hackatime returned an error (${r.status}). Try again later.`);
  const j = await r.json();
  return Math.round(j.total_seconds || 0);
}

// The user's Hackatime project names, for suggestions. Never throws.
export async function hackatimeProjects(slackId) {
  if (!slackId) return [];
  try {
    const r = await fetch(`${BASE}/api/v1/users/${encodeURIComponent(slackId)}/projects`, { next: { revalidate: 300 } });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j.projects) ? j.projects.filter((p) => typeof p === 'string') : [];
  } catch { return []; }
}

export const hours = (s) => (s == null ? null : Math.round((s / 3600) * 10) / 10);

// Local testing without network: DEV_LOGIN users get fake hours.
export const fakeHackatime = () => process.env.DEV_LOGIN === '1' && !process.env.VERCEL;

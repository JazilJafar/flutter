'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db, q, wallet } from '@/lib/db';
import { requireUser, requireAdmin } from '@/lib/auth';
import { flashSig, toId } from '@/lib/secure';
import { hackatimeSeconds, projectNames, fakeHackatime, TRACKING_START } from '@/lib/hackatime';

const MIN_HOURS = 4;
const TESTERS = 5;
const s = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
const url = (v) => { const t = s(v, 500); if (!t) return ''; try { const u = new URL(t); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };
const back = (path, msg, kind = 'err') => redirect(`${path}${path.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(msg)}&s=${flashSig(kind, msg)}`);

async function ownProject(user, id) {
  const sql = await db();
  const [p] = await sql`select * from projects where id=${toId(id)} and user_id=${user.id}`;
  if (!p) redirect('/dashboard');
  return p;
}

// Hours count from TRACKING_START (November 1, 2026 by default).
async function refreshHours(user, p) {
  const secs = await hackatimeSeconds(user, projectNames(p.hackatime_projects), `${TRACKING_START}T00:00:00Z`);
  const sql = await db();
  await sql`update projects set hackatime_seconds=${secs}, hackatime_checked_at=now() where id=${p.id}`;
  return secs;
}

export async function createProject() {
  const user = await requireUser();
  const sql = await db();
  const [p] = await sql`insert into projects (user_id, testers) values (${user.id}, ${sql.json(Array.from({ length: TESTERS }, () => ({ name: '', feedback: '' })))}) returning id`;
  redirect(`/projects/${p.id}`);
}

export async function saveAndSubmitProject(fd) { return saveProject(fd, true); }

export async function saveProject(fd, submit = false) {
  const user = await requireUser();
  const p = await ownProject(user, fd.get('id'));
  const path = `/projects/${p.id}`;
  const sql = await db();
  if (!['draft', 'changes'].includes(p.status)) {
    // After submitting, only the Play Store link can change.
    await sql`update projects set play_url=${url(fd.get('play_url'))}, updated_at=now() where id=${p.id}`;
    back(path, 'Saved.', 'ok');
  }
  const testers = Array.from({ length: TESTERS }, (_, i) => ({ name: s(fd.get(`t${i}_name`), 100), feedback: s(fd.get(`t${i}_feedback`), 1500) }));
  const fw = fd.get('framework') === 'react-native' ? 'react-native' : 'flutter';
  const picked = fd.has('ht_list') ? fd.getAll('ht').map((x) => s(x, 100)).filter(Boolean) : projectNames(s(fd.get('hackatime_projects'), 300));
  const others = await sql`select name, hackatime_projects from projects where user_id=${user.id} and id<>${p.id}`;
  for (const o of others) {
    const clash = picked.find((n) => projectNames(o.hackatime_projects).includes(n));
    if (clash) back(path, `The Hackatime project "${clash}" is already used by your app "${o.name || 'Untitled'}". Each Hackatime project can only count once.`);
  }
  await sql`update projects set
    name=${s(fd.get('name'), 80)}, description=${s(fd.get('description'), 1500)}, framework=${fw},
    repo_url=${url(fd.get('repo_url'))}, demo_url=${url(fd.get('demo_url'))}, play_url=${url(fd.get('play_url'))},
    hackatime_projects=${picked.join(', ').slice(0, 300)}, testers=${sql.json(testers)}, updated_at=now()
    where id=${p.id}`;
  if (submit === true) return submitProject(user, p.id);
  back(path, 'Saved.', 'ok');
}

async function submitProject(user, id) {
  const path = `/projects/${id}`;
  const sql = await db();
  const [p] = await sql`select * from projects where id=${id}`;
  const missing = [];
  if (!p.name) missing.push('a name');
  if (!p.description) missing.push('a description');
  if (!p.repo_url) missing.push('a GitHub link');
  if (!p.hackatime_projects) missing.push('your Hackatime project');
  const good = p.testers.filter((t) => t.name && t.feedback.length >= 10).length;
  if (good < TESTERS) missing.push(`feedback from ${TESTERS} testers (you have ${good})`);
  if (missing.length) back(path, `Before you submit, add ${missing.join(', ')}.`);
  if (!user.ysws_eligible && !fakeHackatime()) back(path, 'Your Hack Club account is not verified for YSWS yet. Verify your identity at auth.hackclub.com, then log out and back in.');
  let secs;
  try { secs = await refreshHours(user, p); } catch (e) { back(path, e.message); }
  if (secs < MIN_HOURS * 3600) back(path, `Hackatime shows ${(secs / 3600).toFixed(1)} hours. You need at least ${MIN_HOURS}.`);
  await sql`update projects set status='submitted', submitted_at=now(), updated_at=now() where id=${id}`;
  revalidatePath('/dashboard');
  back(path, 'Submitted! A reviewer will look at it soon.', 'ok');
}

export async function refreshProjectHours(fd) {
  const user = await requireUser();
  const p = await ownProject(user, fd.get('id'));
  if (p.hackatime_checked_at && Date.now() - new Date(p.hackatime_checked_at) < 30000) back(`/projects/${p.id}`, 'Hours were just updated. Wait a moment before trying again.');
  try { await refreshHours(user, p); } catch (e) { back(`/projects/${p.id}`, e.message); }
  back(`/projects/${p.id}`, 'Hours updated.', 'ok');
}

export async function unsubmitProject(fd) {
  const user = await requireUser();
  const p = await ownProject(user, fd.get('id'));
  if (p.status === 'submitted') await q`update projects set status='draft', updated_at=now() where id=${p.id}`;
  redirect(`/projects/${p.id}`);
}

export async function deleteProject(fd) {
  const user = await requireUser();
  const p = await ownProject(user, fd.get('id'));
  if (['draft', 'changes'].includes(p.status)) await q`delete from projects where id=${p.id}`;
  redirect('/dashboard');
}

/* ---------- shop ---------- */

export async function buyItem(fd) {
  const user = await requireUser();
  const sql = await db();
  const itemId = toId(fd.get('item'));
  const address = s(fd.get('address'), 600);
  const notes = s(fd.get('notes'), 600);
  let err = null;
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(${user.id})`;
    const [item] = await tx`select * from items where id=${itemId} and active`;
    if (!item) { err = 'That item is not available.'; return; }
    const [st] = await tx`select count(*)::int as approved, coalesce(max(downloads),0)::int as downloads from projects where user_id=${user.id} and status='approved'`;
    const [own] = await tx`select count(*)::int as n from orders where user_id=${user.id} and item_id=${item.id} and status<>'rejected'`;
    const [e] = await tx`select coalesce(sum(approved_hours),0)::float as h from projects where user_id=${user.id} and status='approved'`;
    const [sp] = await tx`select coalesce(sum(price),0)::int as n from orders where user_id=${user.id} and status<>'rejected'`;
    const balance = Math.round(e.h * 10) - sp.n;
    if (item.requires_approved && st.approved < 1) err = 'You need an approved project first.';
    else if (st.downloads < item.min_downloads) err = `One of your approved apps needs ${item.min_downloads}+ downloads.`;
    else if (item.per_user_limit != null && own.n >= item.per_user_limit) err = 'You already got this one.';
    else if (balance < item.price) err = `You need ${item.price - balance} more coins.`;
    else if (item.needs_address && address.length < 10) err = 'Add your shipping address.';
    if (err) return;
    await tx`insert into orders (user_id, item_id, price, address, notes) values (${user.id}, ${item.id}, ${item.price}, ${address}, ${notes})`;
  });
  if (err) back(`/shop/${itemId}`, err);
  revalidatePath('/shop');
  back('/shop', 'Order placed! We will update you here when it ships.', 'ok');
}

/* ---------- admin ---------- */

export async function reviewProject(fd) {
  const admin = await requireAdmin();
  const sql = await db();
  const id = toId(fd.get('id'));
  const [target] = await sql`select user_id from projects where id=${id}`;
  if (!target) back('/admin', 'That project does not exist.');
  if (target.user_id === admin.id) back(`/admin/projects/${id}`, 'You cannot review your own project. Ask another reviewer.');
  const status = ['approved', 'changes', 'rejected', 'submitted'].includes(fd.get('status')) ? fd.get('status') : 'submitted';
  const hours = Math.max(0, Math.min(500, Math.round(parseFloat(fd.get('approved_hours') || '0') * 10) / 10));
  const downloads = Math.min(100000000, Math.max(0, parseInt(fd.get('downloads') || '0', 10) || 0));
  await sql`update projects set status=${status}, approved_hours=${status === 'approved' ? hours : null},
    downloads=${downloads}, review_notes=${s(fd.get('review_notes'), 3000)},
    reviewed_at=now(), reviewed_by=${admin.id}, updated_at=now() where id=${id}`;
  back(`/admin/projects/${id}`, 'Review saved.', 'ok');
}

export async function adminRefreshHours(fd) {
  await requireAdmin();
  const sql = await db();
  const [p] = await sql`select * from projects where id=${toId(fd.get('id'))}`;
  if (!p) back('/admin', 'That project does not exist.');
  const [maker] = await sql`select * from users where id=${p.user_id}`;
  try { await refreshHours(maker, p); } catch (e) { back(`/admin/projects/${p.id}`, e.message); }
  back(`/admin/projects/${p.id}`, 'Hours updated.', 'ok');
}

export async function updateOrder(fd) {
  await requireAdmin();
  const status = ['pending', 'fulfilled', 'rejected'].includes(fd.get('status')) ? fd.get('status') : 'pending';
  await q`update orders set status=${status}, admin_notes=${s(fd.get('admin_notes'), 1000)}, updated_at=now() where id=${toId(fd.get('id'))}`;
  back('/admin/orders', 'Order updated.', 'ok');
}

export async function saveItem(fd) {
  await requireAdmin();
  const sql = await db();
  const num = (k, d = 0) => { const v = parseInt(fd.get(k), 10); return Number.isFinite(v) && v >= 0 ? Math.min(v, 100000000) : d; };
  const row = {
    name: s(fd.get('name'), 120) || 'Untitled item',
    description: s(fd.get('description'), 1000),
    price: num('price'),
    requires_approved: fd.get('requires_approved') === 'on',
    min_downloads: num('min_downloads'),
    per_user_limit: fd.get('per_user_limit') === '' ? null : num('per_user_limit', null),
    needs_address: fd.get('needs_address') === 'on',
    active: fd.get('active') === 'on',
    sort: num('sort'),
    image_url: (() => { const v = s(fd.get('image_url'), 500); return /^\/[\w\-./]+$/.test(v) && !v.includes('..') ? v : url(v); })(),
  };
  const id = toId(fd.get('id'));
  if (id) await sql`update items set ${sql(row)} where id=${id}`;
  else await sql`insert into items ${sql(row)}`;
  back('/admin/items', 'Item saved.', 'ok');
}

export async function finishOnboarding() {
  const user = await requireUser();
  await q`update users set onboarded_at=now() where id=${user.id} and onboarded_at is null`;
}

export async function disconnectHackatime() {
  const user = await requireUser();
  await q`update users set hackatime_token=null, hackatime_user_id=null where id=${user.id}`;
  redirect('/dashboard');
}

export async function setAdmin(fd) {
  const me = await requireAdmin();
  const id = toId(fd.get('id'));
  if (id === me.id && fd.get('on') !== '1') back('/admin/users', 'You cannot remove yourself as admin.');
  await q`update users set is_admin=${fd.get('on') === '1'} where id=${id}`;
  back('/admin/users', 'Saved.', 'ok');
}

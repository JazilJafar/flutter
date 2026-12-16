import postgres from 'postgres';

// One connection pool per server instance.
const g = globalThis;

function client() {
  const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!url) throw new Error('Database not configured: set POSTGRES_URL (Vercel adds it when you connect a Postgres database).');
  const local = /localhost|127\.0\.0\.1/.test(url);
  return postgres(url, { ssl: local ? false : 'require', max: 5, idle_timeout: 20, prepare: false, onnotice: () => {} });
}

const SCHEMA = `
create table if not exists users (
  id serial primary key,
  hca_id text unique not null,
  name text,
  email text,
  slack_id text,
  verification_status text,
  ysws_eligible boolean default false,
  address jsonb,
  is_admin boolean default false,
  created_at timestamptz default now()
);
create table if not exists projects (
  id serial primary key,
  user_id int not null references users(id),
  name text not null default '',
  description text not null default '',
  framework text not null default 'flutter',
  repo_url text not null default '',
  demo_url text not null default '',
  play_url text not null default '',
  hackatime_projects text not null default '',
  testers jsonb not null default '[]',
  status text not null default 'draft',
  hackatime_seconds int,
  hackatime_checked_at timestamptz,
  approved_hours numeric(6,1),
  review_notes text not null default '',
  downloads int not null default 0,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by int references users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists items (
  id serial primary key,
  name text not null,
  description text not null default '',
  price int not null default 0,
  requires_approved boolean not null default false,
  min_downloads int not null default 0,
  per_user_limit int,
  needs_address boolean not null default true,
  active boolean not null default true,
  sort int not null default 0
);
alter table items add column if not exists image_url text not null default '';
alter table users add column if not exists hackatime_token text;
alter table users add column if not exists hackatime_user_id text;
alter table users add column if not exists onboarded_at timestamptz;
alter table users add column if not exists session_epoch int not null default 0;
create table if not exists orders (
  id serial primary key,
  user_id int not null references users(id),
  item_id int not null references items(id),
  price int not null,
  status text not null default 'pending',
  address text not null default '',
  notes text not null default '',
  admin_notes text not null default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
`;

// Starting shop items. Edit or add more on the admin page.
// [name, description, price, requires_approved, min_downloads, per_user_limit, needs_address, sort, image_url]
const SEED = [
  ['Google Play developer fee grant ($25)', 'A card grant for the one-time Google Play developer fee. Unlocks when your first project is approved.', 0, true, 0, 1, false, 1, '/shop/play-grant.webp'],
  ['Hack Club stickers', 'A pack of Hack Club stickers. Unlocks when one of your apps reaches 10+ downloads.', 0, true, 10, 1, true, 2, '/shop/stickers.webp'],
  ['Hack Club t-shirt', 'Unlocks when one of your apps reaches 50+ downloads.', 0, true, 50, 1, true, 3, '/shop/tshirt.webp'],
  ['Mystery prize', 'Something cool. Unlocks when one of your apps reaches 500+ downloads.', 0, true, 500, 1, true, 4, '/shop/mystery.webp'],
  ['Extra sticker pack', 'More Hack Club stickers for your laptop.', 40, false, 0, null, true, 5, '/shop/sticker-pack.webp'],
  ['Hack Club tote bag', 'A sturdy canvas tote with the Hack Club logo.', 120, false, 0, null, true, 6, '/shop/tote.webp'],
  ['Hack Club hoodie', 'A cozy white Hack Club hoodie.', 300, false, 0, null, true, 7, '/shop/hoodie.webp'],
];

// Pictures used by earlier versions, mapped to the real photos that replace them.
const OLD_IMAGES = {
  '/shop/play-grant.svg': '/shop/play-grant.webp', '/shop/stickers.svg': '/shop/stickers.webp', '/shop/tshirt.svg': '/shop/tshirt.webp',
  '/shop/mystery.svg': '/shop/mystery.webp', '/shop/sticker-pack.svg': '/shop/sticker-pack.webp', '/shop/default.svg': '',
};

async function init(sql) {
  await sql.unsafe(SCHEMA);
  // Add any starting item that doesn't exist yet (matched by name).
  for (const [name, description, price, requires_approved, min_downloads, per_user_limit, needs_address, sort, image_url] of SEED) {
    const [has] = await sql`select 1 from items where name=${name}`;
    if (!has) await sql`insert into items ${sql({ name, description, price, requires_approved, min_downloads, per_user_limit, needs_address, sort, image_url })}`;
  }
  for (const [from, to] of Object.entries(OLD_IMAGES)) await sql`update items set image_url=${to} where image_url=${from}`;
  // The old example domain grant had no real photo; hide it if it was never changed.
  await sql`update items set active=false, image_url='' where name='Domain grant ($10)' and image_url='/shop/domain.svg'`;
  return sql;
}

export function db() {
  if (!g.__hsSql) g.__hsSql = client();
  if (!g.__hsReady) g.__hsReady = init(g.__hsSql).catch((e) => { g.__hsReady = null; throw e; });
  return g.__hsReady;
}

export const COINS_PER_HOUR = 10;

export async function wallet(userId) {
  const sql = await db();
  const [e] = await sql`select coalesce(sum(approved_hours),0)::float as hours, count(*)::int as approved, coalesce(max(downloads),0)::int as downloads
                        from projects where user_id=${userId} and status='approved'`;
  const [s] = await sql`select coalesce(sum(price),0)::int as spent from orders where user_id=${userId} and status<>'rejected'`;
  const earned = Math.round(e.hours * COINS_PER_HOUR);
  return { hours: e.hours, approved: e.approved, downloads: e.downloads, earned, spent: s.spent, balance: earned - s.spent };
}

// Tagged-template shortcut: await q`select ...`. Avoids `(await db())`...`` which the minifier breaks.
export async function q(strings, ...values) { const sql = await db(); return sql(strings, ...values); }

// A small Supabase for the tests: the real tables and functions (supabase/migrations) in a Postgres inside the test, and
// the few addresses of Supabase that the game uses. `down`: no connection. `mails`: the codes that were sent.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'supabase', 'migrations');
const KEY = 'sb_publishable_test', URL_ = 'https://fake.supabase.co';

// until: only the migrations before this name, like a database that is behind.
async function supabase({ until: stop } = {}) {
  const { PGlite } = await import('@electric-sql/pglite'), db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
  for (const f of fs.readdirSync(DIR).sort()) if (!stop || f < stop) await db.exec(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const s = { db, down: false, mails: [], calls: [], access: new Map(), refresh: new Map(), n: 0, close: () => db.close() };
  const as = (who, sql, args) => db.transaction(async t => { await t.query(`select set_config('request.jwt.claim.sub', $1, true)`, [who || '']); await t.exec(`set local role ${who ? 'authenticated' : 'anon'}`); return (await t.query(sql, args)).rows; });
  s.session = user => { const a = 'access' + ++s.n, r = 'refresh' + s.n; s.access.set(a, user.id); s.refresh.set(r, user); return { access_token: a, refresh_token: r, expires_in: 3600, user }; };
  s.expire = () => s.access.clear();
  const say = (status, body) => ({ ok: status < 300, status, text: async () => body === undefined ? '' : JSON.stringify(body) });
  s.fetch = async (url, o = {}) => {
    if (s.down) throw new TypeError('Failed to fetch'); await new Promise(r => setImmediate(r));
    const u = new URL(url), body = o.body ? JSON.parse(o.body) : {}, token = (o.headers.Authorization || '').replace('Bearer ', ''); s.calls.push(u.pathname + u.search);
    if (u.origin !== URL_ || o.headers.apikey !== KEY) return say(401, { message: 'No API key' });
    const who = s.access.get(token); if (token && !who) return say(401, { message: 'JWT expired' });
    if (u.pathname === '/auth/v1/otp') { if (s.busy) return say(429, { msg: 'over_email_send_rate_limit' }); if (/bad/.test(body.email)) return say(400, { msg: 'email_address_invalid' }); s.mails.push({ email: body.email, code: String(100000 + s.mails.length) }); return say(200, {}); }
    if (u.pathname === '/auth/v1/verify') {
      const i = s.mails.findIndex(m => m.email === body.email && m.code === body.token); if (i < 0 || body.type !== 'email') return say(403, { msg: 'otp_expired' }); s.mails[i].code = 'used';
      return say(200, s.session((await db.query('insert into auth.users (email) values ($1) on conflict (email) do update set email = excluded.email returning *', [body.email])).rows[0]));
    }
    // Apple: the token in the tests is { email, nonce } as text; the same address is the same account, as with Supabase.
    if (u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'id_token') {
      const t = JSON.parse(body.id_token); if (s.noApple || body.provider !== 'apple' || !body.nonce || t.nonce !== body.nonce) return say(400, { msg: 'bad id_token' });
      return say(200, s.session({ ...(await db.query('insert into auth.users (email) values ($1) on conflict (email) do update set email = excluded.email returning *', [t.email])).rows[0], app_metadata: { providers: ['apple'] } }));
    }
    if (u.pathname === '/functions/v1/apple-revoke') { if (!who) return say(401, {}); if (s.appleDown) return say(502, { error: 'apple' }); if (body.code) return say(200, { token: 'key-' + body.code }); (s.revoked = s.revoked || []).push(body.token); return say(200, { revoked: true }); }
    if (u.pathname === '/auth/v1/token') { const user = s.refresh.get(body.refresh_token); if (!user) return say(400, { msg: 'refresh_token_not_found' }); s.refresh.delete(body.refresh_token); return say(200, s.session(user)); }
    if (u.pathname === '/auth/v1/logout') { return who ? say(204) : say(401, {}); }
    try {
      const fn = u.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/);
      if (fn) { const k = Object.keys(body), r = await as(who, `select public.${fn[1]}(${k.map((x, i) => `${x} => $${i + 1}`)}) r`, k.map(x => body[x])); return r[0].r == null || r[0].r === '' ? say(204) : say(200, r[0].r); }
      const table = u.pathname.match(/^\/rest\/v1\/(\w+)$/);
      if (table) { const w = [], args = []; for (const [k, v] of u.searchParams) if (/^eq\./.test(v)) { args.push(v.slice(3)); w.push(`${k} = $${args.length}`); }
        const ord = (u.searchParams.get('order') || '').replace('.', ' '); return say(200, await as(who, `select ${u.searchParams.get('select')} from public.${table[1]} ${w.length ? 'where ' + w.join(' and ') : ''} ${ord ? 'order by ' + ord : ''}`, args)); }
    } catch (e) { if (e.code === '42883') return say(404, { message: 'Could not find the function' }); return say(e.code === '28000' || e.code === '42501' ? 403 : 400, { code: e.code, message: e.message }); }
    return say(404, { message: 'not found' });
  };
  // Lets a game of the tests (tests/game.js) use this Supabase.
  s.opts = { online: { test: { url: URL_, key: KEY } }, fetch: (...a) => s.fetch(...a) };
  return s;
}
// Waits until something is true: the game talks to the database in its own time.
async function until(f, what = 'it to happen') { for (let i = 0; i < 1500; i++) { const r = f(); if (r) return r; await new Promise(r => setTimeout(r, 2)); } throw new Error('Waited too long for ' + what); }
module.exports = { supabase, until };

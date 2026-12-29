// Backups of the online database and putting one back (tools/database.mjs), with real saves in a real Postgres.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path'), { pathToFileURL } = require('url');
const { game } = require('./game'); const { supabase } = require('./fake-supabase');
const WORD = 'een-heel-lang-wachtwoord-voor-de-test'; let D; test.before(async () => { D = await import(pathToFileURL(path.join(__dirname, '..', 'tools', 'database.mjs'))); });
const plain = o => JSON.parse(JSON.stringify(o));
const world = name => { const g = game().start({ name }).at('chapter_end', x => { x.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); return plain(g.S); };
const STORE = { ysmund_prefs: '{"tips":false,"numbers":false}' };
async function phone(s, email, saves) { const g = game(saves || {}, { ...s.opts, store: STORE }), A = g.w.ONLINE_API; await A.sendCode(email); await A.enter(email, s.mails.at(-1).code, true); await g.w.SYNC.sync(true); return g; }
const gold = (g, n) => { if (!g.S) { g.q('[data-load="0"]').click(); g.settle(); } g.S.gold = n; g.q('#hMenu').click(); g.q('#menuquit').click(); }, slot = (g, i = 0) => JSON.parse(g.w.localStorage.getItem('ysmund_slot_' + i));
// Supabase's own second table for accounts.
async function base() { const s = await supabase(); await s.db.exec('create table auth.identities (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users (id) on delete cascade, provider text, made text generated always as (lower(provider)) stored)'); return s; }
const all = async (s, t) => (await s.db.query(`select to_jsonb(x)::text j from ${t} x order by 1`)).rows.map(r => r.j);
const rows = async (s, q) => (await s.db.query(q)).rows;

test('a whole database goes in a file and comes back the same in an empty one', async () => {
  const s = await base(); await phone(s, 'een@example.com', { 0: world('Één “Held”'), 1: world('Twee') }); const g = await phone(s, 'twee@example.com', { 0: world('Drie') });
  g.q('[data-load="0"]').click(); g.settle(); gold(g, 123456); await g.w.SYNC.push(); await g.w.ONLINE_API.open('tally', { p_id: game().w.SAVEFILE.newId(), p_numbers: { cls: 'mage' } }).catch(() => {});
  await s.db.exec(`insert into auth.identities (user_id, provider) select id, 'EMAIL' from auth.users; insert into private.admins select id from auth.users limit 1; insert into private.guests (id, numbers) values (gen_random_uuid(), '{"big": 12345678901234567890, "small": 0.10}')`);
  const text = await D.backup(s.db), file = D.pack(text, WORD); assert.ok(!file.includes('example.com')); const saved = D.open(D.unpack(file, WORD));
  const t = await base(), report = await D.restore(t.db, saved); for (const { name } of D.TABLES) assert.deepEqual(await all(t, name), await all(s, name), name);
  assert.ok(report.every(r => r.after === r.backup)); await D.check(saved);
  // A second time changes nothing, and new saves still get a number of their own.
  await D.restore(t.db, saved, { replace: true }); for (const { name } of D.TABLES) assert.deepEqual(await all(t, name), await all(s, name), name + ' again');
  const again = await phone(t, 'twee@example.com'); assert.equal(slot(again).gold, 123456); again.q('[data-load="0"]').click(); again.settle(); gold(again, 5); await again.w.SYNC.push(); assert.equal((await rows(t, `select save->>'gold' g from public.heroes where name = 'Drie'`))[0].g, '5');
  await s.close(); await t.close();
});

test('a wrong password, a damaged file or half a file is refused, and then nothing changes', async () => {
  const s = await base(); await phone(s, 'a@example.com', { 0: world('Mirre') }); const text = await D.backup(s.db), file = D.pack(text, WORD);
  assert.throws(() => D.unpack(file, WORD + 'x'), /does not open/); const bad = Buffer.from(file); bad[bad.length - 3] ^= 1; assert.throws(() => D.unpack(bad, WORD), /does not open/);
  assert.throws(() => D.pack(text, 'kort'), /shorter than 20/); assert.throws(() => D.unpack(Buffer.from('zomaar een bestand'), WORD), /not a backup/); assert.throws(() => D.open(text.subarray(0, text.length - 400)), /halfway|JSON/);
  const saved = D.open(text), before = await all(s, 'public.heroes'); saved.tables.find(t => t.name === 'public.hero_backups').rows.push('{"id": 1, "reason": 5}');
  saved.tables.find(t => t.name === 'public.heroes').rows[0] = saved.tables.find(t => t.name === 'public.heroes').rows[0].replace('Mirre', 'Anders'); saved.tables.find(t => t.name === 'private.days').rows.push('{"day": "geen dag"}');
  await assert.rejects(D.restore(s.db, saved, { replace: true })); assert.deepEqual(await all(s, 'public.heroes'), before, 'all or nothing'); await s.close();
});

test('fill brings back only what is missing; replace also turns heroes back; what is newer stays', async () => {
  const s = await base(); const a = await phone(s, 'a@example.com', { 0: world('Mirre'), 1: world('Bram') }); const saved = D.open(await D.backup(s.db));
  a.q('[data-load="0"]').click(); a.settle(); gold(a, 900); await a.w.SYNC.push(); await phone(s, 'nieuw@example.com', { 0: world('Later') });
  await s.db.exec(`delete from public.heroes where name = 'Bram'`); const see = async () => (await rows(s, `select name, save->>'gold' g from public.heroes order by name`)).map(r => r.name + ' ' + (r.name === 'Mirre' ? r.g : ''));
  await D.restore(s.db, saved); assert.deepEqual(await see(), ['Bram ', 'Later ', 'Mirre 900']);
  await D.restore(s.db, saved, { replace: true }); const now = await see(); assert.equal(now.length, 3); assert.notEqual(now[2], 'Mirre 900'); await s.close();
});

test('who deleted the account does not come back with a backup', async () => {
  const s = await base(); const a = await phone(s, 'weg@example.com', { 0: world('Weg') }); await phone(s, 'blijft@example.com', { 0: world('Blijft') }); const saved = D.open(await D.backup(s.db));
  await a.w.ONLINE_API.remove(); assert.equal((await rows(s, 'select * from private.removed')).length, 1); await s.db.exec(`delete from public.heroes`);
  await D.restore(s.db, saved, { replace: true }); assert.deepEqual((await rows(s, 'select email from auth.users')).map(r => r.email), ['blijft@example.com']); assert.deepEqual((await rows(s, 'select name from public.heroes')).map(r => r.name), ['Blijft']);
  await s.db.exec(`update private.removed set at = now() - interval '50 days'; delete from public.profiles`); assert.equal((await rows(s, 'select * from private.removed')).length, 1, 'forgotten after a while too'); await s.close();
});

test('after a backup came back, the newer story on a phone wins without a question, and the old one is kept', async () => {
  const s = await base(); const a = await phone(s, 'a@example.com', { 0: world('Mirre') }), saved = D.open(await D.backup(s.db)); a.q('[data-load="0"]').click(); a.settle();
  for (const n of [100, 200, 300]) { gold(a, n); await a.w.SYNC.push(); } await D.restore(s.db, saved, { replace: true });
  await a.w.SYNC.sync(true); assert.equal(slot(a).gold, 300); assert.equal((await rows(s, `select save->>'gold' g from public.heroes`))[0].g, '300'); assert.equal(a.w.SYNC.state.asks.length, 0);
  // The same while the phone played on, and pushes before it looks.
  gold(a, 350); await a.w.SYNC.push(); gold(a, 360); await a.w.SYNC.push(); await D.restore(s.db, saved, { replace: true }); gold(a, 400); await a.w.SYNC.push(); assert.equal((await rows(s, `select save->>'gold' g from public.heroes`))[0].g, '400'); assert.equal(a.w.SYNC.state.asks.length, 0);
  assert.ok((await rows(s, `select * from public.hero_backups where reason = 'choice'`)).length >= 2); assert.deepEqual(a.errors, []); await s.close();
});

test('a table that the backup does not know is noticed, and so is a database that is behind', async () => {
  const s = await base(); assert.deepEqual(await D.unknown(s.db), []); await phone(s, 'a@example.com', { 0: world('Mirre') }); const saved = D.open(await D.backup(s.db));
  await s.db.exec('create table private.extra (id int)'); await assert.rejects(D.backup(s.db), /private\.extra/); await s.db.exec('drop table private.extra; alter table public.heroes drop column resting cascade');
  await assert.rejects(D.restore(s.db, saved), /has no resting.*db push/); await s.close();
});

test('the address as Supabase shows it is enough; the password stays apart', () => {
  const a = D.address(' postgresql://postgres.abc:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:5432/postgres ', 'p@ss:w/rd#');
  assert.deepEqual([a.user, a.host, a.port, a.database, a.password], ['postgres.abc', 'aws-0-eu-central-1.pooler.supabase.com', 5432, 'postgres', 'p@ss:w/rd#']); assert.match(a.ssl.ca, /BEGIN CERTIFICATE/); assert.notEqual(a.ssl.rejectUnauthorized, false);
  assert.throws(() => D.address('https://abc.supabase.co', 'x'), /not an address/); assert.throws(() => D.address('postgresql://u:x@h:5432/postgres', ''), /PASSWORD is missing/);
});

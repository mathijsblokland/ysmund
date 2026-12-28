// The online copy of the heroes (supabase/migrations), in a real Postgres that runs inside this test. Supabase itself is
// not needed: only its roles, the table of users and auth.uid() are made here, as open as Supabase used to make them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'supabase', 'migrations');
const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', C = '00000000-0000-4000-8000-00000000000c';
const id = n => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const saves = v => { const d = path.join(__dirname, 'saves', v); return fs.readdirSync(d).map(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))); };
const hero = (n, more) => ({ ...saves('0.1.2').find(s => s.world), uid: id(n), version: '0.1.3', ...more });
let db;
// Runs as a player (or as someone who is not signed in), the way the game does.
async function as(who, sql, args = []) {
  return db.transaction(async t => {
    await t.query(`select set_config('request.jwt.claim.sub', $1, true)`, [who || '']); await t.exec(`set local role ${who ? 'authenticated' : 'anon'}`);
    return (await t.query(sql, args)).rows;
  });
}
const save = async (who, h, rev, chosen = false) => (await as(who, 'select public.save_hero($1, $2, $3, $4) r', [h.uid, rev, h, chosen]))[0].r;
const no = (p, what) => assert.rejects(p, e => (what instanceof RegExp ? what : new RegExp(what)).test(e.message) || assert.fail(e.message));

test.before(async () => {
  const { PGlite } = await import('@electric-sql/pglite'); db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;
    insert into auth.users values ('${A}', 'a@x'), ('${B}', 'b@x'), ('${C}', 'c@x');`);
  for (const f of fs.readdirSync(DIR).sort()) await db.exec(fs.readFileSync(path.join(DIR, f), 'utf8'));
  for (const u of [A, B]) await as(u, `select public.start_account(true, '2026-12')`);
});
test.after(() => db.close());

test('an account needs 16+ and the privacy statement; without one nothing is saved', async () => {
  await no(save(C, hero(1), 0), 'no_account'); await no(as(C, `select public.start_account(false, '2026-12')`), 'too_young'); await no(as(C, `select public.start_account(null, '2026-12')`), 'too_young');
  await no(as(C, `select public.start_account(true, '')`), 'no_privacy_version'); assert.equal((await db.query('select * from public.profiles')).rows.length, 2);
});

test('heroes of every version so far go in and come out the same', async () => {
  let n = 100; for (const v of fs.readdirSync(path.join(__dirname, 'saves'))) for (const old of saves(v)) {
    const h = { ...old, uid: id(n++), version: v }; assert.deepEqual(await save(A, h, 0), { status: 'saved', rev: 1 }, `${v} ${h.name}`);
    const [r] = await as(A, 'select * from public.heroes where id = $1', [h.uid]); delete h.slot; delete h.sessionStart; assert.deepEqual(r.save, JSON.parse(JSON.stringify(h)));
    assert.deepEqual([r.name, r.level, r.day], [h.name, h.level, (h.time || {}).day || h.day || 1]); await as(A, 'select public.delete_hero($1, 1)', [h.uid]);
  }
});

test('nobody sees or changes the heroes of someone else, and tables cannot be written to', async () => {
  await save(A, hero(2), 0);
  assert.equal((await as(B, 'select * from public.heroes where id = $1', [id(2)])).length, 0); assert.deepEqual((await as(B, 'select user_id from public.profiles')), [{ user_id: B }]);
  // The same hero with someone else (a shared file) is their own copy.
  assert.equal((await save(B, hero(2, { name: 'Van B' }), 0)).rev, 1); await as(B, 'select public.delete_hero($1, 1)', [id(2)]);
  assert.equal((await as(A, 'select name from public.heroes where id = $1', [id(2)]))[0].name, hero(2).name);
  for (const t of ['profiles', 'heroes', 'hero_backups']) {
    await no(as(null, `select * from public.${t}`), 'permission denied');
    for (const q of [`delete from public.${t}`, `update public.${t} set user_id = '${B}'`, `insert into public.${t} (user_id) values ('${B}')`, `truncate public.${t}`]) await no(as(B, q), 'permission denied');
  }
  for (const f of [`public.save_hero('${id(2)}', 0, '{}')`, `public.keep_other('${id(2)}', '{}')`, `public.delete_hero('${id(2)}', 1)`, `public.start_account(true, 'x')`, 'public.delete_account()']) await no(as(null, `select ${f}`), 'permission denied');
  await no(as(A, 'select private.player()'), 'permission denied'); await no(as(A, 'select * from auth.users'), 'permission denied');
});

test('two phones: the second one gets a choice, and the save that was not chosen is kept', async () => {
  assert.equal((await save(A, hero(3, { gold: 1 }), 0)).rev, 1); assert.equal((await save(A, hero(3, { gold: 2 }), 1)).rev, 2);
  const c = await save(A, hero(3, { gold: 99 }), 1); assert.equal(c.status, 'conflict'); assert.equal(c.rev, 2); assert.equal(c.hero.gold, 2); assert.equal(c.deleted, false);
  assert.equal((await save(A, hero(3), 0)).status, 'conflict', 'a phone that did not know of the copy');
  assert.equal((await save(A, hero(3), null)).status, 'conflict');
  assert.equal((await save(A, hero(3, { gold: 99 }), 2, true)).rev, 3);
  await as(A, 'select public.keep_other($1, $2)', [id(3), hero(3, { gold: 7 })]);
  const kept = await as(A, `select save->>'gold' g from public.hero_backups where hero_id = $1 and reason = 'choice' order by id`, [id(3)]); assert.deepEqual(kept.map(r => r.g), ['2', '7']);
  assert.equal((await as(A, `select save->>'gold' g from public.heroes where id = $1`, [id(3)]))[0].g, '99'); assert.equal((await as(B, 'select * from public.hero_backups')).length, 0);
});

test('one backup a day, five at most', async () => {
  await save(A, hero(4, { gold: 0 }), 0); let rev = 1;
  const count = async () => (await as(A, `select save->>'gold' g from public.hero_backups where hero_id = $1 and reason = 'daily' order by id`, [id(4)])).map(r => +r.g);
  for (let d = 1; d <= 7; d++) { for (let i = 0; i < 3; i++) rev = (await save(A, hero(4, { gold: d * 10 + i }), rev)).rev; assert.equal((await count()).length, Math.min(d, 5)); await db.query(`update public.hero_backups set created_at = created_at - interval '1 day'`); }
  assert.deepEqual(await count(), [22, 32, 42, 52, 62]);
});

test('an older version never saves over a newer one', async () => {
  await save(A, hero(5, { version: '0.10.0' }), 0); const r = await save(A, hero(5, { version: '0.9.9' }), 1); assert.deepEqual(r, { status: 'update', rev: 1, version: '0.10.0' });
  assert.equal((await save(A, hero(5, { version: '0.9.9' }), 1, true)).status, 'update', 'not even when chosen'); assert.equal((await save(A, hero(5, { version: '0.10.1' }), 1)).rev, 2);
  assert.equal((await save(A, hero(5, { version: '0.10.1', v: 2 }), 2)).status, 'update');
});

test('a deleted hero stays away until the player wants it back, and leaves nothing behind', async () => {
  await save(A, hero(6), 0); await save(A, hero(6), 1);
  const del = async rev => (await as(A, 'select public.delete_hero($1, $2) r', [id(6), rev]))[0].r;
  assert.equal((await del(1)).status, 'conflict', 'another phone played on'); assert.deepEqual(await del(2), { status: 'deleted', rev: 3 }); assert.deepEqual(await del(2), { status: 'deleted', rev: 3 });
  const [r] = await as(A, 'select * from public.heroes where id = $1', [id(6)]); assert.equal(r.save, null); assert.equal(r.name, ''); assert.equal((await as(A, 'select * from public.hero_backups where hero_id = $1', [id(6)])).length, 0);
  for (const rev of [2, 3]) { const c = await save(A, hero(6), rev); assert.equal(c.status, 'conflict'); assert.equal(c.deleted, true); }
  assert.equal((await save(A, hero(6), 3, true)).rev, 4); assert.equal((await as(A, 'select deleted_at from public.heroes where id = $1', [id(6)]))[0].deleted_at, null);
});

test('what is not a hero, too big or too many is refused', async () => {
  for (const bad of [{ uid: id(8) }, { name: '' }, { name: 'x'.repeat(41) }, { name: 5 }, { race: null }, { level: 'x' }, { level: -1 }, { v: null }, { version: '1' }, { version: null }]) await no(as(A, 'select public.save_hero($1, 0, $2)', [id(7), hero(7, bad)]), 'bad_save');
  for (const s of ['[]', '"x"', 'null', '{}']) await no(as(A, 'select public.save_hero($1, 0, $2::text::jsonb)', [id(7), s]), 'bad_save'); await no(as(A, 'select public.save_hero($1, 0, null)', [id(7)]), 'bad_save');
  await no(save(A, hero(7, { arrival: 'x'.repeat(200001) }), 0), 'too_big');
  assert.equal((await save(B, hero(7, { day: 'x', time: { day: 'y' }, chapter: '9'.repeat(30) }), 0)).rev, 1);
  for (let i = 0; i < 39; i++) await save(B, hero(500 + i), 0); await no(save(B, hero(600), 0), 'too_many_heroes');
});

test('deleting an account leaves nothing, and touches nobody else', async () => {
  const count = async u => (await Promise.all(['public.profiles where user_id', 'public.heroes where user_id', 'public.hero_backups where user_id', 'auth.users where id'].map(t => db.query(`select count(*)::int n from ${t} = '${u}'`)))).map(r => r.rows[0].n);
  const b = await count(B), a = await count(A); assert.ok(a.every(n => n > 0)); await as(A, 'select public.delete_account()'); assert.deepEqual(await count(A), [0, 0, 0, 0]); assert.deepEqual(await count(B), b);
  await no(save(A, hero(9), 0), 'no_account'); await as(C, 'select public.delete_account()'); assert.deepEqual(await count(C), [0, 0, 0, 0]);
});

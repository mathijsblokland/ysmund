// The online copy of the heroes (js/sync.js), with two or more phones and a real database (tests/fake-supabase.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const { supabase, until } = require('./fake-supabase');
const plain = o => JSON.parse(JSON.stringify(o));
let s, n = 0; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
const store = (g, i) => JSON.parse(g.w.localStorage.getItem('ysmund_slot_' + i)), over = g => g.q('#overlay').classList.contains('on') ? g.q('#overlay').textContent : '';
const names = g => [0, 1, 2].map(i => (store(g, i) || {}).name || null);
const online = async uid => (await s.db.query('select * from public.heroes where id = $1', [uid])).rows[0];
const world = name => { const g = game().start({ name }).at('chapter_end', x => { x.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); return plain(g.S); };
async function phone(email, saves) {
  const g = game(saves || {}, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }), A = g.w.ONLINE_API; g.sync = () => g.w.SYNC.sync(true); g.push = () => g.w.SYNC.push(); g.state = g.w.SYNC.state;
  if (email) { await A.sendCode(email); await A.enter(email, s.mails.at(-1).code, true); await g.sync(); } return g;
}
// Plays a little: something changes and the game saves.
const play = (g, gold) => { g.S.gold = gold; g.q('#hMenu').click(); g.q('#menuquit').click(); };
const open = (g, i = 0) => { g.q(`[data-load="${i}"]`).click(); g.settle(); };
const mail = () => `speler${++n}@example.com`;

test('a hero goes online by itself and arrives on a second phone, ready to play', async () => {
  const m = mail(), a = await phone(m, { 0: world('Mirre') }), uid = store(a, 0).uid; assert.equal((await online(uid)).rev, 1);
  const b = await phone(m); assert.deepEqual(names(b), ['Mirre', null, null]); assert.match(b.q('#app').textContent, /Mirre/, 'on the first screen at once'); open(b); assert.equal(b.S.world, true); assert.deepEqual(b.errors, []);
  play(b, 777); await b.push(); assert.equal((await online(uid)).rev, 2); await a.sync(); assert.equal(store(a, 0).gold, 777); assert.equal(over(a), '');
  const calls = s.calls.length; await a.push(); assert.equal(s.calls.length, calls, 'nothing new, nothing sent'); assert.deepEqual(a.errors, []);
});

test('heroes from before they had a number, new heroes and heroes whose story ended all come along', async () => {
  const m = mail(), old = world('Oud'); delete old.uid; const dead = { ...world('Dood'), passed: { title: 'The End', chapter: 1, day: 3 } };
  const a = await phone(m, { 0: old, 1: dead }); a.start({ name: 'Nieuw' }); play(a, 5); await a.push(); const b = await phone(m);
  assert.deepEqual(names(b).filter(Boolean).sort(), ['Nieuw', 'Oud']); assert.equal(store(b, 100).name, 'Dood'); assert.match(b.q('#app').textContent, /Dood/); assert.equal((await s.db.query('select count(distinct h.id)::int n from public.heroes h join auth.users u on u.id = h.user_id where email = $1', [m])).rows[0].n, 3);
});

test('without a connection you play on; it catches up later', async () => {
  const m = mail(), a = await phone(m, { 0: world('Zee') }), uid = store(a, 0).uid; s.down = true; open(a); play(a, 11); await a.push(); assert.equal(a.state.problem, 'offline'); play((open(a), a), 12); await a.push();
  assert.equal(store(a, 0).gold, 12); assert.equal(over(a), ''); s.down = false; await a.sync(); assert.equal((await online(uid)).save.gold, 12); assert.equal(a.state.problem, '');
});

test('leaving the game saves online at once, and coming back brings the newest story into play', async () => {
  const m = mail(), a = await phone(m, { 0: world('Weg') }), uid = store(a, 0).uid, b = await phone(m); open(a); a.S.gold = 31; a.q('#hMenu').click(); a.q('#menuquit').click(); open(a);
  Object.defineProperty(a.d, 'hidden', { value: true, configurable: true }); a.d.dispatchEvent(new a.w.Event('visibilitychange')); await a.push(); assert.equal((await online(uid)).save.gold, 31);
  await b.sync(); open(b); play(b, 32); await b.push(); await a.sync(); assert.equal(a.S.gold, 32, 'the hero on screen'); assert.match(over(a), /The story went on/); a.q('#nok').click(); assert.ok(a.q('.choice, .evopt')); assert.deepEqual(a.errors, []);
});

test('two phones played on: you choose, and the other one stays under earlier saves', async () => {
  for (const pick of ['#synphone', '#synonline']) {
    const m = mail(), a = await phone(m, { 0: world('Twee') }), uid = store(a, 0).uid, b = await phone(m); open(a); play(a, 100); await a.push(); s.down = true; open(b); play(b, 200); await b.push(); s.down = false;
    await b.sync(); assert.match(over(b), /Two stories of Twee/); assert.equal([...b.q('#overlay').querySelectorAll('button')].at(-1).id, 'synlater'); assert.equal(store(b, 0).gold, 200); assert.equal((await online(uid)).save.gold, 100, 'nothing changes before you choose');
    b.q('#synlater').click(); await b.sync(); assert.equal(over(b), '', 'later is later'); b.q('#titleacc').click(); b.q('#synask').click(); assert.match(over(b), /Two stories/);
    b.q(pick).click(); await b.push(); const want = pick === '#synphone' ? 200 : 100; assert.equal(store(b, 0).gold, want); assert.equal((await online(uid)).save.gold, want); assert.equal(b.state.asks.length, 0);
    const kept = (await s.db.query(`select save->>'gold' g from public.hero_backups where hero_id = $1 and reason = 'choice'`, [uid])).rows.map(r => +r.g); assert.deepEqual(kept, [300 - want]); await a.sync(); assert.equal(store(a, 0).gold, want); assert.equal(over(a), ''); assert.deepEqual(b.errors, []);
  }
});

test('the question also comes while you play, and choosing the online one puts you there', async () => {
  const m = mail(), a = await phone(m, { 0: world('Midden') }), b = await phone(m); open(a); play(a, 100); await a.push(); open(b); play(b, 200); open(b); await b.push(); assert.match(over(b), /Two stories/); b.q('#synonline').click(); await b.push(); assert.equal(b.S.gold, 100); assert.deepEqual(b.errors, []);
});

test('an answer that got lost is not a second story', async () => {
  const m = mail(), a = await phone(m, { 0: world('Echo') }), uid = store(a, 0).uid; open(a); play(a, 50); const real = s.fetch;
  s.fetch = async (u, o) => { const r = await real(u, o); if (/save_hero/.test(u)) throw new TypeError('gone'); return r; }; await a.push(); s.fetch = real; assert.equal((await online(uid)).rev, 2);
  open(a); play(a, 60); await a.sync(); assert.equal(over(a), ''); assert.equal((await online(uid)).save.gold, 60); open(a); play(a, 70); await a.push(); assert.equal((await online(uid)).save.gold, 70); assert.equal(a.state.asks.length, 0);
});

test('a deleted hero goes from the other phone too, unless you played on there', async () => {
  const m = mail(), a = await phone(m, { 0: world('Dag'), 1: world('Blijf') }), uid = store(a, 0).uid, b = await phone(m), c = await phone(m); const at = names(c).indexOf('Dag');
  s.down = true; open(c, at); play(c, 5); await c.push(); s.down = false;
  a.q('[data-del="0"]').click(); assert.match(over(a), /also goes from your account/); a.q('#dy').click(); await a.sync(); assert.equal((await online(uid)).save, null); assert.deepEqual(names(a).filter(Boolean), ['Blijf']);
  await b.sync(); assert.deepEqual(names(b).filter(Boolean), ['Blijf']); assert.equal(over(b), '');
  await c.sync(); assert.match(over(c), /Dag was deleted/); c.q('#synphone').click(); await c.push(); assert.equal((await online(uid)).save.gold, 5); await a.sync(); assert.ok(names(a).includes('Dag'));
  c.q('[data-del="' + at + '"]').click(); c.q('#dy').click(); await c.sync(); s.down = true; open(a, names(a).indexOf('Dag')); play(a, 6); await a.push(); s.down = false; await a.sync(); a.q('#synonline').click(); assert.match(over(a), /for good/); a.q('#dy, #sureyes').click(); await a.push(); assert.deepEqual(names(a).filter(Boolean), ['Blijf']);
});

test('deleting without a connection, while another phone played on: the hero comes back', async () => {
  const m = mail(), a = await phone(m, { 0: world('Terug') }), b = await phone(m); open(b); play(b, 9); await b.push(); s.down = true; a.q('[data-del="0"]').click(); a.q('#dy').click(); await a.push(); s.down = false; assert.deepEqual(names(a), [null, null, null]);
  await a.sync(); assert.match(over(a), /Terug is back/); assert.equal(store(a, 0).gold, 9);
});

test('no empty journal, or made by a newer game: it waits online and nothing on the phone changes', async () => {
  const m = mail(), four = await phone(m, { 0: world('Anna'), 1: world('Bram') }), g = await phone(m, { 0: world('Cees'), 1: world('Daan') }); assert.equal(names(g).filter(Boolean).length, 3); assert.equal(g.state.waiting.length, 1); g.q('#titleacc').click(); assert.match(g.q('#app').textContent, /Rests until a place is free/);
  await four.sync(); const uid = store(four, 0).uid; await s.db.query(`update public.heroes set rev = rev + 1, game_version = '9.0.0' where id = $1`, [uid]); const was = plain(store(four, 0)); await four.sync(); assert.deepEqual(plain(store(four, 0)), was); assert.equal(four.state.problem, 'update');
  open(four); play(four, 1); await four.push(); assert.equal((await online(uid)).game_version, '9.0.0', 'never saved over');
});

test('earlier saves: go back a day, and forward again', async () => {
  const m = mail(), a = await phone(m, { 0: world('Vroeger') }), uid = store(a, 0).uid; open(a); play(a, 1000); await a.push(); open(a); play(a, 3); assert.equal((await online(uid)).save.gold, 1000);
  const before = (await s.db.query('select count(*)::int n from public.hero_backups where hero_id = $1', [uid])).rows[0].n; assert.equal(before, 1);
  await s.db.query(`update public.hero_backups set save = jsonb_set(jsonb_set(save, '{gold}', '444'), '{version}', '"0.1.2"') where hero_id = $1`, [uid]);
  a.q('#titleacc').click(); a.q('#synearlier').click(); await until(() => a.q('[data-earlier]')); a.q('[data-earlier="0"]').click(); assert.match(over(a), /Go back to this save/); a.q('#sureyes').click(); await until(() => /Back to day/.test(over(a)));
  assert.equal(store(a, 0).gold, 444); assert.equal((await online(uid)).save.gold, 444); assert.equal((await s.db.query(`select save->>'gold' g from public.hero_backups where hero_id = $1 and reason = 'choice'`, [uid])).rows[0].g, '3', 'what you had is kept');
  a.q('#nok').click(); s.down = true; a.q('#synearlier').click(); await until(() => /No connection/.test(a.q('#app').textContent)); s.down = false; assert.deepEqual(a.errors, []);
});

test('from the menu: a newer story waits until you leave the page of your account', async () => {
  const m = mail(), a = await phone(m, { 0: world('Menu') }), b = await phone(m); open(a); a.q('#hMenu').click(); a.q('#menuacc').click(); await a.push(); await b.sync(); open(b); play(b, 55); await b.push(); a.q('#synnow').click(); await a.push(); await a.sync(); assert.ok(a.q('#synnow')); a.q('#accback').click(); assert.equal(a.S.gold, 55); assert.deepEqual(a.errors, []);
});

// Signs out the way a player does; answers with the text of a question that comes after it, or ''.
async function signOut(g, sure = true) {
  if (!g.q('#accout')) g.q('#titleacc').click(); g.q('#accout').click(); g.q('#sureyes').click(); await until(() => !g.w.ONLINE_API.user || /Not everything/.test(over(g)));
  const t = over(g); if (t) { g.q(sure ? '#sureyes' : '#sureno').click(); if (sure) await until(() => !g.w.ONLINE_API.user); } await new Promise(r => setTimeout(r, 20)); if (g.q('#accback')) g.q('#accback').click(); return t;
}
const signIn = async (g, m) => { const A = g.w.ONLINE_API; await A.sendCode(m); await A.enter(m, s.mails.at(-1).code, true); await g.sync(); };
const owner = async uid => (await s.db.query('select u.email from public.heroes h join auth.users u on u.id = h.user_id where h.id = $1 and h.save is not null', [uid])).rows.map(r => r.email);

test('signing out brings the heroes online and takes them off the phone; signing in brings them back', async () => {
  const m = mail(), dead = { ...world('Rust'), passed: { title: 'The End', chapter: 1, day: 3 } }, a = await phone(m, { 0: world('Uit'), 100: { ...dead, slot: 100 } }), uid = store(a, 0).uid; open(a); play(a, 8); assert.equal(await signOut(a), ''); assert.deepEqual(names(a), [null, null, null]); assert.equal(store(a, 100), null); assert.equal((await online(uid)).save.gold, 8);
  await signIn(a, m); assert.equal(store(a, 0).name, 'Uit'); assert.equal(store(a, 0).gold, 8); assert.equal(store(a, 100).name, 'Rust'); assert.equal(over(a), ''); assert.deepEqual(a.errors, []);
});

test('someone else on the same phone never gets the heroes of the one before; heroes without an account come along', async () => {
  const m = mail(), o = mail(), a = await phone(m, { 0: world('Vaneen') }), uid = store(a, 0).uid; await signOut(a); a.start({ name: 'Gast' }); a.q('#hMenu').click(); a.q('#menuquit').click(); const guest = store(a, 0).uid;
  await signIn(a, o); assert.deepEqual(names(a).filter(Boolean), ['Gast']); assert.deepEqual(await owner(uid), [m]); assert.deepEqual(await owner(guest), [o]);
  await signOut(a); await signIn(a, m); assert.deepEqual(names(a).filter(Boolean), ['Vaneen']); assert.deepEqual(await owner(guest), [o]); assert.deepEqual(a.errors, []);
});

test('what is not online yet does not disappear: you are asked, and it waits for its own player', async () => {
  const m = mail(), o = mail(), a = await phone(m, { 0: world('Veilig'), 1: world('Onderweg') }), i = names(a).indexOf('Onderweg'), uid = store(a, i).uid; s.down = true; open(a, i); play(a, 66); assert.match(await signOut(a, false), /New progress of Onderweg/); assert.ok(a.w.ONLINE_API.user, 'stay'); assert.equal(names(a).filter(Boolean).length, 2);
  assert.match(await signOut(a), /Onderweg/); s.down = false; assert.deepEqual(names(a).filter(Boolean), ['Onderweg'], 'the one that is safe online has left');
  await signIn(a, o); assert.deepEqual(names(a), [null, null, null]); assert.deepEqual(await owner(uid), [m]); assert.ok(!/Onderweg/.test(a.q('#app').textContent));
  await signOut(a); await signIn(a, m); assert.deepEqual(names(a).filter(Boolean).sort(), ['Onderweg', 'Veilig']); await a.sync(); assert.equal((await online(uid)).save.gold, 66); assert.equal(over(a), ''); assert.ok(!Object.keys(a.w.localStorage).some(k => /kept/.test(k))); assert.deepEqual(a.errors, []);
});

test('signed out by itself, then someone else signs in: the heroes stay with their own account', async () => {
  const m = mail(), o = mail(), a = await phone(m, { 0: world('Verlopen') }), uid = store(a, 0).uid; s.expire(); s.refresh.clear(); open(a); play(a, 12); await a.push(); assert.match(over(a), /You were signed out/); a.q('#nok').click(); assert.deepEqual(names(a).filter(Boolean), ['Verlopen'], 'you can play on');
  await signIn(a, o); assert.deepEqual(names(a), [null, null, null]); assert.deepEqual(await owner(uid), [m]); await signOut(a); await signIn(a, m); assert.equal(store(a, 0).gold, 12); assert.equal((await online(uid)).save.gold, 12);
});

test('signing out from the menu while you play brings you to the first screen', async () => {
  const m = mail(), a = await phone(m, { 0: world('Midden') }); open(a); a.q('#hMenu').click(); a.q('#menuacc').click(); assert.equal(await signOut(a), ''); assert.ok(a.q('[data-new]')); assert.equal(a.S, null); assert.deepEqual(names(a), [null, null, null]); assert.deepEqual(a.errors, []);
});

test('the sum of a hero does not depend on the order of things or the journal', () => {
  const { sum } = game().w.SYNC, h = world('Som'), r = Object.fromEntries(Object.entries(h).reverse()); assert.equal(sum(h), sum({ ...r, slot: 2, sessionStart: 5 })); assert.notEqual(sum(h), sum({ ...h, gold: h.gold + 1 }));
});

test('signed out by itself: the game says so once, because new progress no longer goes online', async () => {
  const m = mail(), a = await phone(m, { 0: world('Eruit') }); s.expire(); s.refresh.clear(); open(a); play(a, 44); await a.push(); assert.match(over(a), /You were signed out/); assert.equal(store(a, 0).gold, 44); a.q('#nok').click(); open(a); play(a, 45); await a.push(); assert.equal(over(a), '');
});

test('a hero deleted while the game is still looking online goes at once, not only the next time', async () => {
  const m = mail(), a = await phone(m, { 0: world('Meteen') }), uid = store(a, 0).uid; const busy = a.sync(); a.q('[data-del="0"]').click(); a.q('#dy').click(); await busy; await a.sync(); assert.equal((await online(uid)).save, null);
});

const takeOff = async (g, name) => { const i = names(g).indexOf(name); g.q(`[data-del="${i}"]`).click(); assert.deepEqual([...g.q('#overlay').querySelectorAll('button')].map(x => x.id), ['doff', 'dy', 'dn']); g.q('#doff').click(); await until(() => !g.q('#doff')); await g.sync(); };
const erase = async (g, name) => { g.q(`[data-del="${names(g).indexOf(name)}"]`).click(); g.q('#dy').click(); await g.sync(); await g.sync(); };
const here = g => names(g).filter(Boolean).sort(), quiet = g => { while (over(g)) g.q('#nok').click(); };
const waitingRow = (g, name) => { if (!g.q('#accout')) g.q('#titleacc').click(); return g.all('[id^="bring"]').find(x => x.textContent.includes(name)); };

test('take a hero off this phone: it stays online, keeps its place and comes back when you ask', async () => {
  const m = mail(), a = await phone(m, { 0: world('Anna'), 1: world('Bram'), 2: world('Cees') }), uid = store(a, 0).uid; assert.equal(a.q('[data-new]'), null, 'three is the most');
  await takeOff(a, 'Anna'); assert.ok((await online(uid)).save); assert.deepEqual(here(a), ['Bram', 'Cees']); assert.equal(a.q('[data-new]'), null, 'taking a hero off gives no extra place'); await a.sync(); assert.deepEqual(here(a), ['Bram', 'Cees'], 'does not come back by itself');
  const row = waitingRow(a, 'Anna'); assert.match(row.textContent, /Bring back/); row.click(); await until(() => names(a).includes('Anna')); await a.sync(); a.q('#accback').click(); assert.deepEqual(here(a), ['Anna', 'Bram', 'Cees']); assert.deepEqual(a.errors, []);
});

test('one hero without an account, three with one; who had more keeps them', async () => {
  const g = game({}, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }); g.start({ name: 'Enige' }); g.q('#hMenu').click(); g.q('#menuquit').click(); assert.equal(g.q('[data-new]'), null); assert.match(g.q('#moreplaces').textContent, /Three heroes/); g.q('#moreplaces').click(); assert.ok(g.q('#accmail')); assert.match(g.q('#app').textContent, /three heroes instead of one/);
  g.q('#accback').click(); g.sync = () => g.w.SYNC.sync(true); const m = mail(); await signIn(g, m); await g.sync(); assert.ok(g.q('[data-new]')); assert.equal(g.q('#moreplaces'), null); assert.match(g.q('#app').textContent, /2 empty/);
  const old = game({ 0: world('Eerste'), 1: world('Tweede') }, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }); assert.equal(old.all('[data-load]').length, 2); old.q('[data-load="1"]').click(); old.settle(); assert.equal(old.S.name, 'Tweede'); assert.ok(game().q('[data-new]'));
});

test('a fourth hero rests: nothing is lost, it cannot be played, and goes on when a place comes free', async () => {
  const m = mail(), a = await phone(m, { 0: world('Anna'), 1: world('Bram'), 2: world('Cees') }); await signOut(a); a.start({ name: 'Gast' }); a.q('#hMenu').click(); a.q('#menuquit').click(); const guest = store(a, 0).uid;
  await signIn(a, m); assert.match(over(a), /Gast is resting/); quiet(a); assert.deepEqual(here(a), ['Anna', 'Bram', 'Cees']); assert.ok((await online(guest)).save); assert.equal((await online(guest)).resting, true); waitingRow(a, 'Gast').click(); await until(() => /stays online for now/.test(over(a))); assert.match(over(a), /Rests until/); a.q('#nok').click(); a.q('#accback').click(); assert.deepEqual(here(a), ['Anna', 'Bram', 'Cees']);
  const b = await phone(m); assert.deepEqual(here(b), ['Anna', 'Bram', 'Cees'], 'on every phone the same'); await erase(a, 'Bram'); assert.deepEqual(here(a), ['Anna', 'Cees', 'Gast']); assert.equal((await online(guest)).resting, false); assert.deepEqual(a.errors, []);
});

test('two phones make a hero at the same time: the one too many rests, but not while you play it', async () => {
  const m = mail(), a = await phone(m, { 0: world('Anna'), 1: world('Bram') }), b = await phone(m); s.down = true; a.start({ name: 'Links' }); play(a, 5); b.start({ name: 'Rechts' }); play(b, 6); await a.push(); await b.push(); s.down = false; await a.sync(); open(b, names(b).indexOf('Rechts')); await b.sync(); assert.equal(b.S.name, 'Rechts'); play(b, 7); await b.sync(); quiet(b);
  assert.deepEqual(here(b), ['Anna', 'Bram', 'Links']); const r = (await s.db.query("select save->>'gold' g, resting from public.heroes where name = 'Rechts'")).rows[0]; assert.deepEqual([r.g, r.resting], ['7', true], 'what was played is kept');
});

test('a story that ended gives its place back; extra places give more; nobody can give them to themselves', async () => {
  const m = mail(), a = await phone(m, { 0: world('Anna'), 1: world('Bram'), 2: world('Cees'), 100: { ...world('Klaar'), slot: 100, passed: { title: 'The End', chapter: 1, day: 3 } } }); assert.equal(over(a), ''); assert.equal(store(a, 100).name, 'Klaar'); assert.equal(a.state.waiting.length, 0);
  await assert.rejects(s.db.transaction(async t => { await t.query(`select set_config('request.jwt.claim.sub', $1, true)`, [a.w.ONLINE_API.user]); await t.exec('set local role authenticated'); await t.query('update public.profiles set extra_places = 9'); }), /permission denied/); await s.db.query('update public.profiles set extra_places = 2 where user_id = (select id from auth.users where email = $1)', [m]);
  await a.sync(); assert.ok(a.q('[data-new]')); for (const n of ['Vier', 'Vijf']) { a.start({ name: n }); play(a, 3); await a.sync(); } assert.equal(a.q('[data-new]'), null); assert.equal(a.all('[data-load]').length, 5); const b = await phone(m); assert.equal(b.all('[data-load]').length, 5); assert.deepEqual([...a.errors, ...b.errors], []);
});

test('taking a hero off without a connection: nothing disappears', async () => {
  const m = mail(), a = await phone(m, { 0: world('Blijft') }); s.down = true; open(a); play(a, 71); a.q('[data-del="0"]').click(); a.q('#doff').click(); await until(() => /Not online yet/.test(over(a))); s.down = false; assert.equal(store(a, 0).gold, 71); const g = game({ 0: world('Gast') }); g.q('[data-del="0"]').click(); assert.equal(g.q('#doff'), null, 'only with an account');
});

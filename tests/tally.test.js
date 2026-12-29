// Numbers about heroes without an account (js/tally.js): told first, never something that tells who it is, and gone when switched off.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { game } = require('./game'); const { supabase, until } = require('./fake-supabase');
let s; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
const old = (f, more) => ({ ...JSON.parse(fs.readFileSync(path.join(__dirname, 'saves/0.1.2', f + '.json'), 'utf8')), uid: game().w.SAVEFILE.newId(), version: '0.1.3', ...more });
const rows = async () => (await s.db.query('select * from private.guests order by made_at')).rows, clear = () => s.db.exec('delete from private.guests; delete from private.days; delete from private.leftovers');
const over = g => g.q('#overlay').classList.contains('on') ? g.q('#overlay').textContent : '', tallies = () => s.calls.filter(c => /tally/.test(c)).length, open = g => { g.q('[data-load="0"]').click(); g.settle(); }, quit = g => { g.q('#hMenu').click(); g.q('#menuquit').click(); };
const ask = hero => game({ 0: hero }, s.opts);

test('told once, with a hero, and nothing is sent before that', async () => {
  const none = game({}, s.opts); assert.equal(over(none), '', 'no hero yet'); const without = game({ 0: old('fighter-world') }); assert.equal(over(without), '', 'no database');
  const n = tallies(), g = ask(old('fighter-world')); assert.match(over(g), /make Ysmund better/); await g.w.TALLY.send(); assert.equal(tallies(), n); assert.doesNotMatch(g.w.DEVICE.store.get('ysmund_prefs') || '', /numbers/);
  assert.equal(g.q('#overlay').querySelectorAll('button').length, 1); g.q('#numok').click(); await g.w.TALLY.send(); assert.equal(tallies(), n + 1); open(g); quit(g); await g.w.TALLY.send(); assert.equal(over(g), '', 'told once'); const no = game({ 0: old('mage-world') }, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }), m = tallies(); await no.w.TALLY.send(); assert.equal(over(no), ''); assert.equal(tallies(), m, 'who said no before stays off'); assert.deepEqual(g.errors, []);
});

test('after making your first hero you are told too', async () => { const g = game({}, s.opts).start({ name: 'Eerste' }); assert.match(over(g), /make Ysmund better/); g.q('#numok').click(); await g.w.TALLY.send(); assert.ok(g.q('.choice, .evopt, .btn-gold')); });

test('the numbers go, without a name or the number of the hero, and follow the story', async () => {
  await clear(); const h = old('fighter-world', { name: 'Geheimnaam', earned: 40, times: 2 }), g = ask(h); g.q('#numok').click(); await g.w.TALLY.send(); let r = await rows(); assert.equal(r.length, 1);
  assert.deepEqual([r[0].numbers.cls, r[0].numbers.world, r[0].numbers.step, r[0].numbers.end1, r[0].numbers.stats.fights], ['fighter', true, 1, 'The True Light', 2]); const all = JSON.stringify(r) + JSON.stringify(g.w.TALLY.numbers(h)); for (const no of ['Geheimnaam', h.uid]) assert.ok(!all.includes(no), no); assert.notEqual(r[0].id, h.uid);
  const n = tallies(); await g.w.TALLY.send(); assert.equal(tallies(), n, 'nothing new, nothing sent'); open(g); g.S.gold = 4321; quit(g); await g.w.TALLY.send(); r = await rows(); assert.equal(r.length, 1); assert.equal(r[0].numbers.gold, 4321);
  assert.deepEqual((await s.db.query('select guests, heroes, players from private.days')).rows, [{ guests: 1, heroes: 1, players: 0 }]); assert.deepEqual(g.errors, []);
});

test('without a connection it waits; switching it off in the menu deletes what was sent', async () => {
  await clear(); const g = ask(old('mage-world')); s.down = true; g.q('#numok').click(); await g.w.TALLY.send(); s.down = false; assert.equal((await rows()).length, 0); await g.w.TALLY.send(); assert.equal((await rows()).length, 1);
  open(g); g.q('#hMenu').click(); assert.equal(g.q('#prefnum').getAttribute('aria-checked'), 'true'); s.down = true; g.q('#prefnum').click(); await g.w.TALLY.send(); s.down = false; await g.w.TALLY.send(); assert.equal((await rows()).length, 0, 'also when it was offline at first'); const left = (await s.db.query('select why, numbers from private.leftovers')).rows; assert.deepEqual(left.map(l => l.why), ['off']); assert.equal(left[0].numbers.cls, 'mage'); await g.w.TALLY.send(); assert.equal((await s.db.query('select count(*)::int n from private.leftovers')).rows[0].n, 1); assert.equal(g.q('#prefnum').getAttribute('aria-checked'), 'false');
});

test('with an account a hero counts once: there', async () => {
  await clear(); const g = ask(old('rogue-world')), A = g.w.ONLINE_API; g.q('#numok').click(); await g.w.TALLY.send(); assert.equal((await rows()).length, 1);
  await A.sendCode('tel@example.com'); await A.enter('tel@example.com', s.mails.at(-1).code, true); await g.w.SYNC.sync(true); await g.w.TALLY.send(); assert.equal((await rows()).length, 0); assert.equal((await s.db.query('select count(*)::int n from private.leftovers')).rows[0].n, 0, 'not kept twice'); assert.equal((await s.db.query('select sum(heroes)::int n from private.days')).rows[0].n, 1, 'one new hero, not two'); assert.equal((await s.db.query('select count(*)::int n from public.heroes')).rows[0].n, 1);
  await A.signOut(); open(g); g.S.gold = 9; quit(g); await g.w.TALLY.send(); assert.equal((await rows()).length, 0, 'still online after signing out');
  await s.db.query('insert into private.admins select id from auth.users'); await A.sendCode('tel@example.com'); await A.enter('tel@example.com', s.mails.at(-1).code, true); await ask(old('mage-world')).w.ONLINE_API.open('tally', { p_id: game().w.SAVEFILE.newId(), p_hero: { cls: 'mage', level: 2 } });
  const d = JSON.parse(JSON.stringify(await A.run('dashboard'))); assert.deepEqual([d.count, d.guests, d.heroes.map(h => h.guest).sort()], [1, 1, [false, true]]);
});

test('strange numbers do no harm, and too much is refused', async () => {
  await clear(); const A = game({}, s.opts).w.ONLINE_API, id = game().w.SAVEFILE.newId(), put = p_hero => A.open('tally', { p_id: id, p_hero });
  await put({ name: 'Jan', cls: '<b>x</b>', race: 5, place: 'mijn@adres.nl', level: 1e99, gold: -4, flags: { outcome: '<img src=x>' }, stats: 'x', time: 3, quests: [], version: 'nee' }); const [r] = await rows(); assert.doesNotMatch(JSON.stringify(r.numbers), /Jan|<|@|nee/); assert.equal(r.numbers.level, 999); assert.equal(r.numbers.gold, 0);
  await assert.rejects(put({ cls: 'x'.repeat(5000) }), /bad_numbers/); await assert.rejects(put([]), /bad_numbers/); await assert.rejects(A.open('dashboard'), /permission denied/);
  await s.db.exec(`insert into private.guests (id, numbers) select gen_random_uuid(), '{}' from generate_series(1, 5000)`); await assert.rejects(A.open('tally', { p_id: game().w.SAVEFILE.newId(), p_hero: {} }), /too_many/); await put({ level: 3 }); await clear();
});

test('a problem with sending the mail is called our problem, not a missing connection', async () => {
  const g = game({}, s.opts), real = s.fetch; s.fetch = async () => ({ ok: false, status: 500, text: async () => '{"msg":"Error sending confirmation email"}' }); g.q('#titleacc').click(); const m = g.q('#accmail'); m.value = 'a@b.nl'; m.dispatchEvent(new g.w.Event('input')); g.q('#accagree').click(); g.q('#accsend').click();
  await until(() => g.q('[role="alert"]')); s.fetch = real; assert.match(g.q('[role="alert"]').textContent, /on our side/);
});

test('the menu shows a hero code once the hero is known online, with and without an account', async () => {
  const g = ask(old('fighter-world')); const code = () => { g.q('#hMenu').click(); const c = (g.q('#herocode b') || {}).textContent; g.q('#menudone').click(); return c; }; g.q('#numok').click(); await g.w.TALLY.send(); open(g); const one = code(); assert.match(one, /^[0-9A-F]{4}-[0-9A-F]{4}$/); assert.equal(one.replace('-', '').toLowerCase(), g.w.TALLY.id(g.S.uid).slice(0, 8));
  const A = g.w.ONLINE_API; await A.sendCode('code@example.com'); await A.enter('code@example.com', s.mails.at(-1).code, true); await g.w.SYNC.sync(true); assert.equal(code().replace('-', '').toLowerCase(), g.S.uid.slice(0, 8));
  const no = game({ 0: old('fighter-world') }); open(no); no.q('#hMenu').click(); assert.equal(no.q('#herocode'), null); assert.deepEqual(g.errors, []);
});

test('a guest who deletes a hero still tells how far it came, also when offline at first', async () => {
  await clear(); const g = ask(old('fighter-world')); g.q('#numok').click(); await g.w.TALLY.send(); s.down = true; g.q('[data-del="0"]').click(); g.q('#dy').click(); await g.w.TALLY.send(); s.down = false; assert.equal((await rows()).length, 1); await g.w.TALLY.send();
  assert.equal((await rows()).length, 0); const l = (await s.db.query('select why, guest, numbers from private.leftovers')).rows; assert.deepEqual(l.map(x => [x.why, x.guest, x.numbers.cls]), [['hero', true, 'fighter']]); assert.deepEqual(g.errors, []);
});

test('one strange hero does not keep the others from being counted', async () => {
  await clear(); const g = game({ 0: old('fighter-world', { place: 'x'.repeat(5000) }), 1: old('mage-world') }, s.opts); g.q('#numok').click(); await g.w.TALLY.send(); assert.deepEqual((await rows()).map(r => r.numbers.cls), ['mage']); assert.match(g.w.TALLY.trouble, /bad_numbers/);
});

test('the test version says in the menu where a hero goes, and what is wrong', async () => {
  const behind = await supabase({ until: '20261228230000' }), line = g => { open(g); g.q('#hMenu').click(); const t = g.q('#storeline').textContent; g.q('#menuquit').click(); return t; };
  const g = game({ 0: old('fighter-world') }, behind.opts); g.q('#numok').click(); await g.w.TALLY.send(); assert.match(line(g), /guest · other: Could not find the function/); open(g); g.q('#hMenu').click(); assert.equal(g.q('#herocode'), null, 'no code for what never arrived'); await behind.close();
  const ok = ask(old('fighter-world')); ok.q('#numok').click(); await ok.w.TALLY.send(); assert.match(line(ok), /guest · sent/); const off = game({ 0: old('fighter-world') }, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }); assert.match(line(off), /counting is off/);
  const A = ok.w.ONLINE_API; await A.sendCode('lijn@example.com'); await A.enter('lijn@example.com', s.mails.at(-1).code, true); await ok.w.SYNC.sync(true); assert.match(line(ok), /account · online/); await A.signOut(); assert.match(line(ok), /signed out/);
});

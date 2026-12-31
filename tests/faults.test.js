// When the game breaks (js/faults.js): the makers hear what and where, never who. Up to and including the logbook.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { game } = require('./game'); const { supabase, until } = require('./fake-supabase');
let s; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
const rows = async () => (await s.db.query('select * from log.faults order by first_at')).rows, clear = () => s.db.query('delete from log.faults');
const sent = () => s.calls.filter(c => /report_fault/.test(c)).length;
// A player who has read that we count.
const told = () => ({ ...s.opts, store: { ysmund_prefs: JSON.stringify({ tips: false, numbers: true }) } }), flip = g => { g.q('#hMenu').click(); g.q('#prefnum').click(); g.q('#menudone').click(); };
const STACK = "TypeError: x\n    at sellAll (https://test.ysmund.app/js/trade.js?v=1:88:12)\n    at HTMLButtonElement.onclick (https://test.ysmund.app/js/engine.js:12:3)";

test('a fault tells what, where and in which scene, once each time, and nothing about the player', async () => {
  const g = game({}, told()).start({ name: 'Geheimnaam' }), F = g.w.FAULTS;
  const said = 'Unexpected token, "{"name":"Geheimnaam"" of Geheimnaam piet@example.com https://a.nl/x?y ' + g.S.uid;
  F.note(said, STACK); F.note(said, STACK); F.note("Cannot read properties of undefined (reading 'text')", STACK); await F.send();
  const r = await rows(); assert.equal(r.length, 2); assert.equal(r[0].place, 'js/trade.js:88'); assert.equal(r[0].trail, 'sellAll js/trade.js:88\nHTMLButtonElement.onclick js/engine.js:12'); assert.equal(r[0].times, 1); assert.equal(r[0].version, g.w.VERSION);
  assert.ok(r[1].message.includes("reading 'text'"), 'the useful part stays'); assert.deepEqual(r[0].scenes, ['scene:' + g.S.scene]);
  for (const no of ['Geheimnaam', '@', 'https', g.S.uid, 'name"']) assert.ok(!JSON.stringify(r).includes(no), no);
  const other = game({}, told()).start(); other.w.FAULTS.note(said.replaceAll('Geheimnaam', 'Tester').replace(g.S.uid, other.S.uid), STACK); await other.w.FAULTS.send(); assert.equal((await rows())[0].times, 2, 'the same fault at someone else counts up');
  await clear(); assert.deepEqual(g.errors, []);
});

test('nothing goes before the game told about it, nor after the switch; no connection waits', async () => {
  const g = game({}, s.opts).start(), F = g.w.FAULTS; let n = sent(); F.note('one', STACK); await F.send(); assert.equal(sent(), n); assert.equal(F.waiting.length, 1);
  flip(g); flip(g); await F.send(); n = sent(); F.note('two', STACK); await F.send(); assert.equal(sent(), n, 'switched off'); s.down = true; flip(g); await F.send(); assert.ok(F.waiting.length, 'kept'); s.down = false; await F.send(); assert.ok(sent() > n); assert.equal(F.waiting.length, 0);
  for (let i = 0; i < 30; i++) F.note('many ' + 'abcdefghijklmnopqrstuvwxyzABCD'[i], STACK); assert.ok(F.waiting.length < 10, 'a fault in a loop does not flood'); await clear();
});

test('what the browser itself reports arrives; add-ons, pictures and lost connections do not', async () => {
  const g = game({}, told()).start(), w = g.w, F = w.FAULTS;
  const fire = (message, filename, stack) => w.dispatchEvent(new w.ErrorEvent('error', { message, filename, lineno: 5, error: { stack } }));
  const wait = reason => { const e = new w.Event('unhandledrejection'); e.reason = reason; w.dispatchEvent(e); };
  fire('Script error.', ''); fire('x', 'chrome-extension://abc/a.js', ''); fire('y', 'https://test.ysmund.app/js/a.js', 'at f (moz-extension://abc/a.js:1:1)'); wait({ kind: 'offline', message: 'offline' }); wait(new TypeError('Failed to fetch')); w.dispatchEvent(new w.Event('error'));
  assert.equal(F.waiting.length, 0); fire('Uncaught broken', 'https://test.ysmund.app/js/map.js'); wait(new Error('promise broke')); assert.deepEqual(JSON.parse(JSON.stringify(F.waiting.map(f => f.place)))[0], 'js/map.js:5'); assert.equal(F.waiting.length, 2);
  w.GAME_LINES = [[3, 'data/version.js'], [10, 'js/map.js'], [500, 'js/engine.js']]; F.note('in the big file', 'at go (https://test.ysmund.app/game.js?v=abc:14:2)'); assert.equal(F.waiting.at(-1).place, 'js/map.js:5');
});

test('the switch is in the menu with an account too, and then says what it does', async () => {
  const g = game({}, s.opts).start(), A = g.w.ONLINE_API; await A.sendCode('maker@example.com'); await A.enter('maker@example.com', s.mails.at(-1).code, true);
  g.q('#hMenu').click(); const b = () => g.q('#prefnum'); assert.match(b().textContent, /Tell us when it breaks/); assert.equal(b().getAttribute('aria-checked'), 'true');
  b().click(); assert.equal(b().getAttribute('aria-checked'), 'false'); const n = sent(); g.w.FAULTS.note('off', STACK); await g.w.FAULTS.send(); assert.equal(sent(), n); b().click(); assert.equal(b().getAttribute('aria-checked'), 'true');
});

test('the database takes only a fault, keeps it 30 days, and shows it to admins only', async () => {
  await clear(); const A = game({}, s.opts).w.ONLINE_API, ok = { version: '0.1.5', place: 'js/a.js:1', message: 'm', trail: '', scene: 'scene:w_ysmund', browser: 'iPhone Safari 26' }, tell = f => A.open('report_fault', { p_fault: { ...ok, ...f } });
  for (const bad of [{ place: '<img>' }, { version: 'x' }, { message: '' }, { message: 'x'.repeat(201) }, { scene: 'a<b' }, { browser: '<b>' }, { trail: 5 }]) await assert.rejects(tell(bad), JSON.stringify(bad));
  await tell({}); await tell({ scene: 'map in w_camp' }); const [r] = await rows(); assert.deepEqual([r.times, r.scenes, r.browsers], [2, ['scene:w_ysmund', 'map in w_camp'], ['iPhone Safari 26']]);
  await s.db.query(`update log.faults set last_at = now() - interval '31 days'`); await tell({ message: 'new' }); assert.deepEqual((await rows()).map(x => x.message), ['new']);
  await s.db.query(`insert into log.faults (key, version, place, message, trail) select 'k' || i, '0.1.5', 'js/a.js:1', 'x', '' from generate_series(1, 200) i`); await assert.rejects(tell({ message: 'too much' }), /too_many/); await tell({ message: 'new' });
  await s.db.query(`delete from log.faults where key like 'k%' and length(key) < 5`);
  const M = game({}, s.opts).w.ONLINE_API; await assert.rejects(M.open('faults')); await M.sendCode('maker@example.com'); await M.enter('maker@example.com', s.mails.at(-1).code, true); await assert.rejects(M.run('faults'), /not_allowed/); await assert.rejects(M.run('fault_solved', { p_key: 'x' }), /not_allowed/);
  await s.db.query(`insert into private.admins select id from auth.users where email = 'maker@example.com'`); const l = await M.run('faults'); assert.equal(l.length, 1); assert.equal(l[0].times, 2); await M.run('fault_solved', { p_key: l[0].key }); assert.equal((await rows()).length, 0);
});

test('a phone with the new game and a database that is behind: no harm', async () => {
  const o = await supabase({ until: '20261231' }); const g = game({}, { ...o.opts, store: told().store }).start(); g.w.FAULTS.note('x', STACK); await g.w.FAULTS.send(); assert.equal(g.w.FAULTS.waiting.length, 0); assert.deepEqual(g.errors, []); await o.close();
});

test('it stands before the rest of the game, so it also sees a game that does not start', () => {
  const srcs = [...fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]); assert.deepEqual(srcs.slice(0, 3), ['data/version.js', 'data/online.js', 'js/faults.js']);
});

test('the logbook shows a fault as text and takes it away when it is solved', async () => {
  const { JSDOM } = require('jsdom'), read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); await clear();
  await s.db.query(`insert into log.faults (key, version, place, message, trail, scenes, browsers) values ('k', '0.1.5', 'js/a.js:1', '<img src=x> broke', 'go js/a.js:1', '{map}', '{iPhone}')`);
  const html = read('dashboard/index.html').replace(/<link[^>]+>/g, '').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${f === '../data/online.js' ? `window.ONLINE = ${JSON.stringify(s.opts.online)}` : read(path.join('dashboard', f))}</script>`);
  const d = new JSDOM(html, { runScripts: 'dangerously', url: 'https://ysmund.test/dashboard/', beforeParse(x) { x.fetch = s.opts.fetch; } }).window.document, q = a => d.querySelector(a);
  await until(() => q('#go')); q('#f').value = 'maker@example.com'; q('#go').click(); await until(() => q('#other')); q('#f').value = s.mails.at(-1).code; q('#go').click(); await until(() => q('.fault'));
  assert.match(q('.fault').textContent, /<img src=x> broke/); assert.equal(q('#faults img'), null); q('[data-solved]').click(); await until(() => /Geen fouten/.test(q('#faults').textContent)); assert.equal((await rows()).length, 0);
});

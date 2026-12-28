// The logbook (dashboard/): only for admins, never with something that leads to a player, and it can take any save.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'); const { JSDOM } = require('jsdom');
const { game } = require('./game'); const { supabase, until } = require('./fake-supabase');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), plain = o => JSON.parse(JSON.stringify(o));
let s; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
function page(opts = {}, search = '') {
  let html = read('dashboard/index.html').replace(/<link[^>]+>/g, '').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${f === '../data/online.js' ? `window.ONLINE = ${JSON.stringify(opts.online || {})}` : read(path.join('dashboard', f))}</script>`);
  const errors = [], w = new JSDOM(html, { runScripts: 'dangerously', url: 'https://ysmund.test/dashboard/' + search, beforeParse(x) { if (opts.fetch) x.fetch = opts.fetch; x.scrollTo = () => {}; x.addEventListener('error', e => errors.push(e.message)); } }).window;
  return { w, errors, q: a => w.document.querySelector(a), text: () => w.document.querySelector('#page').textContent.replace(/\s+/g, ' ') };
}
async function player(email, heroes) {
  const g = game({}, s.opts), A = g.w.ONLINE_API; await A.sendCode(email); await A.enter(email, s.mails.at(-1).code, true);
  for (const [i, h] of heroes.entries()) await A.run('save_hero', { p_id: h.uid, p_rev: 0, p_save: h }); return A;
}
const old = f => ({ ...JSON.parse(read('tests/saves/0.1.2/' + f + '.json')), uid: game().w.SAVEFILE.newId(), version: '0.1.3' });

test('numbers only for admins, and nothing in them leads to a player', async () => {
  const one = await player('geheim@example.com', [{ ...old('fighter-world'), name: 'Geheimnaam', times: 4, earned: 90 }, old('mage-chapter-1')]);
  await player('raar@example.com', [{ ...old('rogue-world'), gold: 'veel', played: -5, stats: 'x', flags: 3, quests: null, place: '<img src=x>', bg: { a: 1 }, times: 1e30, earned: null }]);
  await assert.rejects(one.run('dashboard'), /not_allowed/); await assert.rejects(game({}, s.opts).w.ONLINE_API.run('dashboard'), e => e.kind === 'ended');
  await s.db.query(`insert into private.admins select id from auth.users where email = 'geheim@example.com'`); const d = plain(await one.run('dashboard')), t = JSON.stringify(d);
  assert.equal(d.accounts.all, 2); assert.equal(d.count, 3); assert.equal(d.heroes.length, 3); assert.equal(d.heroes.filter(h => h.mine).length, 2); assert.deepEqual(d.days.map(x => [x.players, x.accounts, x.heroes]), [[2, 2, 3]]);
  const f = d.heroes.find(h => h.times === 4); assert.deepEqual([f.earned, f.world, f.step, f.end1, f.stats.fights], [90, true, 1, 'The True Light', 2]); assert.equal(d.heroes.find(h => h.cls === 'mage').step, 0); assert.equal(d.heroes.find(h => h.cls === 'rogue').gold, 0);
  for (const no of ['Geheimnaam', '@', 'example', ...(await s.db.query('select id::text from auth.users union select id::text from public.heroes')).rows.map(r => r.id)]) assert.ok(!t.includes(no), no);
});

test('a second save on the same day is the same player; a deleted account stays in the totals only', async () => {
  const A = await player('derde@example.com', [old('fighter-new')]), days = async () => (await s.db.query('select players, accounts, heroes from private.days')).rows; const was = await days(); const h = old('mage-world'); await A.run('save_hero', { p_id: h.uid, p_rev: 0, p_save: h });
  assert.deepEqual((await days()).map(d => [d.players - was[0].players, d.heroes - was[0].heroes]), [[0, 1]]); await A.remove(); assert.equal((await days())[0].accounts, was[0].accounts);
});

test('the page: sign in, see the numbers, choose which heroes count', async () => {
  const p = page(s.opts); assert.match(p.text(), /Inloggen/); p.q('#f').value = 'geheim@example.com'; p.q('#go').click(); await until(() => p.q('#other')); p.q('#f').value = s.mails.at(-1).code; p.q('#go').click(); await until(() => /Hoe ver komen ze/.test(p.text()));
  assert.match(p.text(), /Hieronder: 3 helden/); assert.doesNotMatch(p.text(), /undefined|NaN|\[object|Geheimnaam|verzonnen/); assert.equal(p.q('img[src="x"]'), null); p.q('[data-set="mine"]').click(); assert.match(p.text(), /Hieronder: 1 held[^e]/); p.q('[data-set="since7"]').click(); assert.equal(p.q('[data-set="since7"]').getAttribute('aria-pressed'), 'true'); assert.deepEqual(p.errors, []);
  const no = page(s.opts); no.q('#f').value = 'raar@example.com'; no.q('#go').click(); await until(() => no.q('#other')); no.q('#f').value = s.mails.at(-1).code; no.q('#go').click(); await until(() => /mag het logboek nog niet zien/.test(no.text())); assert.match(no.text(), /private\.admins/);
});

test('without a database the page shows made-up numbers, and says so', () => { const p = page(); assert.match(p.text(), /verzonnen voorbeeldcijfers/); assert.doesNotMatch(p.text(), /undefined|NaN|\[object|Onbekend/); assert.deepEqual(p.errors, []); });

test('a hero knows how often it was played and how much it earned', () => {
  const g = game().start(), save = () => { g.q('#hMenu').click(); g.q('#menuquit').click(); const x = JSON.parse(g.w.localStorage.getItem('ysmund_slot_0')); g.q('[data-load="0"]').click(); g.settle(); return x; };
  g.S.gold = 50; let h = save(); const e = h.earned; assert.equal(h.times, 1); g.S.gold = 80; h = save(); assert.equal(h.earned, e + 30); g.S.gold = 10; h = save(); assert.equal(h.earned, e + 30, 'spending is not earning less'); assert.equal(h.times, 1);
  g.S.lastAt -= 36e5; h = save(); assert.equal(h.times, 2);
});

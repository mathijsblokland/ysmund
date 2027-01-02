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
  assert.match(p.text(), /Hieronder: 3 helden/, 'your own heroes are left out at first'); assert.doesNotMatch(p.text(), /undefined|NaN|\[object|Geheimnaam|verzonnen/); assert.equal(p.q('img[src="x"]'), null); p.q('[data-set="mine"]').click(); assert.match(p.text(), /Hieronder: 5 helden/); p.q('[data-set="since7"]').click(); assert.equal(p.q('[data-set="since7"]').getAttribute('aria-pressed'), 'true'); assert.deepEqual(p.errors, []);
  const no = page(s.opts); no.q('#f').value = 'raar@example.com'; no.q('#go').click(); await until(() => no.q('#other')); no.q('#f').value = s.mails.at(-1).code; no.q('#go').click(); await until(() => /mag het logboek nog niet zien/.test(no.text())); assert.match(no.text(), /private\.admins/);
});

test('without a database the page shows made-up numbers, and says so', () => { const p = page(); assert.match(p.text(), /verzonnen voorbeeldcijfers/); assert.doesNotMatch(p.text(), /undefined|NaN|\[object|Onbekend/); assert.deepEqual(p.errors, []); });

test('a hero knows how often it was played and how much it earned', () => {
  const g = game().start(), save = () => { g.q('#hMenu').click(); g.q('#menuquit').click(); const x = JSON.parse(g.w.localStorage.getItem('ysmund_slot_0')); g.q('[data-load="0"]').click(); g.settle(); return x; };
  g.S.gold = 50; let h = save(); const e = h.earned; assert.equal(h.times, 1); g.S.gold = 80; h = save(); assert.equal(h.earned, e + 30); g.S.gold = 10; h = save(); assert.equal(h.earned, e + 30, 'spending is not earning less'); assert.equal(h.times, 1);
  g.S.lastAt -= 36e5; h = save(); assert.equal(h.times, 2);
});

test('a deleted hero or account leaves rounded numbers that lead nowhere', async () => {
  await s.db.exec('delete from private.leftovers'); const h = old('fighter-world'), g = { ...h, name: 'Wegnaam', gold: 1237, earned: 2346, played: 3700000, version: '0.1.3' }, A = await player('vier@example.com', [g, { ...old('mage-world'), name: 'Accountnaam' }]);
  await A.run('delete_hero', { p_id: g.uid, p_rev: 1 }); let r = (await s.db.query('select * from private.leftovers')).rows; assert.equal(r.length, 1); assert.equal(r[0].why, 'hero'); assert.deepEqual([r[0].numbers.gold, r[0].numbers.earned, r[0].numbers.played, r[0].numbers.step], [1240, 2350, 3600000, 1]);
  await A.remove(); r = (await s.db.query('select * from private.leftovers order by why')).rows; assert.deepEqual(r.map(x => x.why), ['account', 'hero']); const t = JSON.stringify(r); for (const no of ['Wegnaam', 'Accountnaam', g.uid, 'vier@']) assert.ok(!t.includes(no), no);
  assert.equal(new Date(r[0].made_week).getUTCDay() % 7 <= 1, true, 'only the week'); assert.equal((await s.db.query("select count(*)::int n from public.heroes where id = $1", [g.uid])).rows[0].n, 0);
});

test('popular names show from five players on, and only then', async () => {
  for (let i = 0; i < 5; i++) { await player(`naam${i}@example.com`, [{ ...old('fighter-new'), name: i % 2 ? 'rowan ' : 'Rowan' }, ...(i < 4 ? [{ ...old('fighter-new'), name: 'Zeldzaam' }] : [])]); }
  await player('naam0@example.com', [{ ...old('fighter-new'), name: 'Zeldzaam' }]);   // the same player twice is one player
  const A = game({}, s.opts).w.ONLINE_API; await A.sendCode('geheim@example.com'); await A.enter('geheim@example.com', s.mails.at(-1).code, true); const d = plain(await A.run('dashboard')); assert.deepEqual(d.names, [{ name: 'Rowan', players: 5 }]); assert.ok(!JSON.stringify(d).includes('Zeldzaam'));
});

test('a hero code finds that one hero, for an admin only', async () => {
  const h = { ...old('rogue-world'), name: 'Hulpvraag' }, B = await player('hulp@example.com', [h]), code = h.uid.slice(0, 8); await assert.rejects(B.run('find_hero', { p_code: code }), /not_allowed/); await assert.rejects(B.open('find_hero', { p_code: code }), /permission denied/);
  const p = page(s.opts); p.q('#f').value = 'geheim@example.com'; p.q('#go').click(); await until(() => p.q('#other')); p.q('#f').value = s.mails.at(-1).code; p.q('#go').click(); await until(() => p.q('#seek'));
  const seek = async v => { p.q('#code').value = v; p.q('#seek').click(); await until(() => !p.q('#seek').disabled); return p.q('#find').textContent; };
  assert.match(await seek('12'), /8 tekens/); assert.match(await seek('0000-0000'), /Geen held gevonden/); assert.match(await seek((code.slice(0, 4) + '-' + code.slice(4)).toUpperCase()), /Hulpvraag/); assert.ok(p.q('[data-get]')); assert.deepEqual(p.errors, []);
});

test('the page says when the database is behind, and the makers do not count their own deleted heroes', async () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations', fs.readdirSync(path.join(root, 'supabase/migrations')).filter(f => /'schema', \d+/.test(read('supabase/migrations/' + f))).at(-1)), 'utf8'); assert.equal(sql.match(/'schema', (\d+)/)[1], read('dashboard/dashboard.js').match(/const SCHEMA = (\d+)/)[1]);
  const behind = await supabase({ until: '20261229020000' }), was = s; s = behind; const h = old('fighter-world'), A = await player('oud@example.com', [h]); await s.db.query('insert into private.admins select id from auth.users');
  const p = page(s.opts); p.q('#f').value = 'oud@example.com'; p.q('#go').click(); await until(() => p.q('#other')); p.q('#f').value = s.mails.at(-1).code; p.q('#go').click(); await until(() => p.q('#seek')); assert.match(p.text(), /database loopt achter/); await behind.close(); s = was;
  const maker = await player('eigen@example.com', [{ ...h, uid: game().w.SAVEFILE.newId() }]), id = (await s.db.query("select h.id from public.heroes h join auth.users u on u.id = h.user_id where u.email = 'eigen@example.com'")).rows[0].id; await s.db.query("insert into private.admins select id from auth.users where email = 'eigen@example.com'");
  const n = async () => (await s.db.query('select count(*)::int n from private.leftovers')).rows[0].n, before = await n(); await maker.run('delete_hero', { p_id: id, p_rev: 1 }); assert.equal(await n(), before);
});

test('the logbook: your own heroes are left out until you ask, and a star follows a hero at the bottom of the page', () => {
  const p = page(), stored = () => JSON.parse(p.w.localStorage.getItem('ysmund-logboek'));
  assert.equal(p.q('[data-set="mine"]').getAttribute('aria-pressed'), 'false', 'off at first');
  assert.match(p.text(), /Je volgt nog geen helden/);
  const star = p.q('[data-pin]'), code = star.dataset.pin; assert.match(code, /^[0-9a-f]{8}$/); star.click();
  assert.deepEqual(stored().pins, [code]); assert.ok(stored().seen[code], 'how the hero stood when you started following');
  const box = () => p.q('#pins').textContent.replace(/\s+/g, ' ');
  assert.match(box(), new RegExp(code.slice(0, 4).toUpperCase() + '-' + code.slice(4).toUpperCase())); assert.match(box(), /level/);
  assert.equal(p.q(`[data-pin="${code}"]`).getAttribute('aria-pressed'), 'true');
  p.q('[data-set="mine"]').click(); assert.equal(stored().mine, true, 'the choice is remembered');
  p.q(`#pins [data-pin="${code}"]`).click(); assert.deepEqual(stored().pins, []); assert.match(box(), /Je volgt nog geen helden/);
  assert.doesNotMatch(p.text(), /undefined|NaN|\[object/); assert.deepEqual(p.errors, []);
});

test('a hero you follow tells what changed since your last visit', () => {
  const first = page(), code = first.q('[data-pin]').dataset.pin;
  // Make the last visit a little behind: one level lower and an hour less played.
  first.q('[data-pin]').click(); const kept = JSON.parse(first.w.localStorage.getItem('ysmund-logboek'));
  kept.seen[code] = { ...kept.seen[code], level: kept.seen[code].level - 1, played: kept.seen[code].played - 36e5 };
  const html = fs.readFileSync(path.join(root, 'dashboard/index.html'), 'utf8');
  const again = new JSDOM(html.replace(/<link[^>]+>/g, '').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${f === '../data/online.js' ? 'window.ONLINE = {}' : read(path.join('dashboard', f))}</script>`), { runScripts: 'dangerously', url: 'https://ysmund.test/dashboard/', beforeParse(x) { x.scrollTo = () => {}; x.localStorage.setItem('ysmund-logboek', JSON.stringify(kept)); } }).window;
  const text = again.document.querySelector('#pins').textContent.replace(/\s+/g, ' ');
  assert.match(text, /Sinds je vorige bezoek: level \d+ → \d+, 1 uur gespeeld\./);
});

test('more in the logbook: version, where heroes stop, lost fights, tests per ability, what they make, where trade pays', async () => {
  const h = { ...old('fighter-world'), scene: 'w_ys_harbour', made: { fish_stew: 3, '<b>x': 9 }, stats: { ...old('fighter-world').stats, testsBy: { arms: 5, lore: 2, 'a b': 1 }, passedBy: { arms: 3 }, lostTo: { wolves: 2, bad: 'x' }, profitBy: { salt: 40 }, soldAt: { saltmere: 40 } } };
  const A = await player('meer@example.com', [h]); await s.db.query("insert into private.admins select id from auth.users where email = 'meer@example.com'");
  const mine = plain(await A.run('dashboard')).heroes.find(x => x.mine && x.scene === 'w_ys_harbour');
  assert.ok(mine, 'the scene comes along'); assert.equal(mine.version, '0.1.3');
  assert.deepEqual(mine.crafts, { fish_stew: 3 }, 'only game words as keys'); assert.deepEqual(mine.testsBy, { arms: 5, lore: 2 }); assert.deepEqual(mine.passedBy, { arms: 3 });
  assert.deepEqual(mine.lostTo, { wolves: 2 }, 'only numbers as values'); assert.deepEqual(mine.profitBy, { salt: 40 }); assert.deepEqual(mine.soldAt, { saltmere: 40 });
  // A deleted hero keeps only its rounded totals, none of these lists.
  const id = (await s.db.query("select h.id from public.heroes h join auth.users u on u.id = h.user_id where u.email = 'meer@example.com'")).rows[0].id;
  await s.db.query("delete from private.admins where user_id = (select id from auth.users where email = 'meer@example.com')");
  await A.run('delete_hero', { p_id: id, p_rev: 1 }); const left = (await s.db.query('select numbers from private.leftovers order by id desc limit 1')).rows[0].numbers;
  for (const k of ['scene', 'crafts', 'testsBy', 'passedBy', 'lostTo', 'profitBy', 'soldAt']) assert.ok(!(k in left), k);
});

test('the new cards show on the page, in Dutch, without loose ends', () => {
  const p = page(), t = p.text();
  for (const title of ['Welke versie spelen ze?', 'Waar haken ze af?', 'Welke gevechten verliezen ze?', 'Welke toetsen lukken niet?', 'Wat maken ze het meest?', 'Waar levert handel op?']) assert.ok(t.includes(title), title);
  assert.match(t, /Versie 0\.1\.5/); assert.match(t, /mislukt/); assert.match(t, /Survival|Arms/); assert.doesNotMatch(t, /undefined|NaN|\[object/); assert.deepEqual(p.errors, []);
});

test('the top of the logbook leaves out the makers too: accounts, heroes and playing time', async () => {
  const A = await player('maker2@example.com', [{ ...old('fighter-world'), played: 99 * 36e5 }]); await player('speler2@example.com', [{ ...old('mage-world'), played: 36e5 }]);
  await s.db.query("insert into private.admins select id from auth.users where email = 'maker2@example.com'");
  const d = plain(await A.run('dashboard')), admins = +(await s.db.query('select count(*) n from private.admins')).rows[0].n;
  assert.equal(d.others.all, d.accounts.all - admins); assert.equal(d.count - d.countOthers, +(await s.db.query('select count(*) n from public.heroes h join private.admins a on a.user_id = h.user_id where h.save is not null')).rows[0].n);
  const p = page(), tile = l => [...p.w.document.querySelectorAll('.tile')].find(t => t.textContent.includes(l)).textContent.replace(/\s+/g, ' ');
  const off = [tile('Accounts'), tile('Helden'), tile('Speeltijd')]; assert.match(off[2], /zonder de jouwe/);
  p.q('[data-set="mine"]').click(); const on = [tile('Accounts'), tile('Helden'), tile('Speeltijd')];
  assert.notEqual(on[0], off[0]); assert.notEqual(on[1], off[1]); assert.doesNotMatch(on[2], /zonder de jouwe/); assert.deepEqual(p.errors, []);
});

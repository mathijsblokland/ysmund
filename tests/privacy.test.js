// The privacy statement (data/privacy-en.js) against what the game and the database really do.
// Does a test here fail after your change? Then read the statement again, correct it, and give it a new version and date.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { game } = require('./game');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const g = game().start(), P = g.w.PRIVACY, all = [P.intro, ...P.parts.flatMap(p => [p.title, ...p.items])].join('\n'), plain = all.replace(/<[^>]+>/g, '');
const sql = fs.readdirSync(path.join(__dirname, '../supabase/migrations')).sort().map(f => read('supabase/migrations/' + f)).join('\n');

test('the menu shows the whole statement, with who is responsible, where to write and where to complain', () => {
  g.q('#hMenu').click(); g.q('#menuprivacy').click(); const t = g.q('#app').textContent;
  for (const p of P.parts) assert.ok(t.includes(p.title), p.title);
  for (const w of [P.who, P.mail, P.date, 'Autoriteit Persoonsgegevens', 'within a month', 'legitimate interest', '16 and older']) assert.ok(t.includes(w), w);
  g.q('#privdone').click(); assert.ok(g.q('#menuprivacy')); assert.deepEqual(g.errors, []);
});

test('the page on the web shows the same text, and the build takes it along', () => {
  const d = new JSDOM('<main id="text"></main>', { runScripts: 'outside-only' }); d.window.eval(read('data/privacy-en.js')); d.window.eval(read('js/privacy.js'));
  const t = d.window.document.body.textContent; for (const p of P.parts) for (const i of p.items) assert.ok(t.includes(i.replace(/<[^>]+>/g, '')), i);
  assert.equal(d.window.document.querySelector('a[href^="mailto:"]').getAttribute('href'), 'mailto:' + P.mail);
  assert.match(read('privacy.html'), /data\/privacy-en\.js[\s\S]*js\/privacy\.js/); assert.match(read('tools/build.mjs'), /'privacy\.html'/);
});

test('the version is a date, and the date above the text is the same day', () => {
  assert.match(P.version, /^\d{4}-\d\d-\d\d(\.\d)?$/); const [y, m, d] = P.version.split('.')[0].split('-').map(Number);
  assert.equal(P.date, `${d} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`);
});

test('the terms in the statement are those of the database and the backups', () => {
  assert.match(sql, /interval '45 days'/); assert.match(plain, /at least 45 days/);
  assert.match(sql, /last_at < now\(\) - interval '30 days'/); assert.match(plain, /until 30 days after a fault last happened/);
  assert.match(sql, /order by x\.id desc limit 5/); assert.match(plain, /at most ten earlier saves: five daily ones, and five/);
  assert.match(read('supabase/BACKUP.md'), /na \*\*30 dagen\*\*/); assert.match(plain, /30 days, encrypted/);
  assert.match(sql, /'names'[\s\S]*>= 5|count\([^)]*\) >= 5/); assert.match(plain, /at least five players/);
});

test('nothing new is kept or sent without a look at the statement', async () => {
  const { TABLES } = await import('../tools/database.mjs');
  assert.deepEqual(TABLES.map(t => t.name).sort(), ['auth.identities', 'auth.users', 'private.admins', 'private.days', 'private.guests', 'private.leftovers', 'private.removed', 'public.hero_backups', 'public.heroes', 'public.profiles']);
  const n = g.w.TALLY.numbers({ ...g.S, passed: {}, world: true });
  const known = ['race', 'cls', 'bg', 'level', 'gold', 'earned', 'played', 'times', 'world', 'place', 'version', 'time', 'flags', 'quests', 'stats', 'passed'];
  assert.deepEqual(Object.keys(n).filter(k => !known.includes(k)), []); assert.ok(!JSON.stringify(n).includes(g.S.name));
  // Who the game talks to: only our own site, and the services in the statement.
  const code = fs.readdirSync(path.join(__dirname, '../js')).map(f => read('js/' + f)).join('\n') + read('data/online.js') + read('index.html');
  const hosts = [...new Set([...code.matchAll(/https:\/\/([a-z0-9.-]+\.[a-z]{2,})/g)].map(m => m[1]))].filter(h => !/(^|\.)(ysmund\.app|supabase\.co|cloudflare\.com|w3\.org)$/.test(h));
  assert.deepEqual(hosts, []);
});

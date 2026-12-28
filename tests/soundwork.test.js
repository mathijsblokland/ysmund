// The sound library (soundwork/): the list, making sounds with a stand-in for Stable Audio, the studio and the public page. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { execFileSync, spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..'), at = (...p) => path.join(root, 'soundwork', ...p);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-geluid-')), sa3 = path.join(tmp, 'sa3dir'), made = path.join(tmp, 'gemaakt');
fs.mkdirSync(path.join(sa3, '.venv/bin'), { recursive: true });
fs.writeFileSync(path.join(sa3, 'sa3'), 'echo "$*" >> "$(dirname "$0")/calls"\nwhile [ $# -gt 0 ]; do case "$1" in --out) OUT="$2";; --prompt) P="$2";; esac; shift; done\ncase "$P" in *axe*) echo kapot >&2; exit 3;; esac\necho ruw > "$OUT"\n');
fs.writeFileSync(path.join(sa3, '.venv/bin/python'), '#!/bin/sh\n[ "$1" = --version ] && exit 0\necho "$*" >> "$(dirname "$0")/../../calls"\ncp "$2" "$3"\necho 0.62\n', { mode: 0o755 });
Object.assign(process.env, { YSMUND_SA3: sa3, YSMUND_GEMAAKT: made });
const index = () => JSON.parse(fs.readFileSync(path.join(made, 'index.json'), 'utf8')), calls = () => fs.readFileSync(path.join(sa3, 'calls'), 'utf8').trim().split('\n');
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('the list: 62 sounds, each once, with a length and a prompt that says what you do hear', async () => {
  const { lees } = await import('../soundwork/bron.mjs'), L = lees(); assert.equal(L.length, 62); assert.equal(new Set(L.map(g => g.id)).size, 62); assert.deepEqual(L.map(g => g.nr), L.map((_, i) => i + 1));
  for (const g of L) { assert.ok(g.sec >= 0.3 && g.sec <= 30, g.id); assert.match(g.prompt, /^TrackType: SFX\. /); assert.doesNotMatch(g.opdracht, /\b(no|not) /, g.id); }
  const order = fs.readFileSync(at('bestelling.txt'), 'utf8').split('\n').filter(r => r && r[0] !== '#'); for (const id of order) assert.ok(L.some(g => g.id === id), id);
});

test('making a sound keeps every version with its seed; one that fails does not stop the rest', () => {
  const run = (...a) => spawnSync(process.execPath, [at('maak.mjs'), ...a], { encoding: 'utf8' });
  const r = run('card_flip', 'atk_axe', 'amb_mine', '--aantal', '2'); assert.equal(r.status, 0, r.stderr); assert.match(r.stderr, /✗ atk_axe:[^]*kapot/);
  const v = index(); assert.deepEqual(Object.keys(v), ['amb_mine', 'card_flip']); assert.equal(v.card_flip.length, 2); for (const x of v.card_flip) { assert.ok(fs.existsSync(path.join(made, x.f))); assert.equal(x.sec, 0.62); assert.match(x.f, new RegExp(`^card_flip-0*${x.seed}\\.mp3$`)); }
  assert.match(calls().find(c => /--prompt.*card/.test(c)), /--dit sm-sfx --decoder same-s --seconds 2 --seed \d+ --out/); assert.ok(calls().some(c => /amb_mine-\d+\.mp3 30 --rond$/.test(c)), 'a background goes round');
  assert.equal(run('bestaat_niet').status, 1); assert.equal(run('card_flip', '--aantal', '99').status, 1); assert.equal(run('atk_axe').status, 1, 'nothing made at all is an error');
});

test('the studio makes, judges and removes sounds, and only listens to this computer', async () => {
  const { server } = await import('../soundwork/studio.mjs'); await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
  const ask = (method, p, body, headers = {}) => new Promise((ok, no) => { const q = http.request({ port, host: '127.0.0.1', method, path: p, headers }, r => { const d = []; r.on('data', x => d.push(x)); r.on('end', () => { const t = Buffer.concat(d).toString(); let j; try { j = JSON.parse(t); } catch (e) { j = t; } ok({ code: r.statusCode, j }); }); }); q.on('error', no); q.end(body && JSON.stringify(body)); });
  try {
    assert.match((await ask('GET', '/')).j, /Geluidsbibliotheek/); assert.equal((await ask('GET', '/data.json')).j.geluiden.length, 62);
    await ask('POST', '/api/maak', { id: 'coins', aantal: 1 }); for (let i = 0; i < 100 && ((await ask('GET', '/api/status')).j.bezig); i++) await new Promise(r => setTimeout(r, 50));
    const [c] = index().coins; assert.equal((await ask('GET', '/gemaakt/' + c.f)).code, 200);
    await ask('POST', '/api/keur', { id: 'coins', f: c.f, keur: 'goed' }); assert.equal(index().coins[0].keur, 'goed'); assert.equal((await ask('POST', '/api/keur', { id: 'coins', f: c.f, keur: '<b>' })).code, 400);
    await ask('POST', '/api/weg', { id: 'coins', f: c.f }); assert.equal(index().coins, undefined); assert.ok(!fs.existsSync(path.join(made, c.f)));
    assert.equal((await ask('POST', '/api/maak', { id: '../x' })).code, 400); for (const p of ['/../package.json', '/gemaakt/../index.json', '/gemaakt/index.json']) assert.equal((await ask('GET', p)).code, 404, p);
    assert.equal((await ask('POST', '/api/stop', {}, { origin: 'https://elders.nl' })).code, 403); assert.equal((await ask('GET', '/', null, { host: 'elders.nl' })).code, 403);
  } finally { server.close(); server.closeAllConnections(); }
});

test('the public page holds the list, the sounds and no buttons that need the studio', () => {
  const out = path.join(tmp, 'site'); execFileSync(process.execPath, [at('bron.mjs'), '--publish', out]); const d = JSON.parse(fs.readFileSync(path.join(out, 'data.json'), 'utf8')).geluiden;
  assert.equal(d.length, 62); for (const g of d) { if (g.proef) assert.ok(fs.existsSync(path.join(out, 'proef', g.id + '.mp3'))); for (const v of g.versies) assert.ok(fs.existsSync(path.join(out, 'gemaakt', v.f))); } assert.ok(fs.existsSync(path.join(out, 'index.html')));
});

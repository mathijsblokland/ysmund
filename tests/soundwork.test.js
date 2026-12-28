// The sound studio (soundwork/): the list, the credit guard, the studio's server and the way into a pull request.
// ElevenLabs is a stand-in here, so the tests never cost credits. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-studio-')), work = path.join(tmp, 'werk'), repo = path.join(tmp, 'repo');
const mp3 = fs.readFileSync(path.join(root, 'soundwork/proef/coins.mp3')), git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const el = { calls: [], left: 5000, tier: 'starter', say: null };
const eleven = http.createServer((q, r) => { const d = []; q.on('data', x => d.push(x)); q.on('end', () => {
  const key = q.headers['xi-api-key']; if (key !== 'sk_goede_sleutel_1234567890') { r.writeHead(401); return r.end('{"detail":{"status":"invalid_api_key"}}'); }
  if (q.url === '/v1/user/subscription') return r.end(JSON.stringify({ tier: el.tier, character_count: 10000 - el.left, character_limit: 10000 }));
  el.calls.push({ url: q.url, ...JSON.parse(Buffer.concat(d)) }); if (el.say) { r.writeHead(el.say[0]); return r.end(el.say[1]); } r.writeHead(200, { 'Content-Type': 'audio/mpeg' }); r.end(mp3); }); });
let server, port;
const ask = (method, p, body, headers = {}) => new Promise((ok, no) => { const q = http.request({ port, host: '127.0.0.1', method, path: p, headers: { ...(method === 'POST' ? { 'content-type': 'application/json' } : {}), ...headers } }, r => { const d = []; r.on('data', x => d.push(x)); r.on('end', () => { const t = Buffer.concat(d); let j; try { j = JSON.parse(t); } catch (e) { j = t; } ok({ code: r.statusCode, j }); }); }); q.on('error', no); q.end(body && JSON.stringify(body)); });
const post = (p, b) => ask('POST', '/api/' + p, b || {}), sound = async id => (await ask('GET', '/api/lijst')).j.geluiden.find(g => g.id === id);
const make = (o = {}) => post('maak', { id: 'coins', tekst: 'Old coins in a purse', sec: 1.2, trouw: 0.4, ...o });
test.before(async () => {
  await new Promise(r => eleven.listen(0, '127.0.0.1', r)); delete process.env.ELEVENLABS_API_KEY;
  git(tmp, 'init', '-q', '--bare', '-b', 'develop', 'origin.git'); git(tmp, 'clone', '-q', path.join(tmp, 'origin.git'), 'repo'); for (const [k, v] of [['user.name', 'T'], ['user.email', 't@t.nl'], ['commit.gpgsign', 'false']]) git(repo, 'config', k, v);
  git(repo, 'checkout', '-q', '-B', 'develop'); fs.writeFileSync(path.join(repo, 'a.txt'), 'a'); git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'a'); git(repo, 'push', '-q', 'origin', 'develop'); git(repo, 'checkout', '-q', '-b', 'mijn-werk'); fs.writeFileSync(path.join(repo, 'a.txt'), 'nog bezig');
  Object.assign(process.env, { YSMUND_WERK: work, YSMUND_REPO: repo, YSMUND_ELEVEN: `http://127.0.0.1:${eleven.address().port}`, GH_TOKEN: '', GH_CONFIG_DIR: tmp });
  ({ server } = await import('../soundwork/studio.mjs')); await new Promise(r => server.listen(0, '127.0.0.1', r)); port = server.address().port;
});
test.after(() => { for (const s of [server, eleven]) { s.close(); s.closeAllConnections(); } fs.rmSync(tmp, { recursive: true, force: true }); });

test('the list: 62 sounds, each once; with the master prompt every prompt fits what ElevenLabs takes', async () => {
  const d = (await ask('GET', '/api/lijst')).j, L = d.geluiden; assert.equal(L.length, 62); assert.equal(new Set(L.map(g => g.id)).size, 62); assert.equal(L.filter(g => g.proef).length, 55); assert.match(d.master.wereld, /fantasy adventure game/);
  for (const g of L) { assert.ok(g.sec >= 0.5 && g.sec <= 30, g.id); assert.ok(g.moment.length > 8, g.id); assert.ok(g.opdracht.length >= 60, g.id); assert.ok([g.opdracht, d.master[g.soort], d.master.wereld].join(' ').length <= d.max, g.id); assert.doesNotMatch(g.opdracht, /\b(no|not|without)\b/, g.id); }
  assert.match(L.find(g => g.id === 'test_good').opdracht, /bright, high.*major key.*joyful/); assert.doesNotMatch(d.master.wereld, /dark/, 'the world must not make happy sounds sad');
});

test('the master prompt can be changed and put back; a text from before the new prompts is kept, not used', async () => {
  const std = (await ask('GET', '/api/lijst')).j.standaard; let r = await post('master', { ...std, wereld: 'Een andere wereld' }); assert.equal(r.j.master.wereld, 'Een andere wereld'); assert.equal(r.j.master.kort, std.kort); r = await post('master', std); assert.deepEqual(r.j.master, std);
  const f = path.join(work, 'index.json'), s = JSON.parse(fs.readFileSync(f, 'utf8')); s.geluiden.page = { bronnen: [], tekst: 'mijn oude tekst' }; fs.writeFileSync(f, JSON.stringify(s)); let g = await sound('page'); assert.equal(g.tekst, undefined); assert.equal(g.oud, 'mijn oude tekst');
  await post('bewaar', { id: 'page', tekst: 'nieuw' }); g = await sound('page'); assert.equal(g.tekst, 'nieuw'); assert.equal(g.oud, 'mijn oude tekst');
});

test('the key stays on this computer, and only a key that works is kept', async () => {
  assert.match((await make()).j.fout, /sleutel/); assert.equal((await post('sleutel', { sleutel: 'sk_verkeerde_sleutel_123456' })).code, 400); assert.ok(!fs.existsSync(path.join(work, 'sleutel')));
  const r = await post('sleutel', { sleutel: 'sk_goede_sleutel_1234567890' }); assert.equal(r.j.sleutel, true); assert.equal(r.j.account.over, 5000); assert.doesNotMatch(JSON.stringify(r.j), /goede/); assert.equal(fs.statSync(path.join(work, 'sleutel')).mode & 0o077, 0);
  assert.equal(execFileSync('git', ['check-ignore', 'soundwork/werk/sleutel'], { cwd: root, encoding: 'utf8' }).trim(), 'soundwork/werk/sleutel'); assert.equal((await ask('GET', '/werk/sleutel')).code, 404);
});

test('a sound has a fixed length and price; the guard stops before your limit or credits run out', async () => {
  const r = await make(); assert.equal(r.code, 200, JSON.stringify(r.j)); assert.equal(r.j.bron.kost, 48); assert.equal(r.j.account.vandaag, 48);
  assert.deepEqual(el.calls.at(-1), { url: '/v1/sound-generation?output_format=mp3_44100_128', text: 'Old coins in a purse', duration_seconds: 1.2, loop: false, prompt_influence: 0.4, model_id: 'eleven_text_to_sound_v3' });
  assert.equal((await ask('GET', '/bron/' + r.j.bron.f)).code, 200); const n = el.calls.length;
  assert.match((await make({ sec: 30 })).j.fout, /daglimiet/); for (const sec of [0, 31, null, 'x']) assert.match((await make({ sec })).j.fout, /lengte/); assert.match((await make({ tekst: ' ' })).j.fout, /opdracht/); assert.match((await make({ tekst: 'a'.repeat(451) })).j.fout, /451 tekens/);
  el.left = 20; assert.match((await make()).j.fout, /nog 20 credits/); el.left = 5000; assert.equal(el.calls.length, n, 'none of these reached ElevenLabs');
  const two = await Promise.all([make(), make()]); assert.deepEqual(two.map(x => x.code).sort(), [200, 400], 'one at a time'); assert.equal(el.calls.length, n + 1);
  el.say = [429, '{}']; assert.match((await make()).j.fout, /druk/); el.say = null; assert.equal((await ask('GET', '/api/account')).j.vandaag, 96, 'a refusal costs nothing');
});

test('your own file, a mix, approval and taking it back; the free plan is marked', async () => {
  const f = (await post('invoer', { id: 'atk_axe', naam: 'bijl.mp3', data: mp3.toString('base64') })).j.f; assert.equal(f, 'atk_axe-1.mp3'); assert.equal((await post('invoer', { id: 'atk_axe', data: Buffer.from('<script>').toString('base64') })).code, 400);
  const mix = { lagen: [{ src: 'proef/atk_axe.mp3', vol: 1, toon: 0, begin: 0 }, { src: 'bron/' + f, vol: 0.5, toon: -3, begin: 0.1 }], warm: 0.5, vol: 0.4, ruimte: 0.1, sec: 1 };
  assert.equal((await post('goed', { id: 'atk_axe', mix, sec: 1, data: 'bmVl' })).code, 400); await post('goed', { id: 'atk_axe', mix, sec: 1.05, data: mp3.toString('base64') });
  const g = await sound('atk_axe'); assert.deepEqual(g.goed.bronnen, [{ soort: 'proefmix' }, { soort: 'bestand', naam: 'bijl.mp3' }]); assert.equal(g.goed.gratis, false); await post('weg', { id: 'atk_axe', f }); assert.equal((await sound('atk_axe')).mix.lagen.length, 1);
  await post('goed', { id: 'coins', sec: 1, data: mp3.toString('base64'), mix: { lagen: [{ src: 'bron/coins-1.mp3' }] } }); assert.equal((await sound('coins')).goed.gratis, false); await post('terug', { id: 'coins' }); assert.equal((await sound('coins')).goed, undefined);
  el.tier = 'free'; const b = (await make({ id: 'heal' })).j.bron; el.tier = 'starter'; await post('goed', { id: 'heal', sec: 1, data: mp3.toString('base64'), mix: { lagen: [{ src: 'bron/' + b.f }] } }); assert.equal((await sound('heal')).goed.gratis, true);
  assert.equal((await post('eigen', { id: '../x', waar: 'x', sec: 1 })).code, 400); assert.equal((await post('eigen', { id: 'coins', waar: 'x', sec: 1 })).code, 400); await post('eigen', { id: 'door_tavern', waar: 'Deur', sec: 1 }); assert.equal((await sound('door_tavern')).groep, 'Eigen geluiden');
});

test('approved sounds go to a branch from develop; the folder you work in stays as it is', async () => {
  const r = await post('pr'); assert.equal(r.code, 200, JSON.stringify(r.j)); const branch = r.j.url.match(/develop\.\.\.(geluid\/\d+)/)[1];
  assert.equal(git(repo, 'rev-parse', '--abbrev-ref', 'HEAD'), 'mijn-werk'); assert.equal(fs.readFileSync(path.join(repo, 'a.txt'), 'utf8'), 'nog bezig'); assert.ok(!fs.existsSync(path.join(repo, 'sounds'))); assert.equal(git(repo, 'worktree', 'list').split('\n').length, 1);
  const o = path.join(tmp, 'origin.git'); assert.deepEqual(git(o, 'diff', '--name-only', 'develop', branch).split('\n'), ['sounds/atk_axe.mp3', 'sounds/heal.mp3', 'sounds/index.json']); const d = JSON.parse(git(o, 'show', branch + ':sounds/index.json')); assert.equal(d.heal.gratisPlan, true); assert.equal(d.atk_axe.gratisPlan, undefined);
  assert.match((await post('pr')).j.fout, /geen nieuwe/);
});

test('the studio only listens to this computer', async () => {
  assert.equal((await ask('POST', '/api/maak', {}, { origin: 'https://elders.nl' })).code, 403); assert.equal((await ask('GET', '/', null, { host: 'elders.nl' })).code, 403); assert.equal((await ask('POST', '/api/maak', {}, { 'content-type': 'text/plain' })).code, 403);
  for (const p of ['/bron/../sleutel', '/bron/index.json', '/proef/mix.py', '/../package.json']) assert.equal((await ask('GET', p)).code, 404, p);
});

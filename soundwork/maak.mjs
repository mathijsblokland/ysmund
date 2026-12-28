// Maakt geluiden uit de productielijst met Stable Audio 3 Small SFX, op deze computer. Gratis, zonder account.
//   node soundwork/maak.mjs card_flip coins          drie versies van elk
//   node soundwork/maak.mjs amb_harbour --aantal 1
// De eerste keer haalt het script het model op (ongeveer 1,2 GB, in .cache/). Nodig: Node.js en git.
// Op een Mac met een M-chip rekent de grafische kaart; ergens anders de processor.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEMAAKT, HIER, bewaar, lees, versies } from './bron.mjs';

const REPO = 'https://github.com/Stability-AI/stable-audio-3', VERSIE = '4007b6f2987bcb760626c2b4ae3e3541753984e9';   // vast, zodat een update niets stukmaakt
const CACHE = join(HIER, '..', '.cache', 'stable-audio-3'), MAC = process.platform === 'darwin' && process.arch === 'arm64';
const MODEL = process.env.YSMUND_SA3 || join(CACHE, 'optimized', MAC ? 'mlx' : 'tflite');
const PAD = { ...process.env, PATH: `${join(homedir(), '.local', 'bin')}:${process.env.PATH}` };

function draai(cmd, args, { cwd, log = () => {} } = {}) {
  return new Promise((goed, fout) => {
    const p = spawn(cmd, args, { cwd, env: PAD, stdio: ['ignore', 'pipe', 'pipe'] }); let uit = '', alles = '';
    const lees = (d) => { alles = (alles + d).slice(-4000); for (const r of String(d).split(/[\r\n]+/)) if (r.trim()) log(r.replace(/\x1b\[[0-9;]*m/g, '').trim().slice(0, 200)); };
    p.stdout.on('data', (d) => { uit += d; lees(d); }); p.stderr.on('data', lees); p.on('error', (e) => fout(new Error(`${cmd} start niet: ${e.message}`)));
    p.on('close', (c) => (c ? fout(new Error(`${cmd.split('/').pop()} stopte met fout ${c}.\n${alles.trim().split('\n').slice(-6).join('\n')}`)) : goed(uit.trim())));
  });
}
export async function klaarzetten(log = () => {}) {
  // Klaar is klaar als Python daar echt start en uv er is; anders zet install.sh terug wat mist (het model blijft bewaard).
  const werkt = (cmd) => draai(cmd, ['--version']).then(() => true, () => false);
  if (existsSync(join(MODEL, '.venv')) && await werkt(join(MODEL, '.venv', 'bin', 'python')) && (process.env.YSMUND_SA3 || await werkt('uv'))) return;
  if (process.platform === 'win32') throw new Error('Op Windows werkt dit nog niet. Gebruik de knop in GitHub (zie soundwork/README.md).');
  if (!existsSync(join(CACHE, '.git'))) {
    log('Stable Audio ophalen…'); mkdirSync(CACHE, { recursive: true }); await draai('git', ['init', '-q'], { cwd: CACHE }); await draai('git', ['remote', 'add', 'origin', REPO], { cwd: CACHE });
  }
  await draai('git', ['fetch', '-q', '--depth', '1', 'origin', VERSIE], { cwd: CACHE, log }); await draai('git', ['checkout', '-q', '-f', VERSIE], { cwd: CACHE, log });
  log('Installeren en het model ophalen (ongeveer 1,2 GB, alleen de eerste keer)…');
  try { await draai('bash', ['./install.sh', '-y', '--download', 'sm-sfx'], { cwd: MODEL, log }); } catch (e) { rmSync(join(MODEL, '.venv'), { recursive: true, force: true }); throw e; }   // een volgende keer opnieuw
}
export async function maak(id, aantal, log = () => {}) {
  const g = lees().find((x) => x.id === id); if (!g) throw new Error(`Onbekend geluid: ${id}`);
  await klaarzetten(log); mkdirSync(GEMAAKT, { recursive: true });
  const rond = g.soort === 'lang', lang = rond ? g.sec + 2 : Math.max(2, Math.ceil(g.sec + 1)), nieuw = []; let mis = null;
  for (let i = 0; i < aantal; i++) {
    const seed = Math.floor(Math.random() * 1e6), f = `${id}-${String(seed).padStart(6, '0')}.mp3`, ruw = join(tmpdir(), `ysmund-${process.pid}-${f}.wav`);
    try {
      log(`${id}: versie ${i + 1} van ${aantal}`);
      await draai('bash', ['./sa3', '--prompt', g.prompt, '--dit', 'sm-sfx', '--decoder', 'same-s', '--seconds', String(lang), '--seed', String(seed), '--out', ruw], { cwd: MODEL, log });
      const sec = await draai(join(MODEL, '.venv', 'bin', 'python'), [join(HIER, 'bewerk.py'), ruw, join(GEMAAKT, f), String(g.sec), ...(rond ? ['--rond'] : [])]);
      const v = versies(), rij = { f, seed, sec: +sec, op: new Date().toISOString().slice(0, 10), opdracht: g.opdracht, keur: '' }; (v[id] = v[id] || []).push(rij); bewaar(v); nieuw.push(rij);
    } catch (e) { mis = e; log(`Mislukt: ${e.message}`); } finally { rmSync(ruw, { force: true }); }
  }
  if (!nieuw.length && mis) throw mis;
  return nieuw;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), k = a.indexOf('--aantal'), aantal = k > -1 ? +a.splice(k, 2)[1] : 3, bekend = new Set(lees().map((g) => g.id)), fout = a.filter((x) => !bekend.has(x));
  if (!a.length || fout.length || !(aantal >= 1 && aantal <= 8)) { console.error(fout.length ? 'Staat niet in de lijst: ' + fout.join(', ') : 'Gebruik: node soundwork/maak.mjs <id> [<id> …] [--aantal 3]'); process.exit(1); }
  let mis = 0; for (const id of a) { const t = Date.now(); try { const n = await maak(id, aantal, console.log); console.log(`✓ ${id}: ${n.length} versies in ${Math.round((Date.now() - t) / 1000)} seconden`); } catch (e) { mis++; console.error(`✗ ${id}: ${e.message}`); } }
  process.exit(mis === a.length ? 1 : 0);
}

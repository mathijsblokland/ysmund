// De geluidsstudio: de bibliotheek op je eigen computer, met knoppen die echt geluiden maken.
//   npm run studio      en open http://localhost:8123
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEMAAKT, HIER, bewaar, lees, pagina, versies } from './bron.mjs';
import { maak } from './maak.mjs';

const POORT = +process.env.PORT || 8123, ROOT = join(HIER, '..');
const rij = []; let bezig = null, regel = '', fout = '';
async function werk() {
  if (bezig) return;
  while (rij.length) { bezig = rij.shift(); fout = ''; try { await maak(bezig.id, bezig.aantal, (r) => { regel = r; }); } catch (e) { fout = `${bezig.id}: ${e.message}`; console.error(fout); } }
  bezig = null; regel = '';
}
const status = () => ({ studio: true, bezig: bezig && bezig.id, rij: rij.map((x) => x.id), regel, fout });
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
// Alleen de map met gemaakte geluiden gaat mee; ander werk in de projectmap blijft zoals het is.
function naarPr() {
  if (bezig || rij.length) throw new Error('Wacht tot alles klaar is.');
  if (!git('status', '--porcelain', '--', 'soundwork/gemaakt')) throw new Error('Er zijn geen nieuwe geluiden of oordelen.');
  let tak = git('rev-parse', '--abbrev-ref', 'HEAD'); if (!tak.startsWith('geluid/')) { tak = 'geluid/' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ''); git('switch', '-c', tak); }
  git('add', '--', 'soundwork/gemaakt'); git('commit', '-m', 'Nieuwe geluiden uit de studio', '--', 'soundwork/gemaakt'); git('push', '-u', 'origin', tak);
  const web = git('remote', 'get-url', 'origin').replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '');
  try { return execFileSync('gh', ['pr', 'create', '--base', 'develop', '--head', tak, '--title', 'Nieuwe geluiden uit de studio', '--body', 'Gemaakt met Stable Audio 3 in de geluidsstudio. Beluister ze na het samenvoegen in de geluidsbibliotheek.'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
  catch { return `${web}/compare/develop...${tak}?expand=1`; }      // zonder GitHub CLI, of er is al een PR
}
const api = {
  'POST /api/maak': (b) => { const n = Math.min(8, Math.max(1, Math.floor(+b.aantal) || 3)), ids = [].concat(b.id).filter((id) => lees().some((g) => g.id === id)); if (!ids.length) throw new Error('Onbekend geluid'); for (const id of ids) if (!rij.some((x) => x.id === id)) rij.push({ id, aantal: n }); werk(); return status(); },
  'POST /api/keur': (b) => { const v = versies(), r = (v[b.id] || []).find((x) => x.f === b.f); if (!r || !['goed', 'anders', ''].includes(b.keur)) throw new Error('Onbekende versie'); r.keur = b.keur; bewaar(v); return r; },
  'POST /api/weg': (b) => { const v = versies(), i = (v[b.id] || []).findIndex((x) => x.f === b.f); if (i < 0) throw new Error('Onbekende versie'); rmSync(join(GEMAAKT, v[b.id][i].f), { force: true }); v[b.id].splice(i, 1); bewaar(v); return {}; },
  'POST /api/stop': () => { rij.length = 0; return status(); },
  'POST /api/pr': () => ({ url: naarPr() }),
  'GET /api/status': status,
  'GET /data.json': pagina,
};
export const server = createServer(async (vraag, antw) => {
  const stuur = (code, soort, inhoud) => { antw.writeHead(code, { 'Content-Type': soort, 'Cache-Control': 'no-store' }); antw.end(inhoud); };
  // Alleen deze computer: een andere website mag de knoppen niet bedienen.
  const host = String(vraag.headers.host || ''), van = vraag.headers.origin;
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host) || (van && van !== 'http://' + host)) return stuur(403, 'text/plain', 'Alleen op deze computer');
  const pad = new URL(vraag.url, 'http://x').pathname, doe = api[vraag.method + ' ' + pad];
  try {
    if (doe) { let t = ''; for await (const d of vraag) { t += d; if (t.length > 1e5) throw new Error('Te groot'); } return stuur(200, 'application/json', JSON.stringify(doe(t ? JSON.parse(t) : {}))); }
    if (pad === '/') return stuur(200, 'text/html; charset=utf-8', readFileSync(join(HIER, 'bibliotheek.html')));
    const m = pad.match(/^\/(proef|gemaakt)\/([a-z0-9_-]+\.mp3)$/), f = m && join(m[1] === 'proef' ? join(HIER, 'proef') : GEMAAKT, m[2]);
    return f && existsSync(f) ? stuur(200, 'audio/mpeg', readFileSync(f)) : stuur(404, 'text/plain', 'Niet gevonden');
  } catch (e) { stuur(400, 'application/json', JSON.stringify({ fout: String(e.stderr || e.message) })); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Poort ${POORT} is al bezet. Staat de studio al open?` : e.message); process.exit(1); });
  server.listen(POORT, '127.0.0.1', () => { const u = `http://localhost:${POORT}`; console.log(`De geluidsstudio staat klaar: ${u}\nStoppen: Ctrl-C`); if (process.platform === 'darwin' && !process.env.CI) try { execFileSync('open', [u]); } catch {} });
}

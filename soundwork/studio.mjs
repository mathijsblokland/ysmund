// De geluidsstudio: een editor op je eigen computer.   npm run studio   →   http://localhost:8123
// Bronnen (proefmix, ElevenLabs, eigen bestand) → stapelen en warmer maken → goedkeuren → in één keer naar een PR.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HIER, MASTER, MAX, PROEF, ROOT, WERK, alles, bewaar, master, staat } from './bron.mjs';
import { maak, overzicht, zetLimiet, zetSleutel } from './elevenlabs.mjs';

const POORT = +process.env.PORT || 8123;
const run = (cmd, a, cwd = ROOT) => execFileSync(cmd, a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const ken = (id) => { const g = alles().find((x) => x.id === id); if (!g) throw new Error('Onbekend geluid'); return g; };
const pas = (id, f) => { ken(id); const s = staat(), g = (s.geluiden[id] = { bronnen: [], ...s.geluiden[id] }); f(g); bewaar(s); return g; };
const isMp3 = (b) => b.length > 500 && (b.subarray(0, 3).toString() === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)), isWav = (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WAVE', isM4a = (b) => b.subarray(4, 8).toString() === 'ftyp';
function nieuweBron(id, geluid, ext, meer) {
  mkdirSync(join(WERK, 'bron'), { recursive: true }); let n = 1; while (['mp3', 'wav', 'm4a'].some((e) => existsSync(join(WERK, 'bron', `${id}-${n}.${e}`)))) n++;
  const f = `${id}-${n}.${ext}`; writeFileSync(join(WERK, 'bron', f), geluid); const b = { f, op: new Date().toLocaleDateString('sv'), ...meer }; pas(id, (g) => g.bronnen.push(b)); return b;
}
// Goedgekeurde geluiden naar een PR, in een tijdelijke kopie van develop. Je eigen map en branch blijven zoals ze zijn.
function naarPr() {
  const klaar = alles().filter((g) => g.goed && !g.goed.pr); if (!klaar.length) throw new Error('Er zijn geen nieuwe goedgekeurde geluiden.');
  const map = mkdtempSync(join(tmpdir(), 'ysmund-pr-')), tak = 'geluid/' + new Date().toISOString().slice(0, 19).replace(/[-:T]/g, ''); let url;
  run('git', ['fetch', 'origin', '+develop:refs/remotes/origin/develop']); run('git', ['worktree', 'add', '-b', tak, map, 'origin/develop']);
  try {
    const lijst = join(map, 'sounds', 'index.json'); mkdirSync(join(map, 'sounds'), { recursive: true }); const d = existsSync(lijst) ? JSON.parse(readFileSync(lijst, 'utf8')) : {};
    for (const g of klaar) { copyFileSync(join(WERK, 'klaar', g.id + '.mp3'), join(map, 'sounds', g.id + '.mp3')); d[g.id] = { waar: g.waar, sec: g.goed.sec, bronnen: g.goed.bronnen, ...(g.goed.gratis ? { gratisPlan: true } : {}) }; }
    writeFileSync(lijst, JSON.stringify(Object.fromEntries(Object.entries(d).sort()), null, 1) + '\n');
    run('git', ['add', 'sounds'], map); if (!run('git', ['status', '--porcelain'], map)) throw new Error('Deze geluiden staan al zo in develop.');
    run('git', ['commit', '-m', `Geluid: ${klaar.length === 1 ? klaar[0].id : klaar.length + ' geluiden'} goedgekeurd`], map); run('git', ['push', '-u', 'origin', tak], map);
    const gratis = klaar.filter((g) => g.goed.gratis), tekst = `Goedgekeurd in de geluidsstudio.\n\n${klaar.map((g) => `- **${g.waar}** (\`${g.id}\`)`).join('\n')}${gratis.length ? `\n\n**Let op:** gemaakt met het gratis plan van ElevenLabs, dus niet voor een spel dat je verkoopt: ${gratis.map((g) => `\`${g.id}\``).join(', ')}.` : ''}\n`;
    try { url = run('gh', ['pr', 'create', '--base', 'develop', '--head', tak, '--title', `Geluid: ${klaar.length === 1 ? klaar[0].waar : klaar.length + ' geluiden'}`, '--body', tekst], map); }
    catch { url = `${run('git', ['remote', 'get-url', 'origin']).replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '')}/compare/develop...${tak}?expand=1`; }   // zonder GitHub CLI maak je hem af op de site
  } finally { try { run('git', ['worktree', 'remove', '--force', map]); } catch {} rmSync(map, { recursive: true, force: true }); if (!url) try { run('git', ['branch', '-D', tak]); } catch {} }
  for (const g of klaar) pas(g.id, (x) => { x.goed.pr = url; }); return { url };
}
const api = {
  'GET /api/lijst': () => ({ geluiden: alles(), master: master(), standaard: MASTER, max: MAX }),
  'POST /api/master': (b) => { const s = staat(); s.master = {}; for (const k in MASTER) if (typeof b[k] === 'string' && b[k].trim() !== MASTER[k]) s.master[k] = b[k].trim().slice(0, 300); bewaar(s); return { master: master() }; },
  'GET /api/account': overzicht,
  'POST /api/sleutel': async (b) => { await zetSleutel(String(b.sleutel || '').trim()); return overzicht(); },
  'POST /api/limiet': (b) => { zetLimiet(b.limiet); return overzicht(); },
  'POST /api/maak': async (b) => { const g = ken(b.id), r = await maak(b); const bron = nieuweBron(g.id, r.geluid, 'mp3', { soort: 'elevenlabs', tekst: String(b.tekst).trim(), sec: +b.sec, kost: r.kost, plan: r.plan }); return { bron, account: await overzicht() }; },
  'POST /api/invoer': (b) => { ken(b.id); const d = Buffer.from(String(b.data || ''), 'base64'), ext = isWav(d) ? 'wav' : isMp3(d) ? 'mp3' : isM4a(d) ? 'm4a' : ''; if (!ext) throw new Error('Kies een MP3, WAV of M4A.'); return nieuweBron(b.id, d, ext, { soort: 'bestand', naam: String(b.naam || '').slice(0, 80) }); },
  'POST /api/bewaar': (b) => pas(b.id, (g) => { if (b.mix) g.mix = b.mix; if (typeof b.tekst === 'string') { if (g.tekst && g.v !== 2) g.oud = g.tekst; g.tekst = b.tekst.slice(0, 2000); g.v = 2; } }),
  'POST /api/weg': (b) => pas(b.id, (g) => { const i = g.bronnen.findIndex((x) => x.f === b.f); if (i < 0) throw new Error('Onbekende bron'); rmSync(join(WERK, 'bron', g.bronnen[i].f), { force: true }); g.bronnen.splice(i, 1); if (g.mix) g.mix.lagen = g.mix.lagen.filter((l) => l.src !== 'bron/' + b.f); }),
  'POST /api/goed': (b) => {
    const g = ken(b.id), d = Buffer.from(String(b.data || ''), 'base64'); if (!isMp3(d)) throw new Error('Dit is geen MP3.');
    const gebruikt = (b.mix.lagen || []).map((l) => (l.src === 'proef/' + g.id + '.mp3' ? { soort: 'proefmix' } : g.bronnen.find((x) => 'bron/' + x.f === l.src))).filter(Boolean); if (!gebruikt.length) throw new Error('Kies eerst een bron.');
    mkdirSync(join(WERK, 'klaar'), { recursive: true }); writeFileSync(join(WERK, 'klaar', g.id + '.mp3'), d);
    return pas(g.id, (x) => { x.mix = b.mix; x.goed = { sec: +b.sec, op: new Date().toLocaleDateString('sv'), bronnen: gebruikt.map(({ soort, tekst, naam }) => ({ soort, ...(tekst ? { tekst } : {}), ...(naam ? { naam } : {}) })), gratis: gebruikt.some((x) => x.soort === 'elevenlabs' && /^(free|)$/.test(x.plan)) }; });
  },
  'POST /api/terug': (b) => pas(b.id, (g) => { delete g.goed; rmSync(join(WERK, 'klaar', b.id + '.mp3'), { force: true }); }),
  'POST /api/eigen': (b) => { const id = String(b.id || ''), sec = +b.sec; if (!/^[a-z][a-z0-9_]{2,40}$/.test(id)) throw new Error('Gebruik voor de naam kleine letters, cijfers en _.'); if (alles().some((g) => g.id === id)) throw new Error('Deze naam bestaat al.'); if (!b.waar || !(sec >= 0.3 && sec <= 30)) throw new Error('Vul in waar het geluid voor is en hoe lang het duurt.'); const s = staat(); s.eigen.push({ nr: 0, id, groep: 'Eigen geluiden', waar: String(b.waar).slice(0, 80), moment: '', sec, soort: id.startsWith('amb_') ? 'lang' : 'kort', opdracht: '' }); bewaar(s); return {}; },
  'POST /api/pr': naarPr,
};
const SOORT = { mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4' };
export const server = createServer(async (vraag, antw) => {
  const stuur = (code, soort, inhoud) => { antw.writeHead(code, { 'Content-Type': soort, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); antw.end(inhoud); };
  // Alleen deze computer: een andere website mag de knoppen niet bedienen of je credits gebruiken.
  const host = String(vraag.headers.host || ''), van = vraag.headers.origin;
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host) || (van && van !== 'http://' + host) || (vraag.method === 'POST' && !/^application\/json/.test(vraag.headers['content-type'] || ''))) return stuur(403, 'text/plain', 'Alleen op deze computer');
  const pad = new URL(vraag.url, 'http://x').pathname, doe = api[vraag.method + ' ' + pad];
  try {
    if (doe) { const d = []; let n = 0; for await (const x of vraag) { d.push(x); if ((n += x.length) > 4e7) throw new Error('Dit bestand is te groot (hoogstens 25 MB).'); } return stuur(200, 'application/json', JSON.stringify((await doe(n ? JSON.parse(Buffer.concat(d)) : {})) ?? {})); }
    if (pad === '/') return stuur(200, 'text/html; charset=utf-8', readFileSync(join(HIER, 'studio.html')));
    if (pad === '/lame.js') return stuur(200, 'text/javascript', readFileSync(join(HIER, 'vendor', 'lamejs.iife.js')));
    const m = pad.match(/^\/(proef|bron|klaar)\/([a-z0-9_-]+\.(mp3|wav|m4a))$/), f = m && join(m[1] === 'proef' ? PROEF : join(WERK, m[1]), m[2]);
    return f && existsSync(f) ? stuur(200, SOORT[m[3]], readFileSync(f)) : stuur(404, 'text/plain', 'Niet gevonden');
  } catch (e) { stuur(400, 'application/json', JSON.stringify({ fout: String(e.stderr || e.message).trim().slice(0, 600) })); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Poort ${POORT} is al bezet. Staat de studio al open? Kijk op http://localhost:${POORT}` : e.message); process.exit(1); });
  server.listen(POORT, '127.0.0.1', () => { const u = `http://localhost:${POORT}`; console.log(`De geluidsstudio staat klaar: ${u}\nStoppen: Ctrl-C`); if (process.platform === 'darwin' && !process.env.CI) try { execFileSync('open', [u]); } catch {} });
}

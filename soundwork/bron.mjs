// Leest de productielijst en wat er al gemaakt is. Alle andere scripts gebruiken dit.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HIER = dirname(fileURLToPath(import.meta.url));
export const GEMAAKT = process.env.YSMUND_GEMAAKT || join(HIER, 'gemaakt');
const INDEX = join(GEMAAKT, 'index.json');

// De vaste stijl, om elke opdracht heen. "TrackType: SFX" is een label dat Stable Audio kent.
export const STIJL = {
  kort: ['TrackType: SFX. ', '. A single short sound. Natural foley recording of real objects, close microphone, dry room, high quality.'],
  stem: ['TrackType: SFX. ', '. A single short human voice, wordless. Natural recording, close microphone, dry room, realistic, high quality.'],
  lang: ['TrackType: SFX. ', '. Steady continuous background ambience. Natural field recording, realistic, high quality.'],
};

export function lees() {
  const rijen = []; let groep = '';
  for (const r of readFileSync(join(HIER, 'geluidsproductie.md'), 'utf8').split(/\r?\n/)) {
    const kop = r.match(/^## (.+?) \(\d+\)$/); if (kop) { groep = kop[1]; continue; }
    const m = r.match(/^\| (\d+) \| `([a-z0-9_]+)` \| (.+?) \| ([\d.]+) \| (.+?) \|$/); if (!m) continue;
    const [, nr, id, waar, sec, opdracht] = m, soort = id.startsWith('amb_') ? 'lang' : /^foe_(man|woman|lamplighter)_/.test(id) ? 'stem' : 'kort', [voor, na] = STIJL[soort];
    rijen.push({ nr: +nr, id, groep, waar, sec: +sec, opdracht, soort, prompt: voor + opdracht.replace(/\.$/, '') + na });
  }
  return rijen;
}
export const versies = () => (existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : {});
export function bewaar(v) {
  mkdirSync(GEMAAKT, { recursive: true });
  writeFileSync(INDEX, JSON.stringify(Object.fromEntries(Object.keys(v).filter((k) => v[k].length).sort().map((k) => [k, v[k]])), null, 1) + '\n');
}
// Alles wat de pagina moet weten.
export function pagina() {
  const v = versies(), proef = new Set(readdirSync(join(HIER, 'proef')).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
  return { geluiden: lees().map((g) => ({ ...g, proef: proef.has(g.id), versies: v[g.id] || [] })) };
}
// De openbare bibliotheek, naast het spel: node soundwork/bron.mjs --publish <map>
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--publish') {
  const naar = process.argv[3]; if (!naar) throw new Error('Geef een doelmap');
  for (const d of ['', 'proef', 'gemaakt']) mkdirSync(join(naar, d), { recursive: true });
  copyFileSync(join(HIER, 'bibliotheek.html'), join(naar, 'index.html')); writeFileSync(join(naar, 'data.json'), JSON.stringify(pagina()));
  let n = 0; for (const [d, van] of [['proef', join(HIER, 'proef')], ['gemaakt', GEMAAKT]]) for (const f of existsSync(van) ? readdirSync(van) : []) if (f.endsWith('.mp3')) { copyFileSync(join(van, f), join(naar, d, f)); n++; }
  console.log(`Geluidsbibliotheek: ${lees().length} opdrachten, ${n} geluiden.`);
}

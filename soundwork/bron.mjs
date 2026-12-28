// Leest de productielijst en bewaart wat je in de studio maakt. Alles in werk/ blijft op deze computer (staat in .gitignore).
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HIER = dirname(fileURLToPath(import.meta.url)), ROOT = process.env.YSMUND_REPO || join(HIER, '..');
export const WERK = process.env.YSMUND_WERK || join(HIER, 'werk'), PROEF = join(HIER, 'proef');

// De vaste stijl, achter elke opdracht. Je kunt hem per geluid aanpassen in de studio.
export const STIJL = {
  kort: 'Full, warm and heavy, with body and weight. Real wood, leather, iron and snow, recorded up close in a cold medieval world. One single sound.',
  stem: 'One short wordless human sound. Full and close, realistic, breath and chest audible, in a cold medieval world.',
  lang: 'Deep, warm and full background ambience of a cold medieval world. Steady and seamless.',
};
export function lees() {
  const rijen = []; let groep = '';
  for (const r of readFileSync(join(HIER, 'geluidsproductie.md'), 'utf8').split(/\r?\n/)) {
    const kop = r.match(/^## (.+?) \(\d+\)$/); if (kop) { groep = kop[1]; continue; }
    const m = r.match(/^\| (\d+) \| `([a-z0-9_]+)` \| (.+?) \| ([\d.]+) \| (.+?) \|$/); if (!m) continue;
    const [, nr, id, waar, sec, opdracht] = m, soort = id.startsWith('amb_') ? 'lang' : /^foe_(man|woman|lamplighter)_/.test(id) ? 'stem' : 'kort';
    rijen.push({ nr: +nr, id, groep, waar, sec: +sec, soort, opdracht: `${opdracht.replace(/\.$/, '')}. ${STIJL[soort]}` });
  }
  return rijen;
}
const json = (f, leeg) => { const p = join(WERK, f); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : leeg; };
const schrijf = (f, d) => { mkdirSync(WERK, { recursive: true }); const p = join(WERK, f); writeFileSync(p + '.nieuw', JSON.stringify(d, null, 1)); renameSync(p + '.nieuw', p); };   // nooit een half bestand
export const staat = () => ({ eigen: [], geluiden: {}, ...json('index.json', {}) }), bewaar = (d) => schrijf('index.json', d);
export const kosten = () => ({ dag: {}, limiet: 1000, ...json('kosten.json', {}) }), bewaarKosten = (d) => schrijf('kosten.json', d);
export function alles() {
  const s = staat(), proef = new Set(readdirSync(PROEF).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
  return [...lees(), ...s.eigen].map((g) => ({ ...g, proef: proef.has(g.id), bronnen: [], ...s.geluiden[g.id] }));
}

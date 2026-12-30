// Leest de productielijst en bewaart wat je in de studio maakt. Alles in werk/ blijft op deze computer (staat in .gitignore).
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HIER = dirname(fileURLToPath(import.meta.url)), ROOT = process.env.YSMUND_REPO || join(HIER, '..');
export const WERK = process.env.YSMUND_WERK || join(HIER, 'werk'), PROEF = join(HIER, 'proef');

// De masterprompt: gaat achter elke opdracht aan. "wereld" vertelt voor welk spel het is, de andere regel hoort bij de soort.
// ElevenLabs neemt hoogstens 450 tekens aan, dus kort en alleen wat je wél wilt horen. In de studio pas je hem aan.
export const MASTER = {
  wereld: 'Premium sound design for a magical fantasy adventure game, set in a frozen medieval harbour full of old legends. Rich, organic, cinematic.',
  kort: 'Full-bodied, tactile, clean one-shot.',
  magie: 'Enchanting, magical, polished one-shot.',
  stem: 'Expressive wordless human performance, close and real.',
  wezen: 'Believable fantasy creature, powerful, close one-shot.',
  lang: 'Immersive, warm, steady ambience loop.',
};
export const MAX = 450;
export function lees() {
  const rijen = []; let groep = '';
  for (const r of readFileSync(join(HIER, 'geluidsproductie.md'), 'utf8').split(/\r?\n/)) {
    const kop = r.match(/^## (.+?) \(\d+\)$/); if (kop) { groep = kop[1]; continue; }
    const m = r.match(/^\| (\d+) \| `([a-z0-9_]+)` \| (.+?) \| (.+?) \| (kort|magie|stem|wezen|lang) \| ([\d.]+) \| (.+?) \|$/); if (!m) continue;
    const [, nr, id, waar, moment, soort, sec, opdracht] = m; rijen.push({ nr: +nr, id, groep, waar, moment, soort, sec: +sec, opdracht });
  }
  return rijen;
}
const json = (f, leeg) => { const p = join(WERK, f); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : leeg; };
const schrijf = (f, d) => { mkdirSync(WERK, { recursive: true }); const p = join(WERK, f); writeFileSync(p + '.nieuw', JSON.stringify(d, null, 1)); renameSync(p + '.nieuw', p); };   // nooit een half bestand
export const staat = () => ({ eigen: [], geluiden: {}, ...json('index.json', {}) }), bewaar = (d) => schrijf('index.json', d);
export const kosten = () => ({ dag: {}, limiet: 1000, ...json('kosten.json', {}) }), bewaarKosten = (d) => schrijf('kosten.json', d);
export const master = () => ({ ...MASTER, ...staat().master });
export function alles() {
  const s = staat(), proef = new Set(readdirSync(PROEF).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
  return [...lees(), ...s.eigen].map((g) => {
    const w = { ...s.geluiden[g.id] }; if (w.tekst && w.v !== 2) { w.oud = w.tekst; delete w.tekst; }     // een tekst van vóór de nieuwe opdrachten blijft bewaard, maar niet voorgekozen
    return { ...g, proef: proef.has(g.id), bronnen: [], ...w };
  });
}

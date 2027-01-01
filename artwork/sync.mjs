import { loadSources } from './sources.mjs';
// Rebuild the portable book from the Markdown sources. No server or packages required.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const file = (name) => new URL(name, import.meta.url);
const read = (name) => readFileSync(file(name), 'utf8').replace(/\r\n/g, '\n');
const master = read('masterprompt.md').trim();
const { rows, save } = loadSources();
const book = read('promptboek.html');
const states = ['Te maken', 'Gemaakt', 'Goedgekeurd', 'In de game', 'Te herzien', 'Ter beoordeling', 'Vervallen'];
const entries = [];
const [mode, path] = process.argv.slice(2);
assert(
  !mode || mode === '--check' || (['--status', '--publish'].includes(mode) && path),
  'Gebruik node artwork/sync.mjs [--check | --status bestand.json | --publish doelmap]',
);

for (const { nr, prio, f, kind, ratio: ar, state, links, title, px, brief, name, index, rev } of rows) {
  const n = Number(nr);
  const p = Number(prio.slice(1));
  assert(states.includes(state), 'Onbekende status ' + f);
  const refs =
    links === '—'
      ? []
      : links
          .split(', ')
          .map(Number)
          .map((num) => {
            const target = entries[num - 1];
            assert(target && brief.includes(target.f), 'Controleer referentie ' + num + ' bij ' + f);
            return { num, f: target.f };
          });
  const use =
    kind === 'Portret' || kind === 'Speelkaart' ? 'Later' : 'Beschikbaar';
  entries.push({ n, p, f, title, kind, ar, px, state, refs, use, brief, name, index, rev: rev.map(({ at, ...r }) => r) });
}
function revision() {
  const values = entries.map(({ index, ...row }) => row);
  return createHash('sha256')
    .update(JSON.stringify([master, values]))
    .digest('hex')
    .slice(0, 16);
}

// Refuse stale snapshots so another contributor's status changes cannot be lost.
if (mode === '--status') {
  const update = JSON.parse(readFileSync(path, 'utf8'));
  assert(
    update.book === 'Ysmund artwork' && update.revision === revision(),
    'Andere bronversie. Vergelijk de gewijzigde rijen handmatig met develop.',
  );
  for (const row of entries) {
    const value = update.status?.[row.f];
    assert(states.includes(value), 'Ongeldige of ontbrekende status ' + row.f);
    if (row.state === value) continue;
    console.log(row.f, row.state, '→', value);
    row.state = value;
  }
}

// Read the same mapping as the game, independently of the local status selector.
const published = mode === '--publish';
const images = read('../data/images.js').match(/window\.IMAGES\s*=\s*\{([^}]*)\}/);
assert(images, 'window.IMAGES ontbreekt');
const paths = new Map();
for (const [, id, src] of images[1].replace(/\/\/[^\n]*/g, '').matchAll(
  /(?:^|,)\s*['"]?([\w-]+)['"]?\s*:\s*['"](images\/[\w./-]+\.(?:png|webp))['"]/g,
)) {
  assert(!src.includes('..'), 'Ongeldig pad ' + src);
  paths.set(id, src);
}
// The app icon is not a game picture: it lives in app/ (and its sizes in icons/), not in data/images.js.
if (!paths.has('app_icon') && existsSync(file('../app/app_icon.png'))) paths.set('app_icon', 'app/app_icon.png');
const assets = {};
const proposals = {};
for (const { f, state } of entries) {
  const id = f.slice(0, -4);
  const src = paths.get(id);
  if (src) {
    assert(existsSync(file('../' + src)), 'Ontbrekend spelbestand ' + src);
    assets[f] = (published ? '../develop/' : '../') + src;
  }
  if (state === 'Ter beoordeling' || (!src && ['Gemaakt', 'Goedgekeurd'].includes(state))) {
    // Only copy deliberately shared previews for listed work. Never publish the whole folder.
    const preview = 'previews/' + id + '.webp';
    if (!existsSync(file(preview))) continue;
    if (src) proposals[f] = preview;
    else assets[f] = preview;
    if (published) {
      mkdirSync(join(path, 'previews'), { recursive: true });
      copyFileSync(file(preview), join(path, preview));
    }
  }
}

for (const { f, state, rev } of entries) if (state === 'Te herzien' && !rev.some(r => !r.done)) console.warn('Let op: ' + f + ' staat op Te herzien, maar heeft geen open rij in herzieningen.md.');

const js = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const markers = /^\/\/ BEGIN synchronisatie\n[\s\S]*?^\/\/ END synchronisatie$/m;
assert(markers.test(book), 'Geen synchronisatieblok in promptboek.html');
const output = book.replace(markers, () =>
  [
    '// BEGIN synchronisatie',
    'const published = ' + published + ';',
    'const assets = ' + js(assets) + ';',
    'const proposals = ' + js(proposals) + ';',
    'const revision = ' + js(revision()) + ';',
    'const master = ' + js(master) + ';',
    'const data = [',
    ...entries.map(({ index, ...row }) => '  ' + js(published ? { ...row, line: index + 1 } : row) + ','),
    '];',
    '// END synchronisatie',
  ].join('\n'),
);
if (published) {
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, 'index.html'), output);
} else if (mode === '--check') {
  assert(output === book, 'Draai node artwork/sync.mjs om het promptboek bij te werken');
} else {
  if (mode === '--status') save(new Map(entries.map(row => [row.f, row.state])));
  if (output !== book) writeFileSync(file('promptboek.html'), output);
}
console.log(
  entries.length,
  'opdrachten,',
  entries.reduce((n, r) => n + r.refs.length, 0),
  'verwijzingen.',
);

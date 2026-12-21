// Rebuild the portable book from the Markdown sources. No server or packages required.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const file = (name) => new URL(name, import.meta.url);
const read = (name) => readFileSync(file(name), 'utf8').replace(/\r\n/g, '\n');
const master = read('masterprompt.md').trim();
const original = read('beeldproductie.md');
const book = read('promptboek.html');
const states = ['Te maken', 'Gemaakt', 'Goedgekeurd', 'In de game'];
const lines = original.split('\n');
const entries = [];
const parts = [
  ...original.matchAll(
    /^### (\d+) · (.+)\n\n(.+?) · ([\d:]+) · (.+?) px aanbevolen\n\n```text\n([\s\S]*?)\n```/gm,
  ),
];
const [mode, path] = process.argv.slice(2);
assert(
  !mode || mode === '--check' || (['--status', '--publish'].includes(mode) && path),
  'Gebruik node artwork/sync.mjs [--check | --status bestand.json | --publish doelmap]',
);

for (const [index, line] of lines.entries()) {
  if (!/^\| \d+ \| P\d+ \|/.test(line)) continue;
  const [nr, priority, source, kind, ar, state, links] = line
    .split('|')
    .slice(1, -1)
    .map((s) => s.trim());
  const n = Number(nr);
  const p = Number(priority.slice(1));
  assert.equal(n, entries.length + 1, 'Controleer de nummervolgorde');
  assert.match(source, /^`[a-z0-9_]+\.png`$/);
  const f = source.slice(1, -1);
  assert(!entries.some((row) => row.f === f), 'Dubbele naam ' + f);
  assert(states.includes(state), 'Onbekende status ' + f);
  const [, number, title, type, ratio, px, brief] = parts[n - 1] || [];
  assert(number === nr && type === kind && ratio === ar, 'Opdracht en rij verschillen bij ' + f);
  assert(brief.startsWith(f + ' · ' + ar + ' · transparent PNG\n'), 'Controleer formaat ' + f);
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
    kind === 'Portret' || kind === 'Speelkaart' || (p === 4 && kind !== 'Voorwerp') ? 'Later' : 'Beschikbaar';
  entries.push({ n, p, f, title, kind, ar, px, state, refs, use, brief, index });
}
assert(
  entries.length &&
    parts.length === entries.length &&
    parts.length === original.split('```text\n').length - 1,
  'Er ontbreekt een tabelrij of opdracht',
);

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
    lines[row.index] = lines[row.index].replace('| ' + row.state + ' |', '| ' + value + ' |');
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
const assets = {};
for (const { f, state } of entries) {
  const id = f.slice(0, -4);
  const src = paths.get(id);
  if (src) {
    assert(existsSync(file('../' + src)), 'Ontbrekend spelbestand ' + src);
    assets[f] = (published ? '../develop/' : '../') + src;
  } else if (['Gemaakt', 'Goedgekeurd'].includes(state)) {
    // Only copy deliberately shared previews for listed work. Never publish the whole folder.
    const preview = 'previews/' + id + '.webp';
    if (!existsSync(file(preview))) continue;
    assets[f] = preview;
    if (published) {
      mkdirSync(join(path, 'previews'), { recursive: true });
      copyFileSync(file(preview), join(path, preview));
    }
  }
}

const js = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const markers = /^\/\/ BEGIN synchronisatie\n[\s\S]*?^\/\/ END synchronisatie$/m;
assert(markers.test(book), 'Geen synchronisatieblok in promptboek.html');
const output = book.replace(markers, () =>
  [
    '// BEGIN synchronisatie',
    'const published = ' + published + ';',
    'const assets = ' + js(assets) + ';',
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
  if (mode === '--status') writeFileSync(file('beeldproductie.md'), lines.join('\n'));
  if (output !== book) writeFileSync(file('promptboek.html'), output);
}
console.log(
  entries.length,
  'opdrachten,',
  entries.reduce((n, r) => n + r.refs.length, 0),
  'verwijzingen.',
);

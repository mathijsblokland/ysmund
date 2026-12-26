import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// The app icon, the event pictures and the round pictures on the map fill their canvas: opaque, no margin and no painted edge (see masterprompt.md, Output).
export const isEvent = f => /^event_/.test(f);
export const isPlace = f => /^place_/.test(f);     // the game cuts a circle out of it and draws the rim
export const isFull = f => isEvent(f) || isPlace(f);
export const formatOf = f => f === 'app_icon.png' ? 'square, NO transparency, full-bleed background' : isFull(f) ? 'opaque full-bleed PNG, no border' : 'transparent PNG';

export function loadSources() {
  const dir = new URL('./', import.meta.url);
  const names = ['beeldproductie.md', ...readdirSync(dir).filter(name => /^nieuwe-beelden-[\w.-]+\.md$/.test(name)).sort()];
  const rows = [];
  const files = new Map();
  for (const name of names) {
    const raw = readFileSync(new URL(name, dir), 'utf8').replace(/\r\n/g, '\n');
    const lines = raw.split('\n');
    files.set(name, lines);
    const parts = [...raw.matchAll(
      /^### (\d+) · (.+)\n\n(.+?) · ([\d:]+) · (.+?) px(?: aanbevolen)?\n\n```text\n([\s\S]*?)\n```/gm,
    )];
    const start = rows.length;
    for (const [index, line] of lines.entries()) {
      if (!/^\| \d+ \| P\d+ \|/.test(line)) continue;
      const [nr, prio, source, kind, ratio, state, links] = line.split('|').slice(1, -1).map(s => s.trim());
      assert.match(source, /^`[a-z0-9_]+\.png`$/);
      const f = source.slice(1, -1);
      const [, number, title, type, ar, px, brief] = parts[rows.length - start] || [];
      assert(number === nr && type === kind && ratio === ar, name + ': opdracht en rij verschillen bij ' + f);
      assert(brief.startsWith(f + ' · ' + ar + ' · ' + formatOf(f) + '\n'), 'Controleer formaat ' + f);
      rows.push({ nr, prio, f, kind, ratio, state, links, title, px, brief, name, index });
    }
    assert(parts.length && rows.length - start === parts.length &&
      parts.length === (raw.match(/^### \d+ · /gm) || []).length, 'Controleer tabel en opdrachten in ' + name);
  }
  rows.sort((a, b) => Number(a.nr) - Number(b.nr));
  const seen = new Set();
  rows.forEach(({ nr, f }, i) => {
    assert.equal(Number(nr), i + 1, 'Controleer de nummervolgorde bij ' + f);
    assert(!seen.has(f), 'Dubbele naam ' + f);
    seen.add(f);
  });

  function save(changes) {
    const changed = new Set();
    for (const { name, index, state, f } of rows) {
      if (!changes.has(f) || changes.get(f) === state) continue;
      const fields = files.get(name)[index].split('|');
      fields[6] = ' ' + changes.get(f) + ' ';
      files.get(name)[index] = fields.join('|');
      changed.add(name);
    }
    for (const name of changed) writeFileSync(new URL(name, dir), files.get(name).join('\n'));
    return [...changed].map(name => 'artwork/' + name);
  }
  return { rows, save };
}

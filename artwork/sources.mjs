import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// The app icon, the event pictures and the round pictures on the map fill their canvas: opaque, no margin and no painted edge (see masterprompt.md, Output).
export const isEvent = f => /^event_/.test(f);
export const isPlace = f => /^place_/.test(f);     // the game cuts a circle out of it and draws the rim
export const isFull = f => isEvent(f) || isPlace(f) || f === 'scene_blackout.png';   // the black-out fills the whole page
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

  // Every request to change a picture: when, why, and the day it was replaced ('' while it still has to be).
  const revFile = new URL('herzieningen.md', dir);
  const revLines = existsSync(revFile) ? readFileSync(revFile, 'utf8').replace(/\r\n/g, '\n').split('\n') : [];
  const byName = new Map(rows.map(row => [row.f, row]));
  const day = /^\d{4}-\d{2}-\d{2}$/;
  rows.forEach(row => { row.rev = []; });
  revLines.forEach((line, at) => {
    if (!/^\| \d/.test(line)) return;
    const cells = line.split('|').slice(1, -1).map(s => s.trim());
    const [date, name, how, why, done] = cells;
    const f = name?.replace(/`/g, '') + '.png';
    const where = 'herzieningen.md regel ' + (at + 1) + ': ';
    assert(cells.length === 5, where + 'verwacht vijf kolommen');
    assert(byName.has(f), where + 'onbekend beeld ' + name);
    assert(day.test(date) && (done === '—' || day.test(done)), where + 'schrijf datums als jjjj-mm-dd');
    assert(['Achtergrond', 'Opnieuw'].includes(how) && why, where + 'vul een reden in, en Achtergrond of Opnieuw');
    byName.get(f).rev.push({ date, how, why, done: done === '—' ? '' : done, at });
  });

  function save(changes, today = new Date().toLocaleDateString('sv-SE')) {
    const changed = new Set();
    for (const { name, index, state, f } of rows) {
      if (!changes.has(f) || changes.get(f) === state) continue;
      const fields = files.get(name)[index].split('|');
      fields[6] = ' ' + changes.get(f) + ' ';
      files.get(name)[index] = fields.join('|');
      changed.add(name);
    }
    // A picture that goes into the game closes its open requests.
    let closed = false;
    for (const { f, rev } of rows) if (changes.get(f) === 'In de game') for (const r of rev) if (!r.done) {
      revLines[r.at] = revLines[r.at].replace(/\| — \|\s*$/, '| ' + today + ' |');
      closed = true;
    }
    if (closed) writeFileSync(revFile, revLines.join('\n'));
    for (const name of changed) writeFileSync(new URL(name, dir), files.get(name).join('\n'));
    return [...changed, ...(closed ? ['herzieningen.md'] : [])].map(name => 'artwork/' + name);
  }
  return { rows, save };
}

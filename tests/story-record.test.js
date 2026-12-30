// Plays the recording of the story against the game: every scene, quest and fight must still do exactly the same.
// How it works and what to do when it fails: tests/story-record.js and docs/story-plan.md.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs');
const R = require('./story-record');
const rec = JSON.parse(fs.readFileSync(R.FILE, 'utf8')), st = R.stage(), parts = R.parts(st.w);
const HELP = 'Did you mean to change the story? Look at the changes with "npm run story-diff -- develop", then make the recording again with "npm run story-record".\nDid you only move or rebuild code? Then this is a mistake in the rebuilt story.';

test('the recording has every scene, quest and fight', () => {
  const now = parts.map(p => p.key), was = Object.keys(rec.parts);
  assert.deepEqual({ new: now.filter(k => !rec.parts[k]), gone: was.filter(k => !now.includes(k)) }, { new: [], gone: [] }, HELP);
});

const failed = (part, list) => {
  const { vary, codes, clicks } = rec.parts[part.key], bases = rec.bases[part.chapter]; let n = 0;
  part.pressed = R.pressedBy(clicks);
  for (const h of R.heroes(part.key, vary, bases, clicks)) { if (R.codeOf(R.play(st, part, R.heroJson(bases, h))) !== codes.slice(n * 8, ++n * 8)) { list.push(`${part.key}: something else happens for hero ${h.base + 1} with ${JSON.stringify(h.set).slice(0, 300)}`); return; } }
  if (codes.length !== n * 8) list.push(`${part.key}: the recording has ${codes.length / 8} heroes, the game ${n}`);
};
for (const chapter of Object.keys(st.w.CHAPTERS)) {
  const mine = parts.filter(p => p.chapter === chapter && rec.parts[p.key]), name = chapter === '1' ? 'chapter 1' : 'the open world with chapters 2 and 3';
  test(`the story of ${name} is the same as in the recording`, () => { const list = []; for (const p of mine) failed(p, list); assert.equal(list.length, 0, `${list.length} parts of the story changed:\n${list.slice(0, 12).join('\n')}\n\n${HELP}`); });
  test(`every choice of ${name} still does the same on the screen`, () => {
    const list = [], bases = rec.bases[chapter];
    for (const p of mine) for (const h of rec.parts[p.key].clicks || []) if (R.codeOf(R.click(st, p, R.heroJson(bases, h), h.press)) !== h.code) { list.push(`${p.key}: choices ${h.press.join(', ')} (counted from 0) for hero ${h.base + 1} with ${JSON.stringify(h.set).slice(0, 300)}`); break; }
    assert.equal(list.length, 0, `${list.length} scenes changed:\n${list.slice(0, 12).join('\n')}\n\n${HELP}`);
  });
}

test('nothing is shuffled by sorting with a random answer: that goes differently on another phone or another version of Node', () => {
  const path = require('path'), root = path.join(__dirname, '..');
  const bad = ['js', 'data'].flatMap(d => fs.readdirSync(path.join(root, d), { recursive: true }).filter(f => String(f).endsWith('.js')).map(f => path.join(d, String(f)))).filter(f => /\.sort\(\s*\(?[\w, ]*\)?\s*=>\s*Math\.random/.test(fs.readFileSync(path.join(root, f), 'utf8')));
  assert.deepEqual(bad, [], 'use shuffle(list.slice())');
});

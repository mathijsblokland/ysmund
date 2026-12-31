// Plays the recording of crafting against the game: every recipe, material and rule must still do exactly the same.
// How it works and what to do when it fails: tests/craft-record.js and docs/crafting-plan.md.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs');
const { FILE, record } = require('./craft-record');
const HELP = 'Did you mean to change crafting? Make the recording again with "npm run craft-record" and put it in the same pull request.\nDid you only move recipes into data/crafts/? Then the move changed something: fix the move, not the recording.';

const was = JSON.parse(fs.readFileSync(FILE, 'utf8')), now = JSON.parse(JSON.stringify(record()));
const diff = (a, b, at = '', out = []) => {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], at + '.' + k, out); return out; }
  out.push(`${at.slice(1)}\n  was: ${JSON.stringify(a)}\n  now: ${JSON.stringify(b)}`); return out;
};
for (const part of ['recipes', 'order', 'mats', 'rules', 'prices', 'making', 'experiments'])
  test(`crafting: ${part} is the same as in the recording`, () => { const d = diff(was[part], now[part]); assert.equal(d.length, 0, `${d.length} differences:\n${d.slice(0, 12).join('\n')}\n\n${HELP}`); });

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const read = f => readFileSync(join(__dirname, '..', f), 'utf8');

test('Rimeborn: every illustration brief describes the same ice-folk with pointed ears', () => {
  const list = read('artwork/beeldproductie.md');
  for (const id of ['race_rimeborn', 'portrait_siv', 'enemy_rimeborn_spear', 'scene_hvitmark']) {
    const brief = list.split('```text\n').find(b => b.startsWith(id + '.png'));
    assert.match(brief, /long, pointed ears/i, id);
    assert.match(brief, /ice-blue|ice blue/i, id);
  }
  assert.match(read('artwork/masterprompt.md'), /- Rimeborn — .*long, pointed ears/);
  assert.match(read('data/lang-en.js'), /name: 'Rimeborn', desc: '[^']*pointed ears/);
});

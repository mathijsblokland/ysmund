// Heroes from every earlier release still open, look right and can play on (tests/saves, made by tests/keep-saves.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { game } = require('./game');
const dir = path.join(__dirname, 'saves');

for (const version of fs.readdirSync(dir)) test('heroes from version ' + version, () => {
  const files = fs.readdirSync(path.join(dir, version)); assert.ok(files.length >= 5);
  for (const f of files) {
    const old = JSON.parse(fs.readFileSync(path.join(dir, version, f), 'utf8')), who = version + '/' + f, g = game({ 0: old });
    const open = g.q('[data-load="0"]'); assert.ok(open, who + ' is on the title screen'); open.click(); g.settle();
    for (const k of ['name', 'race', 'cls', 'level', 'xp']) assert.equal(g.S[k], old[k], `${who}: ${k}`);
    assert.ok(g.S.gold >= old.gold, who + ': gold'); for (const [id, n] of Object.entries(old.items)) assert.equal(g.S.items[id], n, `${who}: ${id}`);
    assert.equal(!!g.S.fight, !!old.fight, who + ': fight');
    // Every page opens, and there is something to do.
    if (!g.S.fight) for (const p of g.all('[data-nav]').map(b => b.dataset.nav)) { g.q(`[data-nav="${p}"]`).click(); assert.ok(g.q('#app').textContent.length > 40, `${who}: ${p}`); }
    const st = g.q('[data-nav=story]'); if (st) st.click();
    const act = g.all('#app .choice, #app .evopt, #app [data-f]').filter(b => !b.disabled); assert.ok(act.length, who + ': something to do'); act[0].click(); g.settle();
    assert.doesNotMatch(g.q('#app').textContent, /undefined|NaN|\[object/, who); assert.deepEqual(g.errors, [], who);
  }
});

test('the version is on the title screen, in the menu, in the save and in the file of a hero', () => {
  const g = game(), v = g.w.VERSION; assert.match(v, /^\d+\.\d+\.\d+$/); assert.ok(g.q('#app').textContent.includes('Version ' + v));
  g.start(); g.q('#hMenu').click(); assert.ok(g.q('#app').textContent.includes('Version ' + v)); g.q('#menudone').click();
  assert.equal(g.S.version, v); assert.equal(JSON.parse(g.w.SAVEFILE.pack(g.S)).version, v);
});

test('an Alchemist from before the class got more health has as much as a new one; a Fighter stays the same', () => {
  for (const [cls, less] of [['alchemist', 2], ['fighter', 0]]) {
    const old = JSON.parse(JSON.stringify(game().start({ cls }).S)), full = old.baseHp; old.baseHp -= less; old.hp = old.baseHp - 3;
    const g = game({ 0: old }); g.q('[data-load="0"]').click(); g.settle(); assert.equal(g.S.baseHp, full, cls); assert.equal(g.S.hp, full - 3, cls);
  }
});

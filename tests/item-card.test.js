// What is this? Every item, material and trade good shows its picture, and a card when you tap it. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const world = o => { const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.cityIn = 0; g.S.gold = 300; return g; };
const tap = (g, el) => { el.click(); const c = g.q('#info'); assert.ok(c, 'the card opens'); return c.textContent.replace(/\s+/g, ' '); };
const close = g => { g.q('#infoclose').click(); assert.equal(g.q('#info'), null); };

test('worn gear shows its picture, and its icon only when there is none', () => {
  const g = game().start(); g.S.gear.body = 'scale_mail'; g.S.gear.main = 'steel_sword'; delete g.w.IMAGES.item_steel_sword; g.q('[data-nav=hero]').click();
  assert.match(g.q('.gslot[data-sel="gearbody:scale_mail"] img').getAttribute('src'), /item_scale_mail/);
  assert.ok(g.q('.gslot[data-sel="gearmain:steel_sword"] svg')); assert.equal(g.q('.gslot[data-sel="gearmain:steel_sword"] img'), null);
});
test('what you gained after a choice opens a card; the page behind it does not move on', () => {
  const g = game().start(); g.w.CHAPTERS[1].scenes.square.choices.unshift({ t: 'Take it', txt: 'Yours.', fx: S => { S.items.lockpicks = 1; }, go: 'square' }); g.at('square');
  g.all('#app .choice').find(b => b.textContent.includes('Take it')).click();
  const chip = () => g.q('[data-info="item:lockpicks"]'); assert.ok(chip()); assert.match(tap(g, chip()), new RegExp(g.w.H.iname('lockpicks')));
  g.q('#info').click(); assert.equal(g.q('#info'), null, 'tapping beside it closes it'); assert.ok(g.q('#cont'), 'still the same page');
  tap(g, chip()); g.w.document.dispatchEvent(new g.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); assert.equal(g.q('#info'), null);
});
test('the stove, the recipe book and the supplies on the market', () => {
  const g = world(); g.S.place = 'ysmund'; g.S.flags.craft_open = true; g.w.H.learn(g.S, 'fish_stew'); g.at('w_ysmund'); g.pick('Cook and craft'); g.q('[data-rc=fish_stew]').click();
  const box = g.q('.cbox[data-info^="mat:"]'); assert.ok(box.querySelector('img')); assert.match(tap(g, box), /Found/); close(g);
  const made = g.q('.csheet [data-info="item:fish_stew"]'); assert.match(made.querySelector('img').getAttribute('src'), /item_fish_stew/); assert.match(tap(g, made), /health/); close(g);
  g.q('#crbook').click(); if (!g.q('[data-br=fish_stew]')) g.q('[data-bk=cooking]').click(); g.q('[data-br=fish_stew]').click(); tap(g, g.q('.csheet [data-info="item:fish_stew"]')); close(g); g.q('#bkback').click(); g.q('#crleave').click();
  g.at('w_ysmund'); g.pick('Trade at the harbour market'); g.q('[data-mtab=supplies]').click(); const m = g.q('.mrow [data-info^="mat:"]'); assert.ok(m.querySelector('img')); tap(g, m); close(g);
});
test('a new hero can see what an origin and a class bring, before there is a hero', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click(); g.q('#cnext').click(); g.q('#cnext').click(); g.q('[data-c="rogue"]').click();
  assert.match(g.q('#app').textContent, /Shadowstep \/ Backstab → /); assert.doesNotMatch(g.q('#app').textContent, /[a-z]+_[a-z]+/, 'no code names');
  const b = g.q('[data-info="item:smokebomb"]'); assert.ok(b); assert.match(tap(g, b), /Smoke/); close(g); assert.ok(g.q('[data-c="rogue"]'), 'still choosing');
});
test('every item, material and good has a card with a name and a text', () => {
  const g = world(), host = g.q('#app .screen'), bad = [];
  const refs = [...Object.keys(g.w.RULES.items).map(k => 'item:' + k), ...Object.keys((g.w.CRAFT || g.w.CRAFTING).mats).map(k => 'mat:' + k), ...Object.keys(g.w.TRADE.goods).map(k => 'good:' + k)];
  for (const r of refs) { const b = g.w.document.createElement('button'); b.dataset.info = r; host.appendChild(b); const t = tap(g, b); if (t.length < 20 || /undefined|null|\[object/.test(t)) bad.push(r + ': ' + t); close(g); b.remove(); }
  assert.deepEqual(bad, []); assert.ok(refs.length > 90);
});

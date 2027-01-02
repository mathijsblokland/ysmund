// Tapping something on a screen must not throw the page back to the top.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => '<script>' + fs.readFileSync(path.join(root, src), 'utf8') + '</script>');

// jsdom does no layout, so give every element a scrollTop that remembers what it was set to.
function startHero(g) {
  g.q('[data-new]').click(); g.q('#iskip').click(); g.q('#cnext').click(); g.q('#cnext').click(); g.q('#cnext').click();
  const nm = g.q('#nm'); nm.value = 'Tester'; nm.dispatchEvent(new g.w.Event('input')); g.q('#go').click();
}
function game() {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ysmund.test/',
    beforeParse(w) {
      const pos = new WeakMap();
      Object.defineProperty(w.Element.prototype, 'scrollTop', { configurable: true, get() { return pos.get(this) || 0; }, set(v) { pos.set(this, v); } });
      w.scrollTo = () => {}; w.setTimeout = f => f();
    } });
  const d = dom.window.document;
  return { w: dom.window, q: s => d.querySelector(s), top: () => d.querySelector('.main').scrollTop, scroll: y => { d.querySelector('.main').scrollTop = y; } };
}

test('character creation: picking folk, origin, class or points keeps the scroll position', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click();
  g.scroll(600); g.q('[data-r="felari"]').click(); assert.equal(g.top(), 600, 'folk');
  g.q('#cnext').click(); g.scroll(500); g.q('[data-b="thief"]').click(); assert.equal(g.top(), 500, 'origin');
  g.q('#cnext').click(); g.scroll(400); g.q('[data-c="mage"]').click(); assert.equal(g.top(), 400, 'class');
  g.q('#cnext').click(); g.scroll(300); g.q('[data-p="arcana"]').click(); assert.equal(g.top(), 300, 'points');
  g.q('[data-m="arcana"]').click(); assert.equal(g.top(), 300, 'points');
});

test('character creation: the next step starts at the top', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click();
  g.scroll(600); g.q('#cnext').click(); assert.equal(g.top(), 0);
});

test('hero: spending an ability point keeps the scroll position', () => {
  const g = game(); startHero(g);
  g.w.__ysmund.S.abilityPts = 2;
  g.q('[data-nav=hero]').click(); g.scroll(300);
  g.q('[data-sel="abil:lore"]').click(); g.q('#tipact').click();
  assert.equal(g.top(), 300);
  assert.equal(g.w.__ysmund.S.abilityPts, 1);
});

test('skills: selecting a skill in the tree keeps the scroll position', () => {
  const g = game(); startHero(g);
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click()); g.scroll(200);
  g.q('[data-sel^="perk:"]').click();
  assert.equal(g.top(), 200);
});

test('going to another screen still starts at the top', () => {
  const g = game(); startHero(g);
  g.q('[data-nav=hero]').click(); g.scroll(300);
  g.q('[data-nav=deck]').click();
  assert.equal(g.top(), 0);
});

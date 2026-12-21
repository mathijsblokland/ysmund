const { test } = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('Race pictures: circles show the head, the hero page and the folk text show the whole figure', () => {
  const g = game();
  g.q('[data-new]').click(); g.q('#iskip').click();
  const races = Object.keys(g.w.IMAGES).filter(id => id.startsWith('race_'));
  assert.ok(races.length);
  for (const id of races) {
    assert.ok(g.w.FACES[id], 'No head position in FACES for ' + id);
    const r = id.slice(5);
    g.q(`[data-r="${r}"]`).click();
    assert.ok(g.q(`[data-r="${r}"] img.face`), r + ': head in the circle');
    assert.equal(g.q('.folkfig').getAttribute('src'), g.w.IMAGES[id]);
  }
  g.q('#cnext').click();
  assert.equal(g.q('.folkfig'), null, 'Only the folk step has a figure');
  const h = game().start({ race: 'frogfolk' });
  h.q('[data-nav=hero]').click();
  assert.ok(h.q('#hAvatar img.face'));
  assert.ok(h.all('.main img').some(i => i.src.endsWith('race_frogfolk.webp') && i.style.objectFit === 'contain'));
  assert.ok(h.reload().q('#hAvatar img.face'));
});

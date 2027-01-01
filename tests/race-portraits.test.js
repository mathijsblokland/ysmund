// Pictures of a hero, and making one: who stands where, and where every point comes from.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const dots = (g, k) => [...g.q(`[data-p="${k}"]`).closest('.mkrow').querySelectorAll('.dia')].map(d => d.className.replace('dia ', '')).join(' ');

test('making a hero: the picture, the places on it and the colour of each point follow your choices', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click();
  for (const id of Object.keys(g.w.IMAGES).filter(i => i.startsWith('race_'))) {
    assert.ok(g.w.FACES[id], 'No head position in FACES for ' + id);
    g.q(`[data-r="${id.slice(5)}"]`).click();
    assert.equal(g.q('.mkstrip.on .mkfig').getAttribute('src'), g.w.IMAGES[id]);
  }
  g.q('[data-r=drakkin]').click(); g.q('#cnext').click(); g.q('[data-b=hunter]').click();
  assert.ok(g.q('.mkhero .mkfig').src.endsWith('race_drakkin.webp'), 'your hero stays on the screen');
  assert.ok(g.q('.mkslot.origin img').src.includes('origin_hunter')); assert.equal(g.q('.mkslot.class').textContent, '?');
  g.q('#cnext').click(); g.q('[data-c=mage]').click();
  assert.ok(g.q('.mkslot.class img').src.includes('class_mage'));
  assert.equal(g.q('.mklegend').textContent.replace(/\s+/g, ' '), 'One point fromDrakkinTrapperMage');
  g.q('#cnext').click();
  assert.equal(dots(g, 'arms'), 'folk none none none'); assert.equal(dots(g, 'stealth'), 'origin none none none');
  g.q('[data-p=arcana]').click();
  assert.equal(dots(g, 'arcana'), 'class class class own'); assert.ok(g.q('[data-p=arcana]').disabled, 'no more than four');
  g.type('Korrath Ember');
  assert.equal(g.q('#talename').textContent, 'The story of Korrath'); assert.equal(g.all('#tale .mkpart').length, 3);
  // Back to another choice: points you gave yourself never lift an ability above four.
  g.q('#cback').click(); g.q('#cback').click(); g.q('[data-b=acolyte]').click(); g.q('#cnext').click(); g.q('#cnext').click();
  assert.equal(dots(g, 'arcana'), 'origin class class class');
  g.q('#totale').click(); g.q('#totop').click(); g.q('#go').click();
  assert.equal(g.S.name, 'Korrath Ember'); assert.equal(g.S.skills.arcana, 4); assert.deepEqual(g.errors, []);
});

test('a folk, origin and class that share an ability show every point, also above four', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click(); g.q('[data-r=drakkin]').click();
  for (let i = 0; i < 3; i++) g.q('#cnext').click();
  assert.equal(dots(g, 'arms'), 'folk origin class class class'); assert.ok(g.q('[data-p=arms]').disabled);
});

test('the title and the top bar show the head, the hero page the whole figure', () => {
  const h = game().start({ race: 'frogfolk' });
  h.q('[data-nav=hero]').click();
  assert.ok(h.q('#hAvatar img.face'));
  assert.ok(h.all('.main img').some(i => i.src.endsWith('race_frogfolk.webp') && i.style.objectFit === 'contain'));
  assert.ok(h.reload().q('#hAvatar img.face'));
});

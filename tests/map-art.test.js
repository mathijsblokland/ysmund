// The map drawn by code (js/mapart.js, data/mapterrain.js): sharp at every zoom, with town pictures and more detail as you zoom in.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function onMap() {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
  g.q('#toworld').click(); g.settle();
  g.q('[data-nav=map]').click();
  return g;
}

test('the map is drawn by code, not one big picture', () => {
  const g = onMap();
  assert.ok(g.q('#mterrain svg, #mterrain canvas'), 'the land is drawn');
  assert.equal(g.q('.mapwrap img[src*="map_rimewild"]'), null, 'the old painted map is no longer used');
  assert.ok(g.q('.mapwrap .mdetail path'), 'trees, peaks and waves are drawn');
  assert.deepEqual(g.errors, []);
});

test('the same seed always draws the same map', () => {
  const g = onMap();
  const a = JSON.stringify(g.w.MAP_ART._detail()), b = JSON.stringify(g.w.MAP_ART._detail());
  assert.equal(a, b);
  assert.ok(JSON.parse(a).peak.length > 100 && JSON.parse(a).tree.length > 100, 'peaks and trees on the land');
  assert.equal(g.w.MAP_ART._land(), g.w.MAP_ART._land());
});

test('every known place has a town picture, with its name until the picture exists', () => {
  const g = onMap();
  const known = Object.keys(g.S.known);
  known.forEach(id => { delete g.w.IMAGES['place_' + id]; });   // as if none has been made yet, however many there are by now
  g.q('[data-nav=story]').click(); g.q('[data-nav=map]').click();
  known.forEach(id => {
    const vig = g.q(`[data-sel="place:${id}"] .mvig`);
    assert.ok(vig, 'picture for ' + id);
    assert.match(vig.textContent, new RegExp(g.w.WORLD.places[id].name.replace(/^The /, '')));
  });
  g.w.IMAGES.place_ysmund = 'images/place_ysmund.webp';
  g.q('[data-nav=story]').click(); g.q('[data-nav=map]').click();
  assert.ok(g.q('[data-sel="place:ysmund"] .mvig img[src="images/place_ysmund.webp"]'), 'the real picture once it is linked');
});

test('zooming in shows roads and town pictures, then the drawings on the land', () => {
  const g = onMap();
  const wrap = g.q('.mapwrap');
  assert.ok(!wrap.classList.contains('z-roads'));
  assert.equal(g.q('.mzlvl.on').dataset.zl, 'world');
  g.q('#mzin').click();
  assert.ok(wrap.classList.contains('z-roads') && !wrap.classList.contains('z-detail'));
  assert.equal(g.q('.mzlvl.on').dataset.zl, 'roads');
  g.q('#mzin').click();
  assert.ok(wrap.classList.contains('z-detail'));
  g.q('#mzout').click(); g.q('#mzout').click(); g.q('#mzout').click();
  assert.ok(!wrap.classList.contains('z-roads'), 'back to the whole world');
});

test('every road you know shows how many days it takes', () => {
  const g = onMap();
  const P = g.w.WORLD.places, known = g.S.known;
  const roads = g.w.WORLD.routes.filter(r => known[r.a] && known[r.b]);
  assert.equal(g.all('.mday').length, roads.length);
  assert.ok(g.all('.mday').some(d => /1 day|\d days/.test(d.textContent)));
  assert.ok(P);
});

test('fog lies over land you have not found: only known places clear it', () => {
  const g = onMap();
  const holes = g.q('#mfog').dataset.holes.split(' ');
  const P = g.w.WORLD.places;
  assert.equal(holes.length, Object.keys(g.S.known).length);
  assert.ok(!holes.includes(P.ruin.x + ',' + P.ruin.y), 'the Drowned Spire is still in the fog');
});

test('the zoom panel: tap a level to jump there, the pin brings you back to where you are, and no compass', () => {
  const g = onMap();
  assert.equal(g.q('#mcompass'), null);
  assert.deepEqual(g.all('.mzlvl').map(b => b.textContent), ['Detail', 'Roads', 'World']);
  g.q('[data-zl="detail"]').click();
  assert.ok(g.q('.mapwrap').classList.contains('z-detail'));
  assert.equal(g.q('[data-zl="detail"]').getAttribute('aria-pressed'), 'true');
  g.q('[data-sel="place:saltmere"]').click();
  assert.match(g.q('.mapsheet').textContent, /Saltmere/);
  g.q('#mzhome').click();
  assert.match(g.q('.mapsheet').textContent, new RegExp(g.w.WORLD.places[g.S.place].name));
  assert.ok(g.q('.mapwrap').classList.contains('z-roads'), 'at least the roads level');
});

// Safari draws a scaled layer small and stretches it: blurred names and pictures. So at rest nothing on the map is scaled.
test('the map is never scaled at rest: the layer gets its real size, and pins get real places', () => {
  const g = onMap(), layer = () => g.q('#mlayer'), wrap = g.q('.mapwrap');
  const sharp = s => { assert.doesNotMatch(layer().style.transform, /scale/); assert.ok(!layer().classList.contains('live')); assert.ok(Math.abs(+layer().style.getPropertyValue('--s') - s) < 0.01, layer().style.getPropertyValue('--s')); };
  sharp(1); g.q('[data-zl="detail"]').click(); sharp(2.2);
  assert.match(g.q('[data-sel="place:ysmund"]').getAttribute('style'), /left:calc\(var\(--s,1\)\*/);
  // two fingers: scaled while they move, drawn again at the new zoom when both are up
  const ev = (id, x, y) => ({ pointerId: id, clientX: x, clientY: y, target: wrap });
  wrap.setPointerCapture = wrap.hasPointerCapture = () => false;
  wrap.onpointerdown(ev(1, 100, 100)); wrap.onpointerdown(ev(2, 200, 100)); wrap.onpointermove(ev(2, 150, 100));
  assert.match(layer().style.transform, /scale\(0\.5\)/); assert.ok(layer().classList.contains('live'));
  wrap.onpointerup(ev(1, 100, 100)); wrap.onpointerup(ev(2, 150, 100)); sharp(1.1);
  assert.doesNotMatch(g.w.MAP_ART._land(), /<filter|filter=/, 'no SVG filters: Safari blurs them');
});

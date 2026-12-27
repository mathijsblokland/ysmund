// A town has two events for you at most, for as long as you stay. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('chapter 1: two city events before Lantern Night, two after it, and the one with the quest is among them', () => {
  for (let n = 0; n < 12; n++) {
    const g = game().start(), S = g.S, H = g.w.H; S.act = 2; S.cityEv = null; S.flags.shrine_done = true;
    const seen = []; for (let d = 0; d < 6; d++) { const e = H.drawEvent(S, 'city', 'square'); if (e) seen.push(e); }
    assert.equal(seen.length, 2); if (g.w.CHAPTERS[1].scenes.ev_oskar.req ? g.w.CHAPTERS[1].scenes.ev_oskar.req(S) : true) assert.ok(seen.includes('ev_oskar'), seen.join());
    assert.ok(H.drawEvent(S, 'road', 'square'), 'the road is not a town'); S.act = 3; assert.ok(H.drawEvent(S, 'city', 'aftermath'), 'the story has moved on');
  }
});
test('in the Rimewild: two for every stay, and a new stay after a journey', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); const S = g.S, H = g.w.H, draw = () => H.drawEvent(S, 'city_' + S.place, 'w_' + S.place);
  S.cityEv = null; assert.ok(draw()); assert.ok(draw()); assert.equal(draw(), null); assert.equal(draw(), null);
  S.stats.journeys = (S.stats.journeys || 0) + 1; assert.ok(draw());
});
test("the Watch badge opens the toll gate in Greyhold", () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.place = 'greyhold'; g.S.after = 'w_greyhold'; g.at('wv_gh_toll'); assert.equal(g.has('Show him your Watch badge'), false);
  g.S.items.watch_badge = 1; const n = g.S.gold; g.at('wv_gh_toll'); g.pick('Show him your Watch badge'); assert.equal(g.S.gold, n);
});

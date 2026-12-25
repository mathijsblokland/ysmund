// How to play: the menu, the "?" on each screen, the first-time tips, and the settings.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function inWorld(opts) {
  const g = game(undefined, opts).start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.at('w_ysmund'); return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

test('every topic has a title and a text, and every tip points to a topic', () => {
  const g = game(); const H = g.w.HELP;
  assert.ok(H.topics.length >= 10);
  for (const t of H.topics) { assert.ok(t.id && t.title && (typeof t.body === 'function' || t.body.length > 100), t.id); assert.ok(g.w.eval('ICON_PATH')[t.icon], 'icon ' + t.icon); }
  for (const k in H.tips) assert.ok(H.topics.some(t => t.id === H.tips[k].topic), k);
});

test('the menu opens from the top bar: how to play, settings, what is new; back returns to where you were', () => {
  const g = inWorld(); g.pick('Trade at the harbour market');
  g.q('#hMenu').click(); assert.match(text(g), /How to play/); assert.match(text(g), /Settings/); assert.match(text(g), /What's new/);
  g.q('[data-topic="crew"]').click(); assert.match(text(g), /eat one raw food a day/);
  g.q('#helpdone').click(); assert.match(text(g), /Menu/);
  g.q('#menudone').click(); assert.ok(g.q('#mktleave'), 'back at the market');
});

test('the "?" in the top bar opens the page that fits the screen', () => {
  const g = inWorld(); g.pick('Trade at the harbour market');
  g.q('.hbtn[data-help]').click(); assert.match(text(g), /Trade and the caravan/);
  g.q('#helpdone').click(); assert.ok(g.q('#mktleave'));
  g.q('[data-nav=hero]').click(); assert.equal(g.q('.hbtn[data-help]').dataset.help, 'gear');
  g.q('[data-nav=deck]').click(); assert.equal(g.q('.hbtn[data-help]').dataset.help, 'tests');
});

test('a tip shows the first time you see a screen; "Got it" puts it away for good', () => {
  const g = inWorld({ tips: true }); g.pick('Trade at the harbour market');
  assert.match(text(g), /The market/); g.q('[data-tipok="market"]').click();
  assert.ok(g.q('#mktleave')); assert.doesNotMatch(text(g), /A mixed load pays better than one kind/);
  g.q('#mktleave').click(); g.settle(); g.pick('Trade at the harbour market'); assert.equal(g.q('[data-tipok]'), null);
  g.q('#hMenu').click(); g.q('#tipsagain').click(); g.q('#menudone').click(); assert.ok(g.q('[data-tipok="market"]'), 'shown again');
});

test('settings stay on this device: vibration and tips', () => {
  const g = inWorld(); g.q('#hMenu').click();
  g.q('#prefvib').click(); assert.equal(JSON.parse(g.w.localStorage.getItem('ysmund_prefs')).vibrate, false);
  assert.equal(g.q('#prefvib').getAttribute('aria-checked'), 'false');
});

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
  assert.equal(g.q('[data-topic]'), null, 'the pages have a screen of their own'); g.q('#menuhow').click(); assert.equal(g.all('[data-topic]').length, g.w.HELP.topics.length);
  g.q('[data-topic="crew"]').click(); assert.match(text(g), /eat one food a day/);
  g.q('#helpdone').click(); assert.ok(g.q('[data-topic="crew"]'), 'back at the list'); g.q('#howdone').click(); assert.match(text(g), /Settings/);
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

test('a picture that cannot be fetched becomes its icon, on the next screens too, and comes back with the connection', () => {
  const g = inWorld(), w = g.w; let online = false; Object.defineProperty(w.navigator, 'onLine', { get: () => online });
  Object.defineProperty(w.navigator, 'serviceWorker', { value: { controller: {} } }); w.caches = { open: async () => ({ match: async () => null, put: async () => {}, keys: async () => [] }) }; w.fetch = async () => { throw new Error('offline'); };
  const scene = g.q('#app .ph img'); assert.ok(scene); const src = scene.getAttribute('src'); scene.dispatchEvent(new w.Event('error'));
  assert.equal(g.all('#app img').filter(i => i.getAttribute('src') === src).length, 0); const icon = g.q('.ph .nopic'); assert.ok(icon.querySelector('svg')); assert.equal(w.IMAGES[icon.dataset.pic], src);
  g.q('[data-nav=deck]').click(); g.q('[data-nav=story]').click(); assert.ok(g.q('.ph .nopic'), 'no second try without a connection');
  assert.match(g.q('#offhint').textContent, /No connection/); g.q('#offno').click(); assert.equal(g.q('#offhint'), null);
  const other = g.q('#app img'); other.dispatchEvent(new w.Event('error')); assert.equal(g.q('#offhint'), null, 'said once');
  online = true; w.dispatchEvent(new w.Event('online')); assert.equal(g.q('.nopic'), null); assert.ok(g.all('#app img').some(i => i.getAttribute('src') === src)); assert.deepEqual(g.errors, []);
});

test('every picture has an icon that exists', () => {
  const g = inWorld(); for (const id of Object.keys(g.w.IMAGES)) { const n = g.w.eval('pictureIcon')(id); assert.ok(g.w.eval('ICON_PATH')[n], id + ': ' + n); }
});

test('settings stay on this device: vibration and tips', () => {
  const g = inWorld(); g.q('#hMenu').click();
  g.q('#prefvib').click(); assert.equal(JSON.parse(g.w.localStorage.getItem('ysmund_prefs')).vibrate, false);
  assert.equal(g.q('#prefvib').getAttribute('aria-checked'), 'false');
});

test('what the story has not opened yet is a short hint in How to play, until it is yours', () => {
  const g = inWorld(); const S = g.S;
  const page = id => { g.q('#hMenu').click(); g.q('#menuhow').click(); const row = g.q(`[data-topic="${id}"]`).textContent; g.q(`[data-topic="${id}"]`).click(); const t = text(g); g.q('#helpdone').click(); g.q('#howdone').click(); g.q('#menudone').click(); return { row, t }; };
  let p = page('trade');
  assert.doesNotMatch(p.t, /fifty days|covered wagon|workshop on the back/); assert.match(p.t, /a place to keep your goods/); assert.match(p.t, /more in his shed/);
  p = page('search');
  assert.match(p.row, /Later in the story/); assert.doesNotMatch(p.t, /wage purse/);
  S.flags.store_greyhold = true; S.flags.wagon_ok = true; S.flags.workshops_ok = true; S.flags.ch2_done = true; g.w.H.joinNamed(S, 'rurik');
  p = page('trade');
  assert.match(p.t, /fifty days/); assert.match(p.t, /covered wagon/); assert.match(p.t, /workshop/); assert.doesNotMatch(p.t, /more in his shed/);
  p = page('search');
  assert.doesNotMatch(p.row, /Later in the story/); assert.match(p.t, /wage purse/); assert.match(p.t, /seven days/);
});

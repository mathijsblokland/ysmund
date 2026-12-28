// The layer between the game and the phone (js/device.js): keeping journals, vibration, sound, reminders.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { game } = require('./game');
const root = path.join(__dirname, '..');
const tick = () => new Promise(r => setTimeout(r, 5));

// The whole game as the app sees it: with the phone's functions (Capacitor) there before it starts.
function app({ kept = {}, local = {}, allow = true } = {}) {
  const calls = [], phone = new Map(Object.entries(kept)), listeners = {};
  const log = (p, f, give) => async o => { calls.push([p + '.' + f, o]); return give ? give(o) : {}; };
  const Plugins = {
    Preferences: { keys: async () => ({ keys: [...phone.keys()] }), get: async ({ key }) => ({ value: phone.get(key) ?? null }), set: async ({ key, value }) => { phone.set(key, value); }, remove: async ({ key }) => { phone.delete(key); } },
    Haptics: { impact: log('Haptics', 'impact'), notification: log('Haptics', 'notification') },
    LocalNotifications: { requestPermissions: log('Notify', 'ask', () => ({ display: allow ? 'granted' : 'denied' })), schedule: log('Notify', 'schedule'), cancel: log('Notify', 'cancel') },
    Filesystem: { writeFile: log('File', 'write', o => ({ uri: 'file:///cache/' + o.path })) }, Share: { share: log('Share', 'share') },
    App: { addListener: (t, f) => { listeners[t] = f; }, minimizeApp: log('App', 'minimize') }
  };
  let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (_, s) => '<script>' + fs.readFileSync(path.join(root, s), 'utf8') + '</script>').replace(/<link[^>]+fonts[^>]*>/g, '');
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ysmund.test/', beforeParse(w) {
    w.Capacitor = { isNativePlatform: () => true, Plugins }; w.matchMedia = () => ({ matches: false }); w.scrollTo = () => {};
    w.localStorage.setItem('ysmund_news', '__seen__'); for (const k in local) w.localStorage.setItem(k, local[k]); } });
  const w = dom.window; return { w, q: s => w.document.querySelector(s), calls, phone, listeners, did: n => calls.filter(c => c[0] === n).map(c => c[1]) };
}
const hero = () => JSON.stringify(game().start({ name: 'Ylva' }).S);

test('in the app a journal is kept twice, and comes back when iOS has cleared the first', async () => {
  const a = app({ local: { ysmund_slot_0: hero() } }); await tick();
  a.q('[data-load="0"]').click(); await tick(); a.q('#hMenu').click(); a.q('#menuquit').click(); await tick();
  assert.equal(a.phone.get('copy:ysmund_slot_0'), a.w.localStorage.getItem('ysmund_slot_0'));
  const b = app({ kept: Object.fromEntries(a.phone) }); await tick(); assert.match(b.q('#app').textContent, /Ylva/);
  b.q('[data-del="0"]').click(); b.q('#dy').click(); await tick(); assert.ok(!b.phone.has('copy:ysmund_slot_0'), 'a deleted hero stays deleted');
});

test('what is on the phone already is never replaced by an older copy', async () => {
  const now = JSON.parse(hero()), old = { ...now, gold: 1 }; now.gold = 77;
  const a = app({ local: { ysmund_slot_0: JSON.stringify(now) }, kept: { 'copy:ysmund_slot_0': JSON.stringify(old) } }); await tick();
  a.q('[data-load="0"]').click(); assert.equal(a.w.__ysmund.S.gold, 77);
});

test('the app uses the phone: haptics, one reminder that goes away again, sharing a hero, and the back button', async () => {
  const a = app({ local: { ysmund_slot_0: hero() } }); await tick(); a.q('[data-load="0"]').click(); await tick();
  const D = a.w.DEVICE; D.buzz('hit1'); D.buzz('hit3'); assert.deepEqual(JSON.parse(JSON.stringify([a.did('Haptics.impact')[0], a.did('Haptics.notification')[0]])), [{ style: 'HEAVY' }, { type: 'ERROR' }]);
  a.q('#hMenu').click(); a.q('#prefremind').click(); await tick(); assert.equal(a.q('#prefremind').getAttribute('aria-checked'), 'true');
  const hide = h => { Object.defineProperty(a.w.document, 'hidden', { value: h, configurable: true }); a.w.document.dispatchEvent(new a.w.Event('visibilitychange')); };
  hide(true); const n = a.did('Notify.schedule'); assert.equal(n.length, 1); assert.equal(n[0].notifications.length, 1); assert.match(n[0].notifications[0].body, /Ylva is still waiting/);
  assert.ok(Math.abs(n[0].notifications[0].schedule.at - Date.now() - 3 * 864e5) < 5000); hide(false); assert.equal(a.did('Notify.cancel').length, 1);
  a.q('#menucopy').click(); await tick(); assert.match(a.did('File.write')[0].path, /^Ysmund Ylva level 1\.json$/); assert.deepEqual([...a.did('Share.share')[0].files], ['file:///cache/' + a.did('File.write')[0].path]);
  a.listeners.backButton(); assert.equal(a.q('#menudone'), null, 'back closes the menu'); a.listeners.backButton(); assert.equal(a.did('App.minimize').length, 1);
});

test('no permission: the reminder stays off and the game says why; a browser does not offer it at all', async () => {
  const a = app({ local: { ysmund_slot_0: hero() }, allow: false }); await tick(); a.q('[data-load="0"]').click(); a.q('#hMenu').click(); a.q('#prefremind').click(); await tick();
  assert.match(a.q('#overlay').textContent, /Your phone says no/); assert.equal(a.q('#prefremind').getAttribute('aria-checked'), 'false');
  const g = game().start(); g.q('#hMenu').click(); assert.equal(g.q('#prefremind'), null);
});

test('sound is off until you switch it on, and then follows what happens', () => {
  const g = game().start(), heard = []; g.w.DEVICE.sound = n => heard.push(n); const D = g.w.DEVICE;
  g.S.gold += 5; g.q('#hMenu').click(); g.q('#menucopy'); assert.deepEqual(heard, []);
  g.q('#prefsound').click(); assert.deepEqual(heard, ['pass'], 'you hear it at once'); g.q('#menudone').click(); heard.length = 0;
  g.nextCards('+1'); const b = g.all('#app .choice').find(x => /Test ·/.test(x.textContent)); b.click(); g.q('#flipcard').click();
  assert.ok(heard.includes('flip') && (heard.includes('pass') || heard.includes('fail')), heard.join());
  for (const [n, notes] of Object.entries(D.SOUNDS)) for (const x of notes) { assert.equal(x.length, 6, n); assert.ok(x[1] > 0 && x[2] > 0 && x[4] > 0 && x[5] <= 0.6, n); }
});

test('switching vibration on gives one firm tap, also with Reduce motion; off is silent', async () => {
  const a = app({ local: { ysmund_slot_0: hero() } }); a.w.matchMedia = () => ({ matches: true }); await tick(); a.q('[data-load="0"]').click(); a.q('#hMenu').click();
  a.q('#prefvib').click(); await new Promise(r => setTimeout(r, 30)); assert.equal(a.calls.filter(c => /^Haptics/.test(c[0])).length, 0, 'off');
  a.q('#prefvib').click(); await new Promise(r => setTimeout(r, 300)); assert.deepEqual(a.did('Haptics.impact').map(o => o.style), ['HEAVY']);
});

test('on an iPhone our own plugin taps: ready at the start, one tap for the switch, and every kind within what the motor takes', async () => {
  const a = app({ local: { ysmund_slot_0: hero() } }), kinds = ['on', 'tap', 'level', 'hit1', 'hit2', 'hit3'], seen = [];
  a.w.Capacitor.Plugins.Taps = { ready: async () => { seen.push('ready'); }, play: async o => { seen.push(JSON.parse(JSON.stringify(o.taps))); } }; await tick();
  a.w.DEVICE.readyToBuzz(); assert.deepEqual(seen, ['ready']); seen.length = 0;
  a.q('[data-load="0"]').click(); a.q('#hMenu').click(); a.q('#prefvib').click(); assert.equal(seen.length, 0); a.q('#prefvib').click();
  assert.equal(seen.length, 1); assert.equal(seen[0].length, 1); assert.equal(seen[0][0].strength, 1); assert.equal(a.did('Haptics.impact').length, 0, 'not both');
  for (const k of kinds) { seen.length = 0; a.w.DEVICE.buzz(k); assert.ok(seen[0].length, k); for (const t of seen[0]) assert.ok(t.at >= 0 && t.strength > 0 && t.strength <= 1 && t.sharp >= 0 && t.sharp <= 1, k); }
});

// Your account: signing in with a code by email, signing out and deleting it (js/online.js, js/engine.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { game } = require('./game');
const { supabase, until } = require('./fake-supabase');
let s; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
const text = g => g.q('#app').textContent, set = (g, id, v) => { const e = g.q(id); e.value = v; e.dispatchEvent(new g.w.Event('input')); };
const calm = g => until(() => !g.all('#app button').some(b => b.disabled && /^acc/.test(b.id)), 'the page to be ready');
const users = async () => (await s.db.query('select email from auth.users order by 1')).rows.map(r => r.email);
async function signIn(g, email) {
  g.q('#titleacc').click(); set(g, '#accmail', email); g.q('#accagree').click(); assert.equal(g.q('#accmail').value, email, 'kept while you switch');
  g.q('#accsend').click(); await until(() => g.q('#acccode')); set(g, '#acccode', s.mails.at(-1).code); g.q('#accenter').click(); await until(() => g.q('#accout')); return g;
}

test('without a database the game says nothing about accounts', () => {
  const g = game().start(); g.q('#hMenu').click(); assert.equal(g.q('#menuacc'), null); g.q('#menuquit').click(); assert.equal(g.q('#titleacc'), null); assert.deepEqual(g.errors, []);
});

test('sign in with a code, look what is kept, sign out', async () => {
  const g = await signIn(game({}, s.opts), 'mirre@example.com'); assert.match(text(g), /Signed in as mirre@example\.com/); assert.deepEqual(await users(), ['mirre@example.com']);
  assert.equal((await s.db.query('select privacy_version v from public.profiles')).rows[0].v, g.w.PRIVACY.version);
  g.q('#acckeep').click(); assert.match(text(g), /European Union/); assert.equal(g.q('#accback').getAttribute('aria-label'), 'Back'); g.q('#accprivacy').click(); assert.match(text(g), /M\.S\. Blokland/); g.q('#accback').click(); assert.ok(g.q('#accprivacy'), 'back at what we keep'); g.q('#accdone').click(); assert.ok(g.q('#accout'));
  g.q('#accdone').click(); assert.match(g.q('#titleacc').textContent, /mirre@example\.com/);
  g.q('#titleacc').click(); g.q('#accout').click(); g.q('#sureno').click(); assert.ok(g.q('#accout'), 'stay'); g.q('#accout').click(); g.q('#sureyes').click(); await until(() => g.q('#accmail'));
  g.q('#accback').click(); assert.doesNotMatch(g.q('#titleacc').textContent, /mirre/); assert.equal(g.w.ONLINE_API.user, null); assert.deepEqual(g.errors, []);
});

test('nothing is sent before you are 16 and agree; wrong addresses, codes and connections get a clear answer', async () => {
  const g = game({}, s.opts), n = s.calls.length; g.q('#titleacc').click(); set(g, '#accmail', 'a@b.nl'); g.q('#accsend').click(); assert.match(text(g), /Switch on/); assert.equal(s.calls.length, n);
  g.q('#accagree').click(); const send = async v => { set(g, '#accmail', v); g.q('#accsend').click(); await calm(g); return text(g); };
  assert.match(await send('nonsense'), /does not look like an email/); assert.equal(s.calls.length, n, 'not sent'); assert.match(await send('bad@example.com'), /does not look like an email/);
  s.down = true; assert.match(await send('piet@example.com'), /No connection/); s.down = false; s.busy = true; assert.match(await send('piet@example.com'), /Too many tries/); s.busy = false;
  await send('piet@example.com'); for (const c of ['12', '999999']) { set(g, '#acccode', c); g.q('#accenter').click(); await calm(g); assert.match(text(g), /This code does not work/); }
  g.q('#accother').click(); assert.equal(g.q('#accmail').value, 'piet@example.com'); assert.ok(!(await users()).includes('piet@example.com')); assert.deepEqual(g.errors, []);
});

test('when the connection drops after the code, trying again finishes it', async () => {
  const g = game({}, s.opts); g.q('#titleacc').click(); set(g, '#accmail', 'half@example.com'); g.q('#accagree').click(); g.q('#accsend').click(); await until(() => g.q('#acccode'));
  const real = s.fetch; s.fetch = (u, o) => /start_account/.test(u) ? Promise.reject(new TypeError('x')) : real(u, o);
  set(g, '#acccode', s.mails.at(-1).code); g.q('#accenter').click(); await calm(g); assert.match(text(g), /No connection/); assert.equal(g.w.ONLINE_API.user, null); s.fetch = real;
  g.q('#accenter').click(); await until(() => g.q('#accout')); assert.ok(g.w.ONLINE_API.user);
});

test('the session renews itself, also when two ask at once; when it cannot, you sign in again', async () => {
  const g = await signIn(game({}, s.opts), 'lang@example.com'), A = g.w.ONLINE_API; s.expire();
  const ask = () => A.signed('/rest/v1/profiles?select=user_id', { method: 'GET' }); const [a, b] = await Promise.all([ask(), ask()]); assert.equal(a.length, 1); assert.deepEqual(a, b);
  s.expire(); s.down = true; await assert.rejects(ask(), e => e.kind === 'offline'); assert.ok(A.user, 'no connection is not signed out'); s.down = false;
  s.refresh.clear(); await assert.rejects(ask(), e => e.kind === 'ended'); assert.equal(A.user, null); g.q('#accdone').click(); g.q('#titleacc').click(); assert.match(text(g), /You were signed out/); assert.equal(g.q('#accmail').value, 'lang@example.com');
});

test('deleting your account asks first, takes everything away online and leaves your heroes on the phone', async () => {
  const g = await signIn(game({ 0: JSON.parse(JSON.stringify(game().start({ name: 'Blijf' }).S)) }, s.opts), 'weg@example.com'), n = (await users()).length;
  g.q('#accdel').click(); assert.match(g.q('#overlay').textContent, /cannot be undone/); g.q('#sureno').click(); assert.equal((await users()).length, n);
  g.q('#accdel').click(); g.q('#sureyes').click(); await until(() => /is gone/.test(g.q('#overlay').textContent)); assert.ok(!(await users()).includes('weg@example.com')); assert.equal((await users()).length, n - 1);
  g.q('#nok').click(); g.q('#accdone').click(); assert.match(text(g), /Blijf/); assert.equal(Object.keys(g.w.localStorage).filter(k => /online/.test(k)).map(k => g.w.localStorage.getItem(k)).join(), '{}'); assert.deepEqual(g.errors, []);
});

test('no secret key in the game, and nothing of the account in the offline copy', () => {
  const root = path.join(__dirname, '..'), all = ['data/online.js', 'js/online.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('');
  assert.doesNotMatch(all.replace('sb_secret_...', ''), /sb_secret_|service_role|eyJ[\w-]{20}/); assert.match(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), /if \(url\.origin !== location\.origin\) return;/);
});

test('heroes as files: only for the makers, once the game knows who you are', async () => {
  const hero = JSON.parse(JSON.stringify(game().start({ name: 'Bestand' }).S)), g = game({ 0: hero }, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } }), A = g.w.ONLINE_API;
  const menu = () => { g.q('[data-load="0"]').click(); g.settle(); g.q('#hMenu').click(); const r = !!g.q('#menucopy'); g.q('#menuquit').click(); return r; };
  assert.equal(g.q('#fromfile'), null); assert.equal(menu(), false); await signIn(g, 'gewoon@example.com'); g.q('#accdone').click(); await A.checkAdmin(); await new Promise(r => setTimeout(r, 40)); assert.equal(g.q('#fromfile'), null); assert.equal(menu(), false); await assert.rejects(A.open('is_admin'), /permission denied/); await A.signOut();
  await s.db.query(`insert into auth.users (email) values ('maker@example.com') on conflict do nothing`); await s.db.query(`insert into private.admins select id from auth.users where email = 'maker@example.com'`);
  g.q('#titleacc').click(); g.q('#accback').click(); await signIn(g, 'maker@example.com'); g.q('#accdone').click(); await until(() => g.q('#fromfile')); assert.equal(g.q('[data-load="0"]'), null, 'the hero of the other account'); g.start({ name: 'Maker' }); g.q('#hMenu').click(); g.q('#menuquit').click(); assert.equal(menu(), true); s.down = true; assert.ok(A.admin, 'also without a connection'); s.down = false;
  await A.signOut(); g.q('#titleacc').click(); g.q('#accback').click(); assert.equal(g.q('#fromfile'), null); assert.equal(menu(), false); assert.deepEqual(g.errors, []);
  assert.ok(game().q('#fromfile'), 'without accounts it is the only copy');
});

test('with Turnstile on, a code is only asked for with a fresh proof that you are a person', async () => {
  const opts = { ...s.opts, online: { test: { ...s.opts.online.test, check: 'https://check.test/check', human: 'site-key' } } }, g = game({}, opts), sent = [], real = s.fetch; let how = 'token', n = 0;
  assert.equal(typeof g.w.HUMAN.check, 'function'); g.w.HUMAN.check = async (page, words) => { assert.equal(page, 'https://check.test/check'); assert.match(words.title, /person/); if (how !== 'token') throw Object.assign(new Error(how), { kind: how }); return 'proof' + ++n; };
  s.fetch = (u, o) => { if (/otp/.test(u)) { const b = JSON.parse(o.body); sent.push(b.gotrue_meta_security); if (how === 'token' && n === 3) return Promise.resolve({ ok: false, status: 400, text: async () => JSON.stringify({ code: 400, error_code: 'captcha_failed', msg: 'captcha protection: request disallowed' }) }); } return real(u, o); };
  try {
    g.q('#titleacc').click(); set(g, '#accmail', 'mens@example.com'); g.q('#accagree').click();
    how = 'human'; g.q('#accsend').click(); await calm(g); assert.match(text(g), /ad blocker/); assert.equal(sent.length, 0, 'nothing sent');
    how = 'stopped'; g.q('#accsend').click(); await calm(g); assert.equal(g.q('[role=alert]'), null, 'you stopped it yourself: no complaint'); assert.ok(g.q('#accmail'));
    how = 'token'; g.q('#accsend').click(); await until(() => g.q('#acccode')); g.q('#accagain').click(); await calm(g); assert.deepEqual(sent.map(x => x.captcha_token), ['proof1', 'proof2']);
    g.q('#accagain').click(); await calm(g); assert.match(text(g), /ad blocker.*\(not-believed\)/, 'the database did not believe it: not a wrong address'); assert.deepEqual(g.errors, []);
  } finally { s.fetch = real; }
});

test('the check stands on our own site, and only answers our own game', () => {
  const root = path.join(__dirname, '..'), js = fs.readFileSync(path.join(root, 'js/check.js'), 'utf8'), ours = new RegExp(js.match(/OURS = \/(.*)\/;/)[1]);
  for (const o of ['https://play.ysmund.app', 'https://test.ysmund.app', 'capacitor://localhost', 'https://localhost', 'http://localhost:8080', 'https://mathijsblokland.github.io']) assert.ok(ours.test(o), o);
  for (const o of ['https://evil.com', 'https://play.ysmund.app.evil.com', 'https://xplay.ysmund.app', 'http://play.ysmund.app', 'null']) assert.ok(!ours.test(o), o);
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); assert.doesNotMatch(page, /challenges\.cloudflare/, 'their script never runs inside the game');
});

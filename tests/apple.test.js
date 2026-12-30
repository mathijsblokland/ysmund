// Sign in with Apple: only in the iPhone app (js/device.js, js/online.js), and telling Apple when the account is deleted (supabase/functions/apple-revoke).
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game'), { supabase, until } = require('./fake-supabase');
const crypto = require('node:crypto'), path = require('path'), { pathToFileURL } = require('url');
let s; test.before(async () => { s = await supabase(); }); test.after(() => s.close());
const text = g => g.q('#app').textContent.replace(/\s+/g, ' '), over = g => g.q('#overlay').textContent.replace(/\s+/g, ' ');
const calm = g => until(() => !g.q('#accback') || ![...g.d.querySelectorAll('#app button')].some(b => b.disabled));
// The app on an iPhone. phone.email: who this Apple Account is; phone.stop, phone.fail: what the player or Apple does.
function app(phone) {
  const g = game({}, { ...s.opts, store: { ysmund_prefs: '{"tips":false,"numbers":false}' } });
  g.w.Capacitor = { isNativePlatform: () => true, Plugins: { Apple: { signIn: async ({ nonce }) => { phone.asked = (phone.asked || 0) + 1; if (phone.stop || phone.fail) throw Object.assign(new Error('x'), { code: phone.stop ? 'stopped' : 'failed' }); return { token: JSON.stringify({ email: phone.email, nonce }), code: 'code' + phone.asked }; } } } };
  g.q('#titleacc').click(); return g;
}
const inside = async g => { g.q('#accagree').click(); g.q('#accapple').click(); await until(() => g.q('#accout')); };

test('sign in with Apple in the app: first 16 and agreed, no email, no Turnstile; the same address is the same account', async () => {
  const web = game({}, s.opts); web.q('#titleacc').click(); assert.equal(web.q('#accapple'), null, 'not in a browser'); assert.ok(web.q('#accmail'));
  const p = { email: 'zelfde@example.com' }, g = app(p), mails = s.mails.length;
  g.q('#accapple').click(); assert.match(text(g), /16 or older/); assert.equal(p.asked, undefined);
  g.q('#accagree').click(); p.stop = true; g.q('#accapple').click(); await calm(g); assert.equal(g.q('[role=alert]'), null, 'you stopped it yourself');
  p.stop = false; p.fail = true; g.q('#accapple').click(); await calm(g); assert.match(text(g), /did not work/); p.fail = false;
  s.noApple = true; g.q('#accapple').click(); await calm(g); assert.match(text(g), /did not work/); s.noApple = false;
  g.q('#accapple').click(); await until(() => g.q('#accout')); assert.match(text(g), /Signed in as zelfde@example\.com/); assert.equal(s.mails.length, mails);
  const other = game({}, s.opts).w.ONLINE_API; await other.sendCode('zelfde@example.com'); await other.enter('zelfde@example.com', s.mails.at(-1).code, true); assert.equal(other.user, g.w.ONLINE_API.user); assert.deepEqual(g.errors, []);
});

test('an address that Apple hides is not shown', async () => {
  const g = app({ email: 'x7k@privaterelay.appleid.com' }); await inside(g); assert.match(text(g), /Signed in with Apple/); assert.doesNotMatch(text(g), /privaterelay/);
  g.q('#accout').click(); g.q('#sureyes').click(); await until(() => g.q('#accmail')); assert.equal(g.q('#accmail').value, ''); assert.deepEqual(g.errors, []);
});

test('deleting the account does not ask Apple again: Apple hears it with what the phone kept, and a problem there does not keep the account alive', async () => {
  const there = async m => (await s.db.query('select 1 from auth.users where email = $1', [m])).rows.length, del = g => { g.q('#accdel').click(); g.q('#sureyes').click(); }, key = g => g.w.ONLINE_API.read().appleKey;
  const p = { email: 'weg1@example.com' }, g = app(p); await inside(g); await until(() => key(g)); del(g); await until(() => /is gone/.test(over(g)));
  assert.equal(p.asked, 1, 'only while signing in'); assert.deepEqual(s.revoked, ['key-code1']); assert.equal(await there('weg1@example.com'), 0); assert.doesNotMatch(over(g), /list at Apple/); assert.equal(key(g), undefined);
  const q = { email: 'weg2@example.com' }, h = app(q); await inside(h); await until(() => key(h)); s.appleDown = true; del(h); await until(() => /is gone/.test(over(h))); assert.equal(await there('weg2@example.com'), 0); assert.match(over(h), /list at Apple/);
  // The server could not be reached while signing in: signing in works, and deleting tells how to do it by hand.
  const o = { email: 'weg3@example.com' }, i = app(o); await inside(i); s.appleDown = false; assert.equal(key(i), undefined); del(i); await until(() => /is gone/.test(over(i))); assert.equal(o.asked, 1); assert.equal(await there('weg3@example.com'), 0); assert.match(over(i), /list at Apple/);
  // Signing out forgets it.
  const u = app({ email: 'uit@example.com' }); await inside(u); await until(() => key(u)); u.q('#accout').click(); u.q('#sureyes').click(); await until(() => u.q('#accmail')); assert.equal(key(u), undefined); assert.deepEqual([g, h, i, u].flatMap(x => x.errors), []);
});

test('the server signs its request the way Apple wants it, and stops when Apple says no', async () => {
  const A = await import(pathToFileURL(path.join(__dirname, '..', 'supabase', 'functions', 'apple-revoke', 'apple.js'))), { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }), keys = { team: 'TEAM123456', key: 'KEY1234567', secret: pem, app: 'app.ysmund.beacon' }, read = x => JSON.parse(Buffer.from(x, 'base64url'));
  for (const secret of [pem, pem.replace(/\n/g, '\\n'), pem.replace(/\n/g, ' ')]) { const [h, b, sig] = (await A.clientSecret({ ...keys, secret }, 1.8e12)).split('.'); assert.deepEqual(read(h), { alg: 'ES256', kid: 'KEY1234567' }); assert.deepEqual(read(b), { iss: 'TEAM123456', iat: 1.8e9, exp: 1.8e9 + 300, aud: 'https://appleid.apple.com', sub: 'app.ysmund.beacon' }); assert.ok(crypto.verify('sha256', Buffer.from(h + '.' + b), { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url'))); }
  const seen = [], send = async (u, o) => { const b = new URLSearchParams(o.body); seen.push([u.split('/').pop(), b.get('code') || b.get('token'), b.get('client_id')]); return { ok: true, json: async () => ({ refresh_token: 'R1' }) }; };
  assert.equal(await A.keep('C1', keys, send), 'R1'); await A.revoke('R1', keys, send); assert.deepEqual(seen, [['token', 'C1', 'app.ysmund.beacon'], ['revoke', 'R1', 'app.ysmund.beacon']]);
  await assert.rejects(A.keep('C1', keys, async () => ({ ok: false, status: 400, json: async () => ({ error: 'invalid_grant' }) })), /apple token 400 invalid_grant/);
});

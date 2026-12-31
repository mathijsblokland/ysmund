// Talks to the database: signing in with a code by email or with Apple, and everything that needs an account. No screens here (engine.js).
// The phone always saves first; without a connection or an account the game works the same.
(function () {
  const P = (window.ONLINE || {})[window.ONLINE_USE || 'test'] || {}, WAIT = 15000, PRIVACY = (window.PRIVACY || {}).version || '2026-12-31';
  const on = () => !!(/^https:\/\//.test(P.url || '') && P.key && window.fetch);
  // What this phone remembers, per project: { user, email, apple (this account also opens with Apple), appleKey (to tell Apple when the account is deleted), session: { access, refresh, until }, ready, ended }.
  const KEY = 'ysmund_online_' + String(P.url || '').replace(/^https:\/\//, '').replace(/\W.*$/, '');
  const read = () => { try { return JSON.parse(window.DEVICE.store.get(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const write = m => { try { window.DEVICE.store.set(KEY, JSON.stringify(m)); } catch (e) { /* the phone is full: the game says so itself */ } };
  const change = f => { const m = read(); f(m); write(m); return m; };

  // What can go wrong, in one word (kind): offline, wait (too many tries, or the database has a problem of its own), email, code, human (no proof that this is a person), stopped (by the player), apple (that did not work), ended (sign in again), update, other.
  function trouble(kind, message) { const e = new Error(message || kind); e.kind = kind; return e; }
  async function call(path, { method = 'POST', body, token, keepalive } = {}) {
    if (!on()) throw trouble('other', 'no project');
    const stop = window.AbortController ? new AbortController() : null, timer = stop && setTimeout(() => stop.abort(), WAIT);
    let res, data = null;
    try {
      res = await window.fetch(P.url.replace(/\/$/, '') + path, { method, keepalive: !!keepalive, cache: 'no-store', signal: stop ? stop.signal : undefined,
        headers: Object.assign({ apikey: P.key, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
      const t = await res.text(); try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
    } catch (e) { throw trouble('offline'); } finally { clearTimeout(timer); }
    if (res.ok) return data;
    const e = trouble(res.status === 429 || res.status >= 500 ? 'wait' : 'other', (data && (data.message || data.msg || data.error_description)) || String(res.status)); e.status = res.status; e.why = data && (data.error_code || data.code); throw e;
  }

  // ---------- the session ----------
  function keepSession(m, r) { m.session = { access: r.access_token, refresh: r.refresh_token, until: Date.now() + (r.expires_in || 3600) * 1000 }; m.ended = false; delete m.told; if (r.user) { m.user = r.user.id; m.email = r.user.email || m.email; m.apple = ((r.user.app_metadata || {}).providers || []).includes('apple'); } }
  let renewing = null;
  function renew() {
    return renewing || (renewing = (async () => {
      const s = read().session; if (!s) throw trouble('ended');
      try { const r = await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh } }); change(m => keepSession(m, r)); return r.access_token; }
      catch (e) {
        if (e.kind !== 'other') throw e;
        const now = read().session; if (now && now.refresh !== s.refresh) return now.access;   // another tab was first
        change(m => { delete m.session; m.ended = true; }); throw trouble('ended');
      }
    })().finally(() => { renewing = null; }));
  }
  async function signed(path, opts = {}) {
    const s = read().session; if (!s) throw trouble('ended');
    const token = s.until - 60000 > Date.now() ? s.access : await renew();
    try { return await call(path, { ...opts, token }); } catch (e) { if (e.status !== 401) throw e; return call(path, { ...opts, token: await renew() }); }
  }
  // For everyone, also without an account.
  const open = (name, args, opts) => call('/rest/v1/rpc/' + name, { ...opts, body: args || {} });
  const run = (name, args, opts) => signed('/rest/v1/rpc/' + name, { ...opts, body: args || {} });

  // ---------- signing in and out ----------
  const okEmail = t => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) && t.length <= 254;
  const ours = e => e.status >= 500 ? trouble('other', e.message) : e;   // while signing in: say that it is our problem, not too many tries
  async function sendCode(email, words) {
    email = String(email).trim(); if (!okEmail(email)) throw trouble('email');
    if (!read().ready) change(m => { delete m.session; });   // a sign-in that stopped halfway, perhaps with another address
    // With a key for Turnstile the database only sends a code to a person (js/human.js). The proof works once, so every code needs a new one.
    const token = P.human && P.check ? await window.HUMAN.check(P.check, words || { title: 'One moment. Are you a person?', stop: 'Cancel' }) : null;
    try { await call('/auth/v1/otp', { body: { email, create_user: true, ...(token ? { gotrue_meta_security: { captcha_token: token } } : {}) } }); } catch (e) { if (e.why === 'captcha_failed') throw Object.assign(trouble('human', e.message), { code: token ? 'not-believed' : 'no-proof' });   // no-proof: this build has no site key
      throw e.kind === 'other' && (e.status === 400 || e.status === 422) ? trouble('email', e.message) : ours(e); }
  }
  // over16: the player said so, together with agreeing to what we keep.
  async function enter(email, code, over16) {
    if (!read().session) {   // the code works once: when only the last step failed, that step is done again
      code = String(code).replace(/\s/g, ''); if (!/^\d{6,10}$/.test(code)) throw trouble('code');
      let r; try { r = await call('/auth/v1/verify', { body: { type: 'email', email: String(email).trim(), token: code } }); } catch (e) { throw e.kind === 'other' ? trouble('code', e.message) : ours(e); }
      if (!r || !r.access_token) throw trouble('code');
      welcome(r);
    }
    await begin(over16);
  }
  function welcome(r) {
    const m = read(); if (r.user && m.user && m.user !== r.user.id) window.SYNC.handOver(m);   // heroes of the one before stay with that account
    const next = { ...(r.user && m.user === r.user.id ? m : { tally: m.tally }), ready: false }; keepSession(next, r); write(next);   // someone else: nothing of the one before
  }
  async function begin(over16) { await run('start_account', { p_over16: over16 === true, p_privacy: PRIVACY }); change(m => { m.ready = true; }); }

  // ---------- Sign in with Apple (the iPhone app) ----------
  // Apple's window comes from the phone. Turnstile is not needed: Apple already knows that this is a person.
  async function askApple() {
    const nonce = [...window.crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
    try { return { nonce, ...await window.DEVICE.apple(nonce) }; } catch (e) { throw trouble(e && e.code === 'stopped' ? 'stopped' : 'apple', e && e.message); }
  }
  // For when the account is deleted one day (remove). Nobody waits for it: without it everything works too.
  async function keepApple(code) {
    const who = read().user; if (!code) return;
    try { const r = await signed('/functions/v1/apple-revoke', { body: { code } }); if (r && r.token) change(m => { if (m.user === who && m.session) m.appleKey = r.token; }); } catch (e) { /* then the player reads how to do it by hand */ }
  }
  async function enterApple(over16) {
    if (!read().session) {
      const a = await askApple(); let r; try { r = await call('/auth/v1/token?grant_type=id_token', { body: { provider: 'apple', id_token: a.token, nonce: a.nonce } }); } catch (e) { throw e.kind === 'other' ? trouble('apple', e.message) : ours(e); }
      if (!r || !r.access_token) throw trouble('apple'); welcome(r); keepApple(a.code);
    }
    await begin(over16);
  }
  // Is this one of the makers? Asked once each time the game starts, and after signing in. Without a connection the last answer counts.
  let asked = null;
  async function checkAdmin() {
    const who = read(); if (!who.session || !who.ready || asked === who.user) return false; asked = who.user;
    try { const yes = await run('is_admin') === true, was = !!read().admin; change(m => { if (m.user === who.user) m.admin = yes; }); return yes !== was; } catch (e) { asked = null; return false; }
  }
  async function signOut() {
    const s = read().session; if (s) { let t = s.access; if (s.until < Date.now()) t = await renew().catch(() => null); if (t) await call('/auth/v1/logout?scope=local', { token: t }).catch(() => {}); }
    change(m => { delete m.session; delete m.admin; delete m.appleKey; m.ready = false; m.ended = false; }); asked = null;
  }
  // An account that opens with Apple: Apple hears that it is gone (supabase/functions/apple-revoke), with the token that this
  // phone got while signing in. Without one, or when Apple does not answer, the account goes all the same.
  // Gives back true when Ysmund may still stand in the player's Apple settings.
  async function remove() {
    const m = read(), who = m.user; let left = !!m.apple;
    if (left && m.appleKey) try { await signed('/functions/v1/apple-revoke', { body: { token: m.appleKey } }); left = false; } catch (e) { if (e.kind === 'offline' || e.kind === 'ended') throw e; }
    await run('delete_account'); write({}); asked = null; window.SYNC.dropKept(who); return left;
  }

  window.ONLINE_API = {
    on, sendCode, enter, enterApple, signOut, remove, run, open, checkAdmin, signed, trouble, read, change,
    // Apple can hide the address of the player: then we have one that nobody would recognise.
    get email() { const e = read().email || ''; return /@privaterelay\.appleid\.com$/i.test(e) ? '' : e; }, get apple() { return !!read().apple; }, get ended() { return !!read().ended; },
    get admin() { return !!(this.user && read().admin); },
    get user() { const m = read(); return on() && m.session && m.ready ? m.user : null; }
  };
})();

// Everything the game asks of the phone goes through here: keeping your journals, vibration, sound and reminders.
// The game itself (engine.js) does not know whether it runs in a browser or in the app. In the app (Capacitor) the
// phone's own functions are used; in a browser the nearest thing, or nothing.
(function () {
  const cap = () => window.Capacitor;
  const native = () => { try { return !!(cap() && cap().isNativePlatform && cap().isNativePlatform()); } catch (e) { return false; } };
  const plugin = n => native() ? (cap().Plugins || {})[n] : null;
  const quiet = p => { if (p && p.catch) p.catch(() => {}); return p; };

  // ---------- keeping things ----------
  // Always first in the browser's own storage, at once: that is what the game reads. The app also keeps a second copy
  // with the phone (Preferences), because iOS may clear the first when it needs room. Writing throws when there is no
  // room; the game then tells the player.
  const COPY = 'copy:';
  let line = Promise.resolve();   // one at a time, so an older copy never overtakes a newer one
  const second = f => { const P = plugin('Preferences'); if (P) line = line.then(() => f(P)).catch(() => {}); };
  const store = {
    get(k) { return localStorage.getItem(k); },
    set(k, v) { localStorage.setItem(k, v); second(P => P.set({ key: COPY + k, value: v })); },
    remove(k) { localStorage.removeItem(k); second(P => P.remove({ key: COPY + k })); }
  };
  // Before the game starts, in the app: put back what the phone still has and the browser part lost.
  async function ready() {
    const P = plugin('Preferences'); if (!P) return;
    try { const { keys } = await P.keys();
      for (const key of keys) if (key.startsWith(COPY)) { const k = key.slice(COPY.length); if (localStorage.getItem(k) == null) { const { value } = await P.get({ key }); if (value != null) localStorage.setItem(k, value); } }
    } catch (e) { /* then the game starts with what it has */ }
  }

  // ---------- vibration ----------
  // tap: a card turns; level: you grow; hit1, hit2, hit3: a blow, from light to heavy.
  // on: you switch vibration on, one firm tap.
  const SHAKE = { on: 40, tap: 12, level: [30, 60, 30], hit1: 40, hit2: [50, 40, 60], hit3: [70, 40, 70, 40, 90] };
  const HARD = ['impact', { style: 'HEAVY' }];   // each step: what, how, and after how many milliseconds
  const FEEL = { on: [HARD], tap: [['impact', { style: 'MEDIUM' }]], level: [['notification', { type: 'SUCCESS' }]],
    hit1: [HARD], hit2: [HARD, [...HARD, 110]], hit3: [['notification', { type: 'ERROR' }]] };
  // iPhone: our own plugin (app/ios/App/App/CapacitorView.swift). When, how hard, how sharp, and how long it keeps pushing.
  const TAPS = { on: [{ at: 0, strength: 1, sharp: 0.6, long: 0.08 }], tap: [{ at: 0, strength: 0.7, sharp: 0.7 }], level: [{ at: 0, strength: 0.7, sharp: 0.5 }, { at: 0.12, strength: 1, sharp: 0.6 }],
    hit1: [{ at: 0, strength: 0.9, sharp: 0.4 }], hit2: [{ at: 0, strength: 1, sharp: 0.4, long: 0.08 }], hit3: [{ at: 0, strength: 1, sharp: 0.3, long: 0.12 }, { at: 0.18, strength: 1, sharp: 0.3, long: 0.12 }] };
  // Warms up the motor when the game starts, so the first tap is not late.
  function readyToBuzz() { const T = plugin('Taps'); if (T) quiet(T.ready()); }
  function buzz(kind) {
    try {
      // In the app the switch in the menu decides, and the phone's own setting for haptics. 'Reduce motion' is about the screen.
      const T = plugin('Taps'); if (T) { quiet(T.play({ taps: TAPS[kind] })); return; }
      const H = plugin('Haptics'); if (H) { FEEL[kind].forEach(([f, o, at]) => at ? setTimeout(() => quiet(H[f](o)), at) : quiet(H[f](o))); return; }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (navigator.vibrate) { navigator.vibrate(SHAKE[kind]); return; }
      if (kind === 'tap') return;
      // iPhone Safari has no vibrate; since iOS 18 a switch (<input type=checkbox switch>) gives a haptic tick when it
      // flips, so we flip a hidden one, once or twice.
      let sw = document.getElementById('hapticsw');
      if (!sw) { const l = document.createElement('label'); l.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
        l.innerHTML = '<input type="checkbox" switch id="hapticsw" tabindex="-1" aria-hidden="true">'; document.body.appendChild(l); sw = document.getElementById('hapticsw'); }
      for (let i = 0; i < (kind === 'hit1' || kind === 'on' ? 1 : 2); i++) setTimeout(() => sw.parentElement.click(), i * 120);
    } catch (e) { /* no haptics here: nothing to do */ }
  }

  // ---------- sound ----------
  // Short sounds, made on the spot, so there are no files to download. Each is a list of notes:
  // [wave or 'noise', pitch at the start, pitch at the end, when, how long, how loud].
  const SOUNDS = {
    flip: [['noise', 2600, 900, 0, 0.09, 0.22]],
    pass: [['triangle', 523, 523, 0, 0.16, 0.2], ['triangle', 784, 784, 0.1, 0.32, 0.2]],
    fail: [['triangle', 233, 196, 0, 0.3, 0.22], ['sine', 117, 98, 0.02, 0.4, 0.2]],
    hit: [['noise', 700, 120, 0, 0.16, 0.5], ['sine', 130, 46, 0, 0.22, 0.6]],
    coin: [['sine', 1760, 1760, 0, 0.1, 0.12], ['sine', 2349, 2349, 0.07, 0.24, 0.12]],
    level: [['triangle', 392, 392, 0, 0.3, 0.16], ['triangle', 523, 523, 0.12, 0.3, 0.16], ['triangle', 659, 659, 0.24, 0.3, 0.16], ['triangle', 784, 784, 0.36, 0.8, 0.2]]
  };
  let ctx = null, noise = null;
  // A phone only lets a page make sound after a touch, so the first touch opens it (listen, below).
  function open() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    if (!ctx) { ctx = new A(); const b = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b; }
    if (ctx.state !== 'running') quiet(ctx.resume());
    return ctx;
  }
  function sound(name) {
    try {
      const c = open(); if (!c || !SOUNDS[name]) return; const now = c.currentTime + 0.01;
      SOUNDS[name].forEach(([wave, from, to, at, long, loud]) => {
        const t = now + at, g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
        let src, pitch;
        if (wave === 'noise') { src = c.createBufferSource(); src.buffer = noise; const f = c.createBiquadFilter(); f.type = 'lowpass'; pitch = f.frequency; src.connect(f); f.connect(g); }
        else { src = c.createOscillator(); src.type = wave; pitch = src.frequency; src.connect(g); }
        pitch.setValueAtTime(from, t); pitch.exponentialRampToValueAtTime(to, t + long);
        g.connect(c.destination); src.start(t); src.stop(t + long + 0.02);
      });
    } catch (e) { /* no sound here: nothing to do */ }
  }

  // ---------- one gentle reminder (only in the app, and only if the player asks for it) ----------
  // When you leave the game, the phone sets one message for three days later. When you come back, it is taken away.
  const REMIND = 1, DAYS = 3;
  async function askReminder() { const N = plugin('LocalNotifications'); if (!N) return false; try { return (await N.requestPermissions()).display === 'granted'; } catch (e) { return false; } }
  function remind(text) { const N = plugin('LocalNotifications'); if (N && text) quiet(N.schedule({ notifications: [{ id: REMIND, title: text.title, body: text.body, schedule: { at: new Date(Date.now() + DAYS * 864e5) } }] })); }
  function forget() { const N = plugin('LocalNotifications'); if (N) quiet(N.cancel({ notifications: [{ id: REMIND }] })); }

  // Sign in with Apple: our own plugin (app/ios/App/App/CapacitorView.swift), so only in the iPhone app. Answers { token, code }.
  const canApple = () => !!plugin('Apple');
  const apple = nonce => plugin('Apple').signIn({ nonce });

  // A file to keep (js/savefile.js). In the app: write it down, then open the share sheet. Null: not the app.
  async function shareFile(name, text) {
    const F = plugin('Filesystem'), Sh = plugin('Share'); if (!F || !Sh) return null;
    const { uri } = await F.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    try { await Sh.share({ title: name, files: [uri] }); return 'shared'; } catch (e) { if (/cancel/i.test(String(e && e.message))) return 'stopped'; throw e; }
  }
  // The back button of an Android phone: the back button on the screen, and else out of the app.
  function listenBack(back) { const A = plugin('App'); if (A && A.addListener) A.addListener('backButton', () => { if (!back()) quiet(A.minimizeApp()); }); }

  // ---------- all pictures on this phone (only in a browser: in the app they are already inside) ----------
  // The browser keeps every picture you have seen (sw.js). This fetches the rest too, four at a time, into the same place.
  // step(have, all) tells how far it is. Gives back true when everything is there; false when it stopped halfway.
  const canKeep = () => !native() && 'caches' in window && !!(navigator.serviceWorker && navigator.serviceWorker.controller);
  const pictures = () => caches.open('ysmund-' + new URL('./', location.href).pathname);   // the same name as in sw.js
  let round = 0;
  async function keepPictures(list, step) {
    const mine = ++round, c = await pictures(), todo = [...new Set(list)], all = todo.length; let have = 0, ok = true;
    const work = async () => { while (todo.length && ok && mine === round) { const u = todo.pop();
      try { if (!await c.match(u)) { const r = await fetch(u); if (!r.ok) throw new Error(u); await c.put(u, r); } if (mine === round) step(++have, all); } catch (e) { ok = false; } } };
    await Promise.all([work(), work(), work(), work()]);
    return ok && mine === round;
  }
  async function dropPictures() { round++; const c = await pictures(); await Promise.all((await c.keys()).filter(r => /\/images\//.test(new URL(r.url).pathname)).map(r => c.delete(r))); }

  window.DEVICE = { get canApple() { return canApple(); }, apple, canKeep, keepPictures, dropPictures, get native() { return native(); }, store, ready, readyToBuzz, buzz, sound, openSound: open, askReminder, remind, forget, shareFile, listenBack, SOUNDS };
})();

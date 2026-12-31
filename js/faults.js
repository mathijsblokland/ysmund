// Tells the makers when the game breaks: what went wrong, where in the code, in which scene, with which version and what
// kind of browser. Never a name, an address, a save or a number of the player (data/privacy-en.js says so too).
// Only when the player did not switch it off (engine.js: FAULTS.use), and nothing is sent before the game told about it.
// This file stands almost at the top and needs nothing but data/online.js, so it also sees that the game does not start at all.
(function () {
  const MOST = 10, LATER = 4000;   // different faults each time the game is opened; how long to wait, so that a few go together
  const seen = new Set(), waiting = []; let game = null, timer = null, busy = null;
  const P = () => (window.ONLINE || {})[window.ONLINE_USE || 'test'] || {};
  const on = () => !!(/^https:\/\//.test(P().url || '') && P().key && window.fetch) && !navigator.webdriver;
  // Before the game has started nobody can ask it, so then the settings on this phone decide.
  const yes = () => { try { return game ? game.yes() : JSON.parse(localStorage.getItem('ysmund_prefs') || '{}').numbers === true; } catch (e) { return false; } };

  // game.js holds all files behind each other (tools/build.mjs); GAME_LINES says on which line each of them begins.
  function place(file, line) {
    file = String(file).replace(/[?#].*$/, '').replace(/^[a-z]+:\/\/[^/]*\//i, '').replace(/^develop\//, ''); line = +line || 0;
    if (/(^|\/)game\.js$/.test(file)) { const at = (window.GAME_LINES || []).filter(x => x[0] <= line).pop(); if (at) return at[1] + ':' + (line - at[0] + 1); }
    return (/^[\w./-]{1,80}$/.test(file) ? file : 'page') + ':' + line;
  }
  function trail(stack) {
    const out = []; for (const l of String(stack || '').split('\n')) {
      const m = l.match(/((?:[a-z]+:\/\/|js\/|data\/)[^\s()]*?):(\d+)(?::\d+)?\)?$/i); if (!m) continue;
      if (/^[a-z-]*extension:|^webkit-masked/i.test(m[1])) return null;   // an add-on of the browser, not the game
      const name = ((l.match(/^\s*at (?:async )?([\w$.]+) \(/) || l.match(/^([\w$.]+)@/) || [])[1] || '').slice(0, 40);
      out.push((name ? name + ' ' : '') + place(m[1], m[2])); if (out.length === 6) break;
    } return out;
  }
  // The words of the browser can quote what the game was reading, so everything that may come from a player goes out.
  function clean(t) {
    t = String(t); try { for (const n of game ? game.names() : []) if (n && n.length > 1) t = t.split(n).join('…'); } catch (e) { /* no heroes to read */ }
    return t.replace(/"[^"]*("|$)/g, '"…"').replace(/[^\s@]+@[^\s@]+/g, '…').replace(/[a-z]+:\/\/\S+/gi, '…').replace(/[0-9a-f]{8}-[0-9a-f-]{8,}/gi, '…').replace(/\d{5,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, 200);
  }
  function browser() {
    const u = navigator.userAgent || '', os = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Other';
    const m = u.match(/(SamsungBrowser|Edg|Firefox|FxiOS|CriOS|Chrome)\/(\d+)/) || (/Safari/.test(u) && u.match(/(Version)\/(\d+)/)), name = { SamsungBrowser: 'Samsung', Edg: 'Edge', FxiOS: 'Firefox', CriOS: 'Chrome', Version: 'Safari' };
    return [os, m ? (name[m[1]] || m[1]) + ' ' + m[2] : '', window.DEVICE && window.DEVICE.native ? 'app' : ''].filter(Boolean).join(' ');
  }
  function note(message, stack, file, line) {
    try {
      const t = trail(stack); if (t === null || !on() || seen.size >= MOST) return;
      const where = t[0] ? t[0].split(' ').pop() : file ? place(file, line) : 'page:0', what = clean(message) || 'No message', key = what + where;
      if (seen.has(key)) return; seen.add(key);
      let scene = ''; try { scene = game ? game.now() : 'start'; } catch (e) { /* the hero itself is broken */ }
      waiting.push({ message: what, place: where, trail: t.join('\n'), version: String(window.VERSION || ''), scene: String(scene).replace(/[^\w: -]/g, '').slice(0, 80), browser: browser() });
      if (timer == null) timer = setTimeout(send, LATER);
    } catch (e) { /* telling about a fault must never make one */ }
  }
  // Without a connection, or with a database that does not know this yet, it is left at that: the game never waits for it.
  function send() {
    clearTimeout(timer); timer = null; if (busy) return busy;
    return (busy = (async () => {
      while (waiting.length && on() && yes()) {
        const f = waiting.shift(), url = P().url.replace(/\/$/, '') + '/rest/v1/rpc/report_fault';
        try { await window.fetch(url, { method: 'POST', cache: 'no-store', headers: { apikey: P().key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_fault: f }) }); } catch (e) { waiting.unshift(f); return; }
      }
    })().finally(() => { busy = null; }));
  }
  window.addEventListener('error', e => {
    if (e.message == null || /^Script error\.?$|ResizeObserver loop/.test(e.message)) return;   // from another site, or harmless
    if (e.filename && !/^(https?|capacitor):/.test(e.filename) && !/^(js|data)\//.test(e.filename)) return;
    note(e.message, e.error && e.error.stack, e.filename, e.lineno);
  });
  window.addEventListener('unhandledrejection', e => {
    const r = e.reason; if (!r || r.kind || /^(AbortError|NotAllowedError|NetworkError)$/.test(r.name) || /Failed to fetch|Load failed|NetworkError/.test(r.message)) return;   // no connection, or stopped by the player
    note(r.message || r, r.stack);
  });
  window.addEventListener('online', () => { if (waiting.length) send(); });
  window.FAULTS = { note, send, use(g) { game = g; if (waiting.length) send(); }, get waiting() { return waiting.slice(); } };
})();

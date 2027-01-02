// The page behind check.html: runs Cloudflare Turnstile and gives the answer to the game around it, and to nobody else.
// The answer works once and for a few minutes; the database asks Cloudflare whether it is real (supabase/README.md).
(function () {
  const P = (window.ONLINE || {})[window.ONLINE_USE || 'test'] || {}, OURS = /^(https:\/\/(play|test)\.ysmund\.app|https:\/\/mathijsblokland\.github\.io|capacitor:\/\/localhost|https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
  const TEST = window.ONLINE_USE !== 'live';
  let game = null, tries = 0;
  const say = (what, more) => game && window.parent.postMessage({ ysmund: what, ...more }, game);
  // What went wrong, as a number of Cloudflare (developers.cloudflare.com/turnstile, "Error codes") or a word of ours.
  // The first time: once more, now in sight, because some web views do little work for what nobody sees. Then it stops.
  // The test version keeps the number on the screen, so that it can be told; the player closes the window.
  function wrong(code) {
    if (tries < 2) return draw();
    if (!TEST) return say('failed', { code });
    const box = document.getElementById('box'); box.textContent = 'Turnstile: ' + code; box.style.cssText = 'color:#F0A592;font:17px sans-serif';
  }
  function draw() {
    const again = ++tries > 1, box = document.getElementById('box'); if (again) { try { window.turnstile.remove(); } catch (e) { /* it was never there */ } box.textContent = ''; say('show'); }
    try {
      window.turnstile.render('#box', { sitekey: P.human, theme: 'dark', action: 'code', appearance: again ? 'always' : 'interaction-only', retry: 'never', callback: token => say('token', { token }),
        'error-callback': code => { wrong(String(code || 'unknown')); return true; }, 'expired-callback': () => wrong('expired'), 'timeout-callback': () => wrong('timeout'), 'unsupported-callback': () => wrong('unsupported'), 'before-interactive-callback': () => say('show') });
    } catch (e) { tries = 2; say('show'); wrong('render ' + e.message); }
  }
  function start() {
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onload = draw; s.onerror = () => { tries = 2; say('show'); wrong('blocked'); }; document.head.appendChild(s);
  }
  window.addEventListener('message', e => { if (game || e.source !== window.parent || !OURS.test(e.origin) || !e.data || e.data.ysmund !== 'start') return; game = e.origin; if (P.human) start(); else say('failed', { code: 'no-key' }); });
})();

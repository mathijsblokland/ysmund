// The page behind check.html: runs Cloudflare Turnstile and gives the answer to the game around it, and to nobody else.
// The answer works once and for a few minutes; the database asks Cloudflare whether it is real (supabase/README.md).
(function () {
  const P = (window.ONLINE || {})[window.ONLINE_USE || 'test'] || {}, OURS = /^(https:\/\/(play|test)\.ysmund\.app|https:\/\/mathijsblokland\.github\.io|capacitor:\/\/localhost|https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
  let game = null;
  const say = (what, token) => game && window.parent.postMessage({ ysmund: what, token }, game);
  function start() {
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onerror = () => say('failed');
    s.onload = () => window.turnstile.render('#box', { sitekey: P.human, theme: 'dark', action: 'code', appearance: 'interaction-only', retry: 'never',
      callback: t => say('token', t), 'error-callback': () => { say('failed'); return true; }, 'expired-callback': () => say('failed'), 'timeout-callback': () => say('failed'), 'unsupported-callback': () => say('failed'), 'before-interactive-callback': () => say('show') });
    document.head.appendChild(s);
  }
  window.addEventListener('message', e => { if (game || e.source !== window.parent || !OURS.test(e.origin) || !e.data || e.data.ysmund !== 'start') return; game = e.origin; if (P.human) start(); else say('failed'); });
})();

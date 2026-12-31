// Before a code goes to an email address: are you a person? Almost always you notice nothing; sometimes there is a box to tick.
// Shows check.html of our own site in a small window and waits for its answer. Used by js/online.js, also in dashboard/.
(function () {
  const WAIT = 25000, SLOW = 8000;   // slow: then the window comes in sight, so that you see that something is going on
  const wrong = (kind, code) => Object.assign(new Error(code || kind), { kind, code });
  // page: the address of check.html. words: { title, stop } for when the player has to do something.
  function check(page, words) {
    return new Promise((done, fail) => {
      const home = new URL(page).origin, box = document.createElement('div'), frame = document.createElement('iframe'), before = document.activeElement; let timer = null, slow = null, began = false;
      const hidden = 'position:fixed;left:0;bottom:0;width:320px;height:80px;opacity:0;pointer-events:none;z-index:-1';
      const end = f => { clearTimeout(timer); clearTimeout(slow); window.removeEventListener('message', hear); document.removeEventListener('keydown', key, true); box.remove(); f(); };
      const key = e => { if (e.key === 'Escape') { e.stopPropagation(); end(() => fail(wrong('stopped'))); } };
      function show() {
        if (box.querySelector('button')) return; box.removeAttribute('aria-hidden'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', words.title);
        box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;background:rgba(6,9,13,.88);color:#F3EBDA;font-size:17px;text-align:center';
        frame.style.cssText = 'border:0;width:304px;max-width:100%;height:80px'; frame.removeAttribute('tabindex');
        const t = document.createElement('p'); t.textContent = words.title; t.style.margin = '0'; box.insertBefore(t, frame);
        const b = document.createElement('button'); b.type = 'button'; b.id = 'humanstop'; b.textContent = words.stop; b.style.cssText = 'min-height:44px;padding:0 22px;border-radius:10px;border:1px solid #5A6872;background:none;color:inherit;font:inherit'; b.onclick = () => end(() => fail(wrong('stopped'))); box.appendChild(b);
        document.addEventListener('keydown', key, true); b.focus();
      }
      function hear(e) {
        if (e.origin !== home || e.source !== frame.contentWindow || !e.data) return; const what = e.data.ysmund;
        if (what === 'show') { clearTimeout(timer); show(); }
        else if (what === 'token' && typeof e.data.token === 'string' && e.data.token) end(() => { if (before && before.focus) before.focus(); done(e.data.token); });
        else if (what === 'failed') end(() => fail(wrong('human', String(e.data.code || 'refused').slice(0, 40))));
      }
      box.id = 'human'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = hidden; frame.tabIndex = -1; frame.title = words.title; frame.style.cssText = 'border:0;width:304px;height:80px';
      frame.onload = () => { began = true; frame.contentWindow.postMessage({ ysmund: 'start' }, home); }; frame.src = page; box.appendChild(frame);
      window.addEventListener('message', hear); document.body.appendChild(box);
      timer = setTimeout(() => end(() => fail(wrong(navigator.onLine === false ? 'offline' : 'human', began ? 'no-answer' : 'no-page'))), WAIT); slow = setTimeout(show, SLOW);
    });
  }
  window.HUMAN = { check };
})();

// The page behaves like an app, not like a web page: no pinch or double-tap zoom, no selecting text and no dragging
// pictures. The map and the skill tree have their own dragging and zooming (engine.js) and are not touched by this.
// Most of it is CSS (index.html, "an app, not a page"); this is what CSS cannot do. A phone on its side sees #turn.
(function () {
  const typing = e => !!(e.target && e.target.closest && e.target.closest('input,textarea'));
  // iPhones ignore user-scalable=no in the browser: stop the pinch itself.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('selectstart', e => { if (!typing(e)) e.preventDefault(); });
  // The menu of a long press (save picture, copy). A mouse keeps its right click.
  document.addEventListener('contextmenu', e => { if (!typing(e) && window.matchMedia && matchMedia('(pointer:coarse)').matches) e.preventDefault(); });
  // Android can hold the installed app upright; an iPhone cannot, and shows #turn instead.
  try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait'); if (p && p.catch) p.catch(() => {}); } catch (e) {}
})();

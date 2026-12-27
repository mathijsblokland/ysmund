// A hero as a file: to keep a copy, or to take a hero to another phone, another address or the app.
// The file is JSON: { game, format, version, saved, hero }. 'hero' is the save as the game keeps it (S).
// A file can come from anyone, so reading one checks it and takes out every bit of code before the game sees it.
(function () {
  const FORMAT = 1, SAVE_V = 3, MAX = 4e6;
  const plain = o => o && typeof o === 'object' && !Array.isArray(o);
  // Texts in a save may hold simple marks (<b>, <p>...), never attributes, links or scripts.
  const clean = t => t.replace(/<(?!\/?(?:b|i|em|strong|p|br|ul|li)\s*\/?>)/gi, '&lt;');
  function scrub(v, deep) {
    if (deep > 40) throw new Error('too deep');
    if (typeof v === 'string') return clean(v);
    if (Array.isArray(v)) return v.map(x => scrub(x, deep + 1));
    if (plain(v)) { const o = {}; for (const k of Object.keys(v)) if (!['__proto__', 'constructor', 'prototype'].includes(k)) o[clean(k)] = scrub(v[k], deep + 1); return o; }
    return v;
  }
  const pack = hero => JSON.stringify({ game: 'ysmund', format: FORMAT, version: window.VERSION, saved: new Date().toISOString(), hero: Object.assign({}, hero, { sessionStart: undefined, slot: undefined }) });
  const fileName = hero => `Ysmund ${String(hero.name).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 30) || 'hero'} level ${hero.level}.json`;
  // Gives { hero } or { error }: 'notours' (not a file of this game), 'newer' (made by a newer version) or 'broken'.
  function read(text) {
    if (typeof text !== 'string' || text.length > MAX) return { error: 'notours' };
    let f; try { f = JSON.parse(text); } catch (e) { return { error: 'notours' }; }
    if (!plain(f) || f.game !== 'ysmund' || !plain(f.hero)) return { error: 'notours' };
    if (f.format > FORMAT || f.hero.v > SAVE_V) return { error: 'newer' };
    try {
      const h = scrub(f.hero, 0), R = window.RULES, has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
      const nums = ['level', 'xp', 'gold', 'hp'].every(k => Number.isFinite(h[k]));
      const C = window.CHAPTERS[h.world ? 'world' : h.chapter];
      if (h.v !== SAVE_V || !nums || h.level < 1 || h.level > R.maxLevel || typeof h.name !== 'string' || !h.name.trim() || h.name.length > 40) return { error: 'broken' };
      if (!has(R.races, h.race) || !has(R.classes, h.cls) || !C || !has(C.scenes, h.scene)) return { error: 'broken' };
      if (![h.perks, h.pile].every(Array.isArray) || ![h.flags, h.items, h.conditions, h.skills].every(plain)) return { error: 'broken' };
      if (h.perks.some(p => !has(R.perks, p))) return { error: 'broken' };
      delete h.slot; delete h.sessionStart;
      return { hero: h };
    } catch (e) { return { error: 'broken' }; }
  }
  // Hands the file to the player: the share sheet on a phone that can share files, else a download.
  // Gives 'shared', 'saved' or 'stopped' (the player closed the share sheet).
  async function hand(name, text) {
    const app = window.DEVICE ? await window.DEVICE.shareFile(name, text) : null; if (app) return app;
    const file = typeof File !== 'undefined' ? new File([text], name, { type: 'application/json' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && window.matchMedia && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ files: [file], title: name }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'stopped'; }
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    return 'saved';
  }
  window.SAVEFILE = { pack, fileName, read, hand, SAVE_V };
})();

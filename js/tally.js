// Numbers about heroes of players without an account, only after the game told them (engine.js), until they switch it off in the menu. They help to make the
// game better: how far do people get? Never the name of a hero, the whole save or anything else that tells who it is.
// Every hero gets a random number for this, that is not used anywhere else. Heroes with an account count there instead.
(function () {
  const NET = window.ONLINE_API, LATER = 30000, STATS = ['tests', 'passed', 'fights', 'deaths', 'journeys', 'deals', 'tradeProfit', 'crafted', 'tavernGames'];
  let game = null, timer = null, line = Promise.resolve(), trouble = '';
  const pick = (o, keys) => { const r = {}; for (const k of keys) if (o && o[k] != null) r[k] = o[k]; return r; };
  // The only things that are sent. The database makes its own numbers of these again.
  function numbers(h) {
    const quests = {}; for (const q of ['q_hollow', 'q_crown']) if (h.quests && h.quests[q]) quests[q] = true;
    const n = { ...pick(h, ['race', 'cls', 'bg', 'level', 'gold', 'earned', 'played', 'times', 'world', 'place', 'version']), time: { day: h.time ? h.time.day : h.day || 1 }, flags: pick(h.flags, ['outcome', 'outcome1', 'outcome2', 'outcome3']), quests, stats: pick(h.stats, STATS) };
    if (h.passed) n.passed = {}; return n;
  }
  const mine = () => NET.read().tally || {}, note = f => NET.change(m => { m.tally = m.tally || {}; f(m.tally); });
  async function forgetAll(ids, how) { for (const uid of ids) { const t = (mine().of || {})[uid]; if (t) await NET.open(how, { p_id: t.id }); note(m => { delete m.of[uid]; }); } }
  async function go(opts) {
    if (!NET.on() || !game) return;
    for (const id of mine().gone || []) { await NET.open('tally_left', { p_id: id }); note(m => { m.gone = m.gone.filter(x => x !== id); }); }   // deleted on this phone
    const known = NET.read().heroes || {}, of = mine().of || {};
    if (!game.yes()) return forgetAll(Object.keys(of), 'tally_off');          // switched off: the numbers are cut loose from this phone
    await forgetAll(Object.keys(of).filter(uid => (known[uid] || {}).rev), 'tally_forget');    // counts with the account now
    if (NET.user) return;
    let wrong = null;
    for (const { hero } of game.heroes()) try {
      if (known[hero.uid]) continue;   // belongs to an account
      const n = numbers(hero), now = JSON.stringify(n), t = (mine().of || {})[hero.uid] || { id: window.SAVEFILE.newId() }; if (t.last === now) continue;
      note(m => { m.of = m.of || {}; m.of[hero.uid] = t; });                   // first remember the number, or it could never be taken back
      const day = new Date().toDateString(), first = mine().day !== day; await NET.open('tally', { p_id: t.id, p_hero: n, p_first: first }, opts); note(m => { m.day = day; m.of[hero.uid] = { id: t.id, last: now }; });
    } catch (e) { if (e.kind !== 'other') throw e; wrong = e; }   // one strange hero does not stop the others
    if (wrong) throw wrong;
  }
  // Never in the way: without a connection it waits for the next time.
  const send = opts => { clearTimeout(timer); timer = null; return (line = line.then(() => go(opts)).then(() => { trouble = ''; }, e => { trouble = (e.kind || 'other') + ': ' + e.message; })); };
  window.TALLY = { numbers, send, id: uid => { const t = (mine().of || {})[uid]; return t && t.last ? t.id : ''; }, get trouble() { return trouble; },
    // The player deleted a hero.
    lost(h) { const t = h && (mine().of || {})[h.uid]; if (!t) return; note(m => { delete m.of[h.uid]; if (t.last) m.gone = (m.gone || []).concat(t.id); }); send(); },
    use(g) { game = g; }, touch() { if (timer == null && NET.on() && game && game.yes() && !NET.user) timer = setTimeout(() => send(), LATER); } };
})();

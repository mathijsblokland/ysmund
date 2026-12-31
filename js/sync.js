// Keeps the heroes on this phone and the ones online the same (js/online.js, supabase/README.md). No screens here.
// The phone always saves first and never waits for this. Two saves are never mixed: when both the phone and another phone
// played on, the player chooses, and the other save is kept as an earlier save.
// Per hero this phone remembers { rev, sum, sent }: the number online, a short sum of the save that has that number, and
// of the saves that were on their way since then (an answer may get lost when the game closes).
(function () {
  const NET = window.ONLINE_API, LATER = 20000, REST = 15000, COLS = 'id,rev,name,race,cls,level,day,chapter,passed,game_version,save_v,saved_at,deleted_at';
  let game = null, timer = null, last = 0, line = Promise.resolve(), full = null, again = null;
  const later = new Set();   // questions the player wants to answer later
  const state = { busy: false, problem: '', waiting: [], asks: [] };

  // The same hero gives the same sum on every phone: the order of things does not count, nor which journal it is in.
  const sorted = v => Array.isArray(v) ? v.map(x => x === undefined ? null : sorted(x)) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = sorted(v[k]); return o; }, {}) : v;
  const bare = h => { const o = Object.assign({}, h); delete o.slot; delete o.sessionStart; return o; };
  function sum(h) {
    const t = JSON.stringify(sorted(bare(h))); let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36) + t.length.toString(36);
  }
  const book = id => (NET.read().heroes || {})[id];
  const note = (id, v) => NET.change(m => { m.heroes = m.heroes || {}; if (v) m.heroes[id] = v; else delete m.heroes[id]; });
  const here = id => game.heroes().find(x => x.hero.uid === id);
  const older = v => { const a = String(v).split('.').map(Number), b = String(window.VERSION).split('.').map(Number); for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };   // made by a newer game than this one
  const read = save => window.SAVEFILE.read(JSON.stringify({ game: 'ysmund', format: 1, hero: save }));
  const ask = q => { state.asks = state.asks.filter(x => x.id !== q.id).concat(q); };
  const answered = id => { later.delete(id); state.asks = state.asks.filter(x => x.id !== id); };
  // Goes on with the next hero after a problem with one; stops when nothing can work now.
  const each = async (list, f) => { for (const x of list) try { await f(x); } catch (e) { if (['offline', 'wait', 'ended'].includes(e.kind)) throw e; state.problem = 'other'; } };

  // Puts the online save on the phone. was: the sum of the save it takes the place of; if that changed meanwhile, not now.
  function take(id, online, was) {
    const r = read(online.save), l = here(id); if (r.error === 'newer') { state.problem = 'update'; return false; } if (r.error || r.hero.uid !== id) { state.problem = 'other'; return false; }
    if (l ? sum(l.hero) !== was : was) return false;
    const i = game.put(r.hero, l ? l.slot : null); if (i < 0) return false;
    note(id, { rev: online.rev, sum: sum(r.hero) }); answered(id); if (l) game.replaced(i); return true;
  }
  const fetchOne = async id => (await NET.signed(`/rest/v1/heroes?select=rev,save&id=eq.${id}`, { method: 'GET' }))[0];

  // Sends one hero. Answers with the status of save_hero.
  async function send(l, chosenRev, opts) {
    const id = l.hero.uid, b = book(id) || { rev: 0 }, s = sum(l.hero); note(id, { ...b, sent: (b.sent || []).filter(x => x !== s).concat(s).slice(-20) });
    const r = await NET.run('save_hero', { p_id: id, p_rev: chosenRev == null ? b.rev : chosenRev, p_save: bare(l.hero), p_chosen: chosenRev != null }, opts);
    if (r.status === 'saved') {
      if (here(id)) note(id, { rev: r.rev, sum: s }); else NET.change(m => { delete (m.heroes || {})[id]; m.gone = { ...m.gone, [id]: r.rev }; });   // deleted here while it was on its way
      answered(id);
    } else if (r.status === 'update') state.problem = 'update';
    else await settle(id, { rev: r.rev, deleted: r.deleted, saved_at: r.saved_at, save: r.hero }, opts);
    return r.status;
  }
  // Online there is another number than this phone knows, and the phone has a save that is not online.
  async function settle(id, online, opts) {
    const l = here(id); if (!l) return; const b = book(id) || {}, s = sum(l.hero), theirs = online.save ? sum(online.save) : '';
    if (theirs && theirs === s) { note(id, { rev: online.rev, sum: s }); return answered(id); }
    // The number online never goes down, unless a backup was put back (tools/database.mjs). Then this phone knows more: its save goes online, and the older one is kept as an earlier save.
    if (theirs && !online.deleted && b.rev > online.rev) return void await send(l, online.rev, opts);
    if (theirs && (b.sent || []).includes(theirs)) { note(id, { rev: online.rev, sum: theirs }); await send(l, null, opts); return; }   // our own save; only the answer got lost
    ask({ id, rev: online.rev, deleted: !!online.deleted, saved_at: online.saved_at, phone: brief(l.hero), online: online.save ? brief(online.save) : null });
  }
  const brief = h => ({ name: h.name, level: h.level, day: h.time ? h.time.day : h.day || 1, chapter: h.chapter });
  const changed = l => { const b = book(l.hero.uid); return !b || !b.sum || b.sum !== sum(l.hero); };

  // ---------- heroes belong to an account ----------
  // Signing out takes the heroes off this phone, once they are online for certain. What cannot go online now stays, and is
  // put aside (KEPT) as soon as someone else signs in here, until its own player is back.
  const KEPT = who => 'ysmund_kept_' + who, kept = who => { try { return JSON.parse(window.DEVICE.store.get(KEPT(who)) || '[]') || []; } catch (e) { return []; } };
  const keep = (who, list) => { if (list.length) window.DEVICE.store.set(KEPT(who), JSON.stringify(list)); else window.DEVICE.store.remove(KEPT(who)); };
  const safe = l => !changed(l) && (book(l.hero.uid) || {}).rev > 0 && !state.asks.some(q => q.id === l.hero.uid);
  // m: what the phone remembered of the player before. Every hero of that account leaves the journals.
  function handOver(m) {
    const theirs = game.heroes().filter(l => (m.heroes || {})[l.hero.uid]); if (!theirs.length) return;
    keep(m.user, kept(m.user).concat(theirs.filter(l => !safe(l)).map(l => ({ hero: bare(l.hero), book: m.heroes[l.hero.uid] }))));   // first put aside, then take away
    for (const l of theirs) game.drop(l.slot);
  }
  function comeBack() {
    const who = NET.user, list = kept(who); if (!list.length) return;
    keep(who, list.filter(k => { if (here(k.hero.uid)) return false; if (game.put(k.hero, null) < 0) { state.waiting.push({ id: k.hero.uid, name: k.hero.name, level: k.hero.level, why: 'room' }); return true; } note(k.hero.uid, k.book); return false; }));
  }

  async function pushNow(opts) { await each(game.heroes().filter(l => changed(l) && !state.asks.some(q => q.id === l.hero.uid)), l => send(l, null, opts)); }
  async function fullNow() {
    const list = await NET.signed('/rest/v1/heroes?select=' + COLS, { method: 'GET' }), online = new Map(list.map(r => [r.id, r])); state.problem = ''; state.waiting = []; state.asks = state.asks.filter(q => here(q.id)); comeBack(); const aside = new Set(kept(NET.user).map(k => k.hero.uid));
    // Deleted on this phone. Did another phone play on after that? Then the hero comes back.
    await each(Object.entries(NET.read().gone || {}), async ([id, rev]) => {
      const r = online.get(id); if (r && !r.deleted_at && r.rev === rev && !here(id)) { const a = await NET.run('delete_hero', { p_id: id, p_rev: rev }); if (a.status === 'deleted') online.delete(id); else game.back(r.name); }
      else if (r && !r.deleted_at && !here(id)) game.back(r.name);
      NET.change(m => { delete m.gone[id]; });
    });
    await each(game.heroes(), async l => {
      const id = l.hero.uid, r = online.get(id), b = book(id), mine = changed(l); online.delete(id);
      if (!r) { if (b) note(id, null); await send(l); return; }
      if (b && r.rev === b.rev && !r.deleted_at) { answered(id); if (mine) await send(l); return; }
      if (r.deleted_at) {
        if (b && !mine && game.open() !== l.slot) { game.drop(l.slot); note(id, null); answered(id); return; }
        return ask({ id, rev: r.rev, deleted: true, saved_at: r.deleted_at, phone: brief(l.hero), online: null });
      }
      if (older(r.game_version)) { state.problem = 'update'; return; }
      const o = await fetchOne(id); if (!o || !o.save) return;
      if (b && !mine && o.rev > b.rev) take(id, o, b.sum); else await settle(id, { ...o, saved_at: r.saved_at });
    });
    // An account has places for its heroes (supabase: my_places). Who has none rests: safe online, not on a phone.
    let rest = new Set(); try { const p = await NET.run('my_places'); rest = new Set(p.resting); NET.change(m => { m.places = p.places; }); } catch (e) { if (e.kind !== 'other') throw e; }   // a database that is behind knows no places
    for (const l of game.heroes()) if (rest.has(l.hero.uid) && safe(l) && game.open() !== l.slot) { state.waiting.push({ id: l.hero.uid, name: l.hero.name, level: l.hero.level, why: 'rest' }); game.drop(l.slot); note(l.hero.uid, null); game.rests(l.hero.name); }
    // Heroes that are only online: the one you played last comes first. Taken off this phone (away)? Then only when asked.
    await each([...online.values()].filter(r => !r.deleted_at && !aside.has(r.id)).sort((a, b) => String(b.saved_at).localeCompare(String(a.saved_at))), async r => {
      const wait = why => state.waiting.push({ id: r.id, name: r.name, level: r.level, why, living: !r.passed }); if (rest.has(r.id)) return wait('rest'); if ((NET.read().away || {})[r.id]) return wait('away'); if (older(r.game_version)) return wait('update');
      if (!game.room(r.passed)) return wait('room'); const o = await fetchOne(r.id); if (o && o.save && !take(r.id, o, '')) wait('other');
    });
    NET.change(m => { m.at = Date.now(); m.elsewhere = state.waiting.filter(w => w.living).length; });   // these keep their place, wherever they are
  }
  // One thing at a time, in order. What goes wrong ends up in state.problem; the phone has everything, so nothing is lost.
  function queue(f) {
    const job = line.then(async () => {
      if (!NET.user || !game) return; state.busy = true; game.show();
      try { await f(); if (state.problem === 'offline' || state.problem === 'wait') state.problem = ''; } catch (e) { state.problem = e.kind || 'other'; }
      state.busy = false; game.show();
    });
    line = job.catch(() => { state.busy = false; }); return line;
  }
  const push = opts => { clearTimeout(timer); timer = null; return NET.user ? queue(() => pushNow(opts)) : line; };
  const sync = now => { if (now && full && NET.user) return (again = again || full.then(() => { again = null; return sync(true); }));   // asked for while one is under way: look once more after it
    if (!NET.user || full || (!now && Date.now() - last < REST)) return full || line; last = Date.now(); return (full = queue(fullNow).then(() => { full = null; })); };

  window.SYNC = {
    state, sum, push, sync, use(g) { game = g; },
    // After every save on the phone: a little later it goes online, together with what follows.
    touch() { if (NET.user && timer == null) timer = setTimeout(() => push(), LATER); },
    // The player deleted a hero here.
    forget(h) { const b = h && book(h.uid); if (!h || !h.uid) return; answered(h.uid); if (b) NET.change(m => { delete m.heroes[h.uid]; if (b.rev) m.gone = { ...m.gone, [h.uid]: b.rev }; }); if (NET.user) sync(true); },
    handOver, dropKept(who) { if (who) keep(who, []); },
    // Before signing out: brings everything online and answers with the names of heroes that are not safe there yet.
    async ready() { await sync(true); return game.heroes().filter(l => !safe(l)).map(l => l.hero.name); },
    // Signs out and takes the heroes of this account off the phone. What is not online yet stays here, for when this player is back.
    async leave() {
      await line.catch(() => {}); const all = game.heroes(), go = all.filter(safe); for (const l of all) if (!safe(l) && !book(l.hero.uid)) note(l.hero.uid, { rev: 0 });
      await NET.signOut(); for (const l of go) { game.drop(l.slot); note(l.hero.uid, null); } state.asks = []; state.waiting = []; state.problem = ''; later.clear(); NET.change(m => { delete m.away; delete m.places; delete m.elsewhere; });
    },
    // Takes one hero off this phone and keeps it online. False when the newest progress could not go online: then it stays.
    async takeOff(id) {
      await push(); let ok = false;
      await queue(async () => { const l = here(id); if (!l || !safe(l)) return; NET.change(m => { m.away = { ...m.away, [id]: 1 }; }); game.drop(l.slot); note(id, null); ok = true; });
      if (ok) await sync(true); return ok;
    },
    // Brings it back. False when there is no empty journal, or no connection.
    async bring(id) { NET.change(m => { if (m.away) delete m.away[id]; }); await sync(true); return !!here(id); },
    // The first question that is waiting for an answer. again: also the ones that had to wait.
    question(again) { if (again) later.clear(); return state.asks.find(q => !later.has(q.id)); },
    wait(id) { later.add(id); },
    keepPhone: q => queue(async () => { const l = here(q.id); answered(q.id); if (l) try { await send(l, q.rev); } catch (e) { ask(q); throw e; } }),
    keepOnline: q => queue(async () => {
      const l = here(q.id); if (!l) return answered(q.id);
      if (q.deleted) { game.drop(l.slot); note(q.id, null); return answered(q.id); }
      const was = sum(l.hero); await NET.run('keep_other', { p_id: q.id, p_save: bare(l.hero) }); const o = await fetchOne(q.id);
      if (o && o.save) take(q.id, o, was);
    }),
    // Earlier saves of the heroes that are on this phone and whose story goes on.
    async earlier() {
      const all = await NET.signed('/rest/v1/hero_backups?select=id,hero_id,level,day,reason,created_at&order=id.desc', { method: 'GET' });
      return all.map(b => { const l = here(b.hero_id); return l && !l.hero.passed && { ...b, name: l.hero.name }; }).filter(Boolean);
    },
    // Goes back to an earlier save. What you have now goes online first and becomes an earlier save itself.
    async goBack(b) {
      let ok = false; await push();
      await queue(async () => {
        const l = here(b.hero_id), k = book(b.hero_id); if (!l || changed(l) || !k) return; const was = sum(l.hero);
        const [x] = await NET.signed(`/rest/v1/hero_backups?select=save&id=eq.${b.id}`, { method: 'GET' }), r = x && read(x.save); if (!r || r.error) { state.problem = 'other'; return; }
        const h = game.fix(r.hero), a = await NET.run('save_hero', { p_id: b.hero_id, p_rev: k.rev, p_save: bare(h), p_chosen: true }); if (a.status === 'saved') ok = take(b.hero_id, { rev: a.rev, save: h }, was);
      });
      if (!ok) throw NET.trouble(['offline', 'wait', 'ended'].includes(state.problem) ? state.problem : 'other');
    }
  };
})();

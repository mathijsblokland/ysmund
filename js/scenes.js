// The course of the story: which scene you are in, which choices you see, what a choice brings, and what the hero
// remembers of it. Nothing about how it looks: the screens, the fights and the rules stand in js/engine.js.
// What happens in the scenes stands in data/story; js/story.js turns that into the scenes used here.
//
// E is what the engine lends: E.S is the hero being played, E.CH takes the chapter that is on the page.
(window.PARTS = window.PARTS || {}).scenes = function (E) {
  const H = window.H, { R, ui, val, L, iname, shuffle, isNight, passTime, addXp, clamp, save, render, levelGate, renderInter, startFight, openView, openMarket, openCraft, openStables, openStore, searchStop, showCheck, storyDc, storyGrown, choiceBonus, crewWith, lookOver } = E;

  function chapter() { const S = E.S; return S && S.world ? window.CHAPTERS.world : window.CHAPTERS[S.chapter]; }
  // Is there a chapter with this number? The chapters in the open world say so themselves (part: 3 in a story file).
  H.written = n => !!(window.CHAPTERS || {})[n] || !!(((window.CHAPTERS || {}).world || {}).written || {})[n];

  // ---------- from one scene to the next ----------
  function go(id) {
    const S = E.S;
    const CH = E.CH = chapter(), sc = CH.scenes[id];
    if (!sc) { console.error('Unknown scene', id); FAULTS.note('Unknown scene ' + id, new Error().stack); return; }
    if (sc.redirect) { const r = sc.redirect(S); if (r) return go(r); }
    if (S.via && S.via.dest === id && S.via.scene !== id) { S.mem = S.mem || {}; S.mem['reach|' + S.via.scene + '|' + id] = 1; }
    if (S.via && S.via.scene !== id) S.via = null;
    S.scene = id; S.fight = null; S.report = null; S.inter = null; S.lastTry = null; S.tests = []; S.step = null;
    if (sc.enter) sc.enter(S);
    clamp(); save(); levelGate(render);
  }
  // Opening a journal: on from where you closed it. Nothing happens twice (you do not arrive again) and nothing is skipped: a test
  // you were in the middle of (S.tests) and an outcome you had not left yet (S.step) are in the save (tests/closing.test.js).
  function resume() {
    const S = E.S;
    const CH = E.CH = chapter();
    if (!S.step && S.scene === 'w_travel' || !CH.scenes[S.scene]) return go(hub());   // journals from before S.step could end up nowhere
    const sc = CH.scenes[S.scene]; if (sc.open) sc.open(S);
    save(); if ((S.tests || []).length || S.step || S.fight) render(); else levelGate(render);
  }

  // ---------- story memory ----------
  // The world remembers what you did, for every choice in every scene (S.mem):
  // 1. A choice that does something (a test, a conversation, a reward) is taken once.
  //    It is not offered again, success or failure. Mark a choice repeat: true to allow it again (shops, rest, gambling).
  // 2. Choices that are different ways to reach the same place (charm, threaten, sneak, fight...) are approaches.
  //    Once you got there, the approaches disappear and a plain way back takes their place.
  //    Give a choice again: 'Go inside' to set the text of that way back.
  // What the story remembers about a choice is keyed by its name (id: 'ask-rurik'), so you can change its text or add
  // a choice before it. A name never changes: saves know it. Every choice that is remembered has one (tests/choice-names.test.js).
  const memKey = (scene, c, i) => scene + '#' + (c.id || (typeof c.t === 'string' ? c.t : i));
  function successDest(c) {
    const S = E.S;
    const d = c.check ? val(c.ok && c.ok.go, S) : c.fight ? val(chapter().encounters[c.fight].win, S) : val(c.go, S);
    return d && d !== '@after' ? d : null;
  }
  //    stay: true keeps a choice that also does something else (driving off the wolves you slipped past before).
  const isApproach = c => !c.stay && !c.repeat && !c.cooldown && !c.cost && !c.event && !!(c.check || c.fight || c.need || c.txt);
  const remembers = c => !c.repeat && !c.cooldown && !c.fight && !!(c.check || c.txt);
  function visibleChoices(sc) {
    const S = E.S;
    S.mem = S.mem || {};
    const id = S.scene, out = [], back = {};
    (sc.choices || []).forEach((c, i) => {
      if (S.passed && c.badge === '@chapter') return;   // the main story is over for this hero
      if (c.show && !c.show(S)) return;
      if (c.crew && !(window.CARAVAN && crewWith(S, c.crew))) return;
      if (c.once && S.flags[c.once]) return;
      if (remembers(c) && S.mem[memKey(id, c, i)]) return;
      if (isApproach(c)) { const d = successDest(c); if (d && d !== id && S.mem['reach|' + id + '|' + d]) { if (!back[d]) back[d] = c.again || null; return; } }
      out.push(Object.assign({ _i: i }, c));
    });
    Object.keys(back).forEach(d => {
      if (out.some(c => !isApproach(c) && successDest(c) === d)) return;
      const title = (chapter().scenes[d] || {}).title || d;
      const leave = out.findIndex(c => /^(Leave|Back)\b/.test(typeof c.t === 'string' ? c.t : ''));
      const way = { t: back[d] || ui('returnTo', { t: title }), go: d, _back: true };
      if (leave > -1) out.splice(leave, 0, way); else out.push(way);
    });
    // The start of a new chapter comes first, in its own colour: that is where the story goes on.
    // Craft, trade and travel open other screens: always at the bottom, in that order.
    // The way back always stands last, below everything else.
    const wayBack = c => !c._back && isBack(c) && !c.txt && !c.fx;
    const rank = c => wayBack(c) ? 4 : ({ '@chapter': -1, '@craft': 1, '@market': 2, '@store': 2, '@peace': 2, '@map': 3 })[c.badge || c.go] || 0;
    out.sort((a, b) => rank(a) - rank(b));
    // instead: 'throw-food' · a choice you have because of a thing you carry can take the place of another one.
    const gone = new Set(out.map(c => c.instead).filter(Boolean));
    return gone.size ? out.filter(c => !gone.has(c.id)) : out;
  }
  // A choice marked day: true is closed at night (shops, offices, the abbey).
  // Someone you can take along (meet) you can always look over, also without a free seat.
  const meets = c => (c.meet || !c.need || c.need(E.S)) && !(c.day && isNight()) && !cooling(c);
  // Choices with a cooldown can be taken `limit` times (default 1); then they rest for `cooldown` days.
  // The days count from the first try. Keeps gold farms out (arm-wrestling, dice). A choice with an id is
  // counted by its id, so its text can change (a rising stake).
  const nowDay = () => E.S.time ? E.S.time.day : (E.S.day || 1);
  const coolKey = c => memKey(E.S.scene, c, c._i);
  function coolState(key) {
    const S = E.S;
    const v = (S.cool || {})[key]; if (v == null) return { n: 0, until: 0 };
    const st = typeof v === 'number' ? { n: 99, until: v } : v;     // older saves stored only the day
    return st.until <= nowDay() ? { n: 0, until: 0 } : st;
  }
  const cooling = c => !!(c.cooldown && coolState(coolKey(c)).n >= (c.limit || 1));
  // How many times a choice was taken in its current period (for stakes that rise each try).
  H.tries = (S_, scene, id) => coolState(scene + '#' + id).n;
  function snapshot() { const S = E.S; return { gold: S.gold, hp: S.hp, rep: Object.assign({}, S.rep), repPart: Object.assign({}, S.repPart || {}), items: Object.assign({}, S.items), flags: Object.assign({}, S.flags), quests: Object.assign({}, S.quests || {}), conds: Object.assign({}, S.conditions), extra: (S.extra || []).slice() }; }
  function changes(a) {
    const S = E.S;
    const out = [];
    if (S.gold !== a.gold) out.push([S.gold > a.gold ? 'good' : 'bad', `${S.gold > a.gold ? '+' : '−'}${Math.abs(S.gold - a.gold)} ${ui('gold').toLowerCase()}`]);
    if (S.hp < a.hp) out.push(['bad', `−${a.hp - S.hp} ${ui('hp').toLowerCase()}`]);
    if (S.hp > a.hp) out.push(['good', `+${S.hp - a.hp} ${ui('hp').toLowerCase()}`]);
    R.factions.forEach(f => { const d = S.rep[f] - a.rep[f]; if (d) out.push([d > 0 ? 'good' : 'bad', `${d > 0 ? '+' : '−'} ${L().ui.factions[f]}`]);
      else if (((S.repPart || {})[f] || 0) > ((a.repPart || {})[f] || 0)) out.push(['good', ui('repALittle', { f: L().ui.factions[f] })]); });
    Object.keys(S.items).forEach(k => { const d = (S.items[k] || 0) - (a.items[k] || 0); if (d > 0) out.push(['gain', `${ui('gained')}: ${iname(k)}`, 'item:' + k]); });
    Object.keys(a.items).forEach(k => { if ((S.items[k] || 0) < a.items[k]) out.push(['bad', `${ui('lost')}: ${iname(k)}`, 'item:' + k]); });
    (chapter().clues || []).forEach(k => { if (S.flags[k] && !a.flags[k]) out.push(['clue', `${ui('newClue')}: ${L().clues[k] || k}`]); });
    Object.keys(S.quests || {}).forEach(k => { if (S.quests[k] !== a.quests[k]) out.push(['clue', `${S.quests[k] === 'done' ? ui('questDone') : ui('questNew')}: ${(chapter().quests[k] || {}).title || k}`]); });
    Object.keys(S.conditions).forEach(k => { if (!a.conds[k]) out.push([(R.conditions[k] || {}).good ? 'good' : 'bad', (L().conditions[k] || [k])[0]]); });
    const nb = (S.extra || []).length - a.extra.length; if (nb > 0) { const c = S.extra[S.extra.length - 1]; out.push([c === 'blessing' ? 'good' : 'bad', `+ ${L().cards[c]} ${ui('card')}`]); }
    return out;
  }
  // sure: you looked them over, and they come along.
  function choose(i, sure) {
    const S = E.S;
    const sc = chapter().scenes[S.scene]; const c = visibleChoices(sc)[i]; if (!c || !meets(c)) return;
    if (c.meet && !sure) return lookOver(val(c.meet, S), () => choose(i, true));
    const before = snapshot();
    H.repWhy = String(val(c.t, S) || '').replace(/<[^>]*>|\*\*?/g, '').replace(/\s*\(\d+ crowns?\)$/, '').trim();   // the reason under Reputation
    if (c.once) S.flags[c.once] = true;
    if (c.cooldown) S.pendingCool = { key: coolKey(c), days: c.cooldown };   // counted once the outcome is in
    S.mem = S.mem || {};
    S.lastTry = null;
    if (c._i != null && remembers(c)) { const k = memKey(S.scene, c, c._i); S.mem[k] = 1; if (!c.once) S.lastTry = k; }
    S.via = c._i != null && isApproach(c) ? { scene: S.scene, dest: successDest(c) } : null;
    if (c.cost) { S.day = (S.day || 1) + c.cost; if (S.act === 2) S.nights += c.cost; S.pendingCity = true; }
    if (c.time && S.world) passTime(S, c.time);
    if (c.spend && c.uses) window.H.spendOne(S, c.uses);   // spend: it uses up one of what it asks for
    // Tests you can repeat (repeat or cooldown) are practice: they give no test experience. New things do.
    if (c.check) showCheck({ k: c.check[0], dc: storyDc(c), bonus: choiceBonus(c), practice: !!(c.repeat || c.cooldown || (S.tried || {})[S.lastTry]), what: 'choice', p: { at: placeOf(c), before } });
    else { S.lastCheck = null; resolve(c, '', before); }
  }
  // A choice in a save: its place in the scene, and its text to be sure that an update did not put another one there.
  const placeOf = c => c._i == null ? null : { i: c._i, key: memKey(E.S.scene, c, c._i) };
  function choiceAt(at) { const S = E.S; const c = at && ((chapter().scenes[S.scene] || {}).choices || [])[at.i]; return c && memKey(S.scene, c, at.i) === at.key ? Object.assign({ _i: at.i }, c) : null; }
  function hub() { const S = E.S; const c = chapter(); return c.hub ? c.hub(S) : 'square'; }
  // An empty deck is shuffled again from the chapter's own list (chapter.decks), so the road never goes quiet.
  // The event you saw last comes back last, and a deck of one event skips a turn.
  // In a town, events are few: never more than two for as long as you stay (rules: cityEventsPerStay). A stay ends when you
  // travel on; in chapter 1, where every trip leads back to Ysmund, it lasts until the story moves on (act 1, 2, 3).
  const cityStay = () => { const k = E.S.world ? `${E.S.place}#${(E.S.stats || {}).journeys || 0}` : `act${E.S.act}`; if (!E.S.cityEv || E.S.cityEv.k !== k) E.S.cityEv = { k, n: 0 }; return E.S.cityEv; };
  // Meeting the same event again is a new meeting: every choice is open, also the ones that are approaches (reach|: without this,
  // whoever once beat the wolves could simply walk past them the next time), and there is something to learn again.
  function newMeeting(id) {
    const S = E.S; for (const k in S.mem || {}) if (k.startsWith(id + '#') || k.startsWith('reach|' + id + '|')) delete S.mem[k];
    for (const k in S.tried || {}) if (k.startsWith(id + '#')) delete S.tried[k]; for (const k in S.lessons || {}) if (k.startsWith(id + '|')) delete S.lessons[k];
  }
  function drawEvent(deck, after) {
    const S = E.S;
    const stay = /^city/.test(deck) ? cityStay() : null; if (stay && stay.n >= R.cityEventsPerStay) return null;
    S.decks = S.decks || {};
    const base = (chapter().decks || {})[deck];
    if ((!S.decks[deck] || !S.decks[deck].length) && base && base.length) {
      const last = (S.lastEv || {})[deck];
      S.decks[deck] = [...(base.length > 1 && base.includes(last) ? [last] : []), ...shuffle(base.filter(id => id !== last))];
      if (!S.decks[deck].length) { S.lastEv[deck] = null; return null; }  // a deck of one: not twice in a row
    }
    if (!S.decks[deck] || !S.decks[deck].length) return null;
    const sc = chapter().scenes, now = id => sc[id] && (!sc[id].req || sc[id].req(S));
    // Only events left that cannot happen now (a broken axle, without a cart)? Then the others are shuffled in again.
    if (base && !S.decks[deck].some(now)) { const left = S.decks[deck], last = (S.lastEv || {})[deck], more = shuffle(base.filter(id => !left.includes(id) && id !== last)); S.decks[deck] = [...(base.includes(last) && !left.includes(last) && more.length ? [last] : []), ...left, ...more]; }
    const d = S.decks[deck];
    // The last event of a stay is one that starts a quest, if the deck still has one: few events must not cost you a story.
    if (stay && stay.n === R.cityEventsPerStay - 1) { const at = d.findIndex(id => (sc[id] || {}).starts && (!sc[id].req || sc[id].req(S))); if (at > -1) d.push(d.splice(at, 1)[0]); }
    for (let i = d.length - 1; i >= 0; i--) {
      const id = d[i], ev = sc[id];
      if (!ev || (ev.req && !ev.req(S))) continue;
      d.splice(i, 1); newMeeting(id);
      if (stay) stay.n++;
      S.after = after; S.seenEvents = (S.seenEvents || 0) + 1; (S.lastEv = S.lastEv || {})[deck] = id; return id;
    }
    return null;
  }
  // An event that comes for a reason of its own, not out of a deck (the cart breaks down). A new meeting, like above.
  function meetEvent(id, after) {
    newMeeting(id); E.S.after = after; return id;
  }
  H.drawEvent = (S_, deck, after) => drawEvent(deck, after);
  H.deckAdd = (S_, deck, id) => { S_.decks = S_.decks || {}; S_.decks[deck] = S_.decks[deck] || []; if (!S_.decks[deck].includes(id)) { S_.decks[deck].push(id); shuffle(S_.decks[deck]); } };
  // A new task is counted on the Quests tab (questNew) until you look at it there.
  H.quest = (S_, id, state) => { S_.quests = S_.quests || {}; const fresh = (S_.questNew || []).filter(k => k !== id); if (state === 'active' && S_.quests[id] !== 'active') fresh.push(id); S_.questNew = fresh; S_.quests[id] = state; };
  // An attempt that ended with you running away or being knocked out did not settle anything: that choice is
  // offered again, so a story or a task never gets stuck on it. The second time it gives no test experience.
  function tryAgain() { const S = E.S; const k = S.lastTry; if (k && S.mem) { delete S.mem[k]; (S.tried = S.tried || {})[k] = 1; } S.lastTry = null; }
  // A fall hurts more when you are stronger (rules: storyGrow), but the extra never knocks you down. Returns how much was added,
  // so that the text of the story can say the same number.
  function hurtMore(c, hp) {
    const S = E.S; if (S.hp >= hp || S.hp <= 1 || c.repeat || c.cooldown) return 0;
    const more = Math.min(storyGrown(), S.hp - 1); S.hp -= more; return more;
  }
  // What a choice brings. part: 'ok' or 'fail' after a test, '' for the choice itself. S.step remembers it until you have gone on.
  function resolve(c, part, before) {
    const S = E.S;
    const o = part ? c[part] : c; S.step = c._i == null ? null : { at: placeOf(c), part };
    S.blessFull = false; const hp = S.hp; if (o.fx) o.fx(S); const more = part === 'fail' ? hurtMore(c, hp) : 0;
    if (S.pendingCool) { const { key, days } = S.pendingCool, st = coolState(key); S.cool = S.cool || {}; S.cool[key] = { n: st.n + 1, until: st.until || nowDay() + days }; S.pendingCool = null; } if (o.xp) addXp(S, o.xp); clamp();
    S.inter = o.txt ? val(o.txt, S).replace(/−(\d+) health/, (m, n) => `−${+n + more} health`) + (S.blessFull ? ' ' + ui('blessFull', { n: R.maxBlessings }) : '') : null; S.interChanges = o.txt && before ? changes(before) : [];
    save(); showStep(o);
  }
  // The outcome on the page (if there is a text), a new level, and then on.
  function showStep(o) { const S = E.S; const on = () => goOn(o); if (S.inter) levelGate(() => renderInter(on)); else levelGate(on); }
  function goOn(o) {
    const S = E.S;
    S.step = null; if (o.home) return go(hub());
    if (S.hp <= 0 && !o.fight) { tryAgain(); return go('ko'); }
    if (o.fight) return startFight(o.fight);
    let dest = val(o.go, S) || S.scene;
    if (dest === '@after') dest = S.after || hub();
    if (dest === '@map') { save(); return openView('map'); }
    if (dest === '@market') return openMarket();
    if (dest === '@craft') return openCraft();
    if (dest === '@wright') return openStables();
    if (dest === '@store') return openStore();
    if (dest === '@search') return searchStop();
    if (o.event) { const ev = drawEvent(o.event, dest); if (ev) dest = ev; }
    go(dest);
  }
  // Back on the page of an outcome after closing the game. Away from a fight or on the road, you go on to where you were going.
  function backToStep() {
    const S = E.S;
    const st = S.step, c = st.home ? st : choiceAt(st.at), o = c && (st.part ? c[st.part] : c);
    if (!o) { S.step = null; return render(); }
    showStep(o);
  }
  function isBack(c) {
    const S = E.S;
    if (c.check || c.fight) return false;
    if (c._back) return true;
    const t = typeof c.t === 'string' ? c.t : '';
    if (/^(Leave|Back|Return|Go back|Head back)\b/.test(t)) return true;
    const hubScene = chapter().hub && chapter().hub(S);
    return !!hubScene && hubScene !== S.scene && successDest(c) === hubScene && !c.txt && !c.cost;
  }

  return { chapter, go, resume, visibleChoices, meets, coolKey, coolState, cooling, choose, choiceAt, hub, drawEvent, meetEvent, tryAgain, resolve, backToStep, isBack };
};

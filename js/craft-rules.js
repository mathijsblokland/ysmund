// Crafting, the rules: materials and the bag, the recipes you know and hear of, craft levels, gathering, what a made thing
// sells for, and how good it turns out. The screens stand in js/craft-view.js, the recipes in data/crafts/ and the numbers of
// the workshop in data/crafting.js. (js/crafts.js reads the recipe files.)
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).craftRules = function (E) {
  const {
    H, esc, L, supplyCap, skill, passive, iname, ui, W, shuffle, R, crewWith, baseDeck, cardTotal, crewSkill
  } = E;
  // These come from a part that starts later.
  const gname = (...a) => E.gname(...a);
  const pickOne = (...a) => E.pickOne(...a);
  const today = (...a) => E.today(...a);
  const shopCost = (...a) => E.shopCost(...a);

  // ---------- gathering, cooking and crafting (phase B3) ----------
  // Materials, recipes and stations live in data/crafting.js. Materials have their own bag; what you make goes
  // in your Pack. Recipes are learned in the story (bought, taught, tasted, found), by taking an item apart, or
  // by experimenting at a station.
  const CR = () => window.CRAFT;
  // The craft quest (living-off-the-land.js in data/story, q_craft) finishes by itself when all its steps are done.
  function craftQuestCheck(S_) {
    const q = ((window.CHAPTERS.world || {}).quests || {}).q_craft;
    if (!q || (S_.quests || {}).q_craft !== 'active' || !q.steps.every(st => st[1](S_))) return '';
    H.quest(S_, 'q_craft', 'done'); if (q.done) q.done(S_);
    // It ends while you cook, eat or gather, often on the Hero page: a page of its own when you are back in the story,
    // so you see it, as you see every other task that ends.
    if (q.doneText) { S_.notes = S_.notes || []; S_.notes.push(`<p><b>${esc(q.doneText)}</b></p>`); }
    return q.doneText || '';
  }
  const mname = m => (L().mats[m] || [m, ''])[0];
  const mdesc = m => (L().mats[m] || ['', ''])[1];
  function ensureCraft(S_) {
    S_.mats = S_.mats || {}; S_.condUntil = S_.condUntil || {};
    if (!S_.recipes) { S_.recipes = {}; [S_.cls, S_.bg].forEach(k => (CR().start[k] || []).forEach(r => { S_.recipes[r] = 1; })); }
    (CR().start.all || []).forEach(r => { if (!S_.recipes[r]) S_.recipes[r] = 1; });   // known: ['all'] (iron bar, tallow...): every crafter, old saves too
    return S_;
  }
  const bagTotal = S_ => Object.values(ensureCraft(S_).mats).reduce((n, v) => n + v, 0);
  const bagSlots = S_ => Object.values(ensureCraft(S_).mats).reduce((n, v) => n + Math.ceil(v / CR().bag.stack), 0);
  function giveMat(S_, m, n) {          // as many as fit in the bag; returns how many went in
    ensureCraft(S_); let got = 0;
    for (let i = 0; i < n; i++) { const have = S_.mats[m] || 0; if (have % CR().bag.stack === 0 && bagSlots(S_) >= supplyCap(S_)) break; S_.mats[m] = have + 1; got++; }
    return got;
  }
  function takeMat(S_, m, n) { ensureCraft(S_); S_.mats[m] = Math.max(0, (S_.mats[m] || 0) - n); if (!S_.mats[m]) delete S_.mats[m]; }
  // Class work (recipes with cls): your own class knows it from the start, nobody else can learn it.
  const knows = (S_, r) => { const c = (CR().recipes[r] || {}).cls; return c ? c === S_.cls : !!ensureCraft(S_).recipes[r]; };
  // The ability you test a recipe with. In your class's own craft (crafting.js: home) that is your class's ability, when it is better.
  const isHome = r => { const h = (CR().home || {})[E.S.cls]; return !!h && (h.recipes ? h.recipes.includes(r) : h.craft === CR().recipes[r].craft); };
  const craftSkill = r => { const base = CR().crafts[CR().recipes[r].craft].skill, h = CR().home[E.S.cls]; return isHome(r) && skill(E.S, h.skill) >= skill(E.S, base) ? h.skill : base; };
  const homeBonus = r => isHome(r) ? passive(E.S, 'homeCraft') || 0 : 0;
  H.craftSkill = r => craftSkill(r);
  function learnRecipe(S_, r) { ensureCraft(S_); if (S_.recipes[r] || !CR().recipes[r] || CR().recipes[r].cls) return false; S_.recipes[r] = 1; if ((S_.quests || {}).q_craft === 'active') S_.flags.craft_learned = true; craftQuestCheck(S_); return true; }
  const madeOf = R_ => R_.makes ? 'item:' + R_.makes : R_.crate ? 'good:' + R_.crate : R_.mat ? 'mat:' + R_.mat : null;   // what a recipe gives, to tap on
  const recipeName = r => { const R_ = CR().recipes[r]; return R_.makes ? iname(R_.makes) : R_.crate ? ui('crateOf', { g: gname(R_.crate) }) : R_.mat ? mname(R_.mat) : (L().ui['fx_' + R_.fx] || r); };
  const listMats = got => got.map(([m, n]) => `${n} ${mname(m)}`).join(', ');
  function addMats(S_, picks) { const got = {}; picks.forEach(m => { if (giveMat(S_, m, 1)) got[m] = (got[m] || 0) + 1; }); return Object.entries(got); }
  // What you find, in words. Says so when not everything fitted: nothing disappears without a word.
  const foundMats = (S_, picks) => { const got = addMats(S_, picks), n = got.reduce((a, [, c]) => a + c, 0); if (!picks.length) return ''; return !n ? ui('bagFull') : n < picks.length ? ui('noRoomRest', { m: listMats(got) }) : listMats(got); };
  // Is there room for one more of these? (a free stack, or a stack that is not full yet)
  H.roomFor = (S_, list) => { ensureCraft(S_); return bagSlots(S_) < supplyCap(S_) || list.some(m => (S_.mats[m] || 0) % CR().bag.stack > 0); };
  // Does all of this fit, together? { iron_bar: 1, cured_leather: 1 }
  const fitsAll = (S_, all) => { const T_ = { mats: Object.assign({}, S_.mats), world: S_.world, cart: S_.cart }; return Object.keys(all).every(m => giveMat(T_, m, all[m]) === all[m]); };
  H.giveMat = giveMat; H.takeMat = takeMat; H.mat = (S_, m) => (ensureCraft(S_).mats[m] || 0);
  H.knows = knows; H.learn = learnRecipe; H.recipeName = r => recipeName(r);
  // ---------- rumours (craften v3, docs/crafting-plan.md) ----------
  // The Recipe Book does not tell you where to learn what you have never heard of. A recipe is unheard (only counted),
  // a rumour (S.heard[r] = { way: what you heard }) or known. Each way you came across it gives one vague hint; the
  // others stay hidden. Ways: story (a town's story teaches it: you hear talk there), apart (you hold a thing you could
  // take apart), experiment (a try came close), level (the card you did not pick at a level up), and the recipe's own.
  const heardOf = (S_, r) => (S_.heard || {})[r] || null;
  function hearOf(S_, r, way, from) {
    const R_ = CR().recipes[r]; if (!R_ || R_.cls || knows(S_, r)) return false;
    S_.heard = S_.heard || {}; const h = S_.heard[r] = S_.heard[r] || {};
    if (h[way]) return false; h[way] = from || 1; return true;
  }
  // In a town whose story teaches a recipe, people talk about it: being there once is enough.
  function hearTowns(S_) { const v = S_.visited || {}; for (const r in CR().recipes) { const w = CR().recipes[r].where; if (w && v[w]) hearOf(S_, r, 'story', w); } }
  // What you heard, in words: vague, unless you know the place and are good enough to make it.
  function rumourLines(r) {
    const R_ = CR().recipes[r], h = heardOf(E.S, r) || {}, hard = (R_.level || 1) > craftLevel(R_.craft), own = R_.rumour || {};
    const P = W().places, near = p => !hard && p && (E.S.visited || {})[p] && P[p];
    const item = Object.keys(CR().dismantle).find(k => CR().dismantle[k] === r);
    const say = {
      story: () => own.story || (near(R_.where) ? ui('rumStoryNear', { p: P[R_.where].name }) : R_.where ? ui('rumStoryFar', { w: ui('rumWhere_' + R_.where) }) : ui('rumStorySomeone')),
      apart: () => own.apart || ui('rumApart', { i: iname(item || R_.makes || '') }),
      experiment: () => ui('rumExperiment', { h: CR().hints[r] || '' }),
      taste: () => ui(P[h.taste] ? 'rumTasteAt' : 'rumTaste', { p: (P[h.taste] || {}).name || '', h: CR().hints[r] || '' }),
      level: () => ui('rumLevel', { c: ui('craft_' + R_.craft), n: h.level }),
      master: () => own.master || ui('rumStorySomeone'),
      blueprint: () => own.blueprint || ui('rumBlueprint')
    };
    return Object.keys(h).filter(w => say[w]).map(w => ({ way: w, text: say[w]() }));
  }
  H.hear = hearOf; H.heard = heardOf; H.rumourLines = r => rumourLines(r);
  // A level up in a craft: two recipes of that craft you do not know yet, up to your level, that a level can teach
  // (unlock: 'level'). You learn one; the other becomes a rumour. One left: that one.
  function craftChoices(craft, lv) {
    const can = Object.keys(CR().recipes).filter(r => { const R_ = CR().recipes[r]; return R_.craft === craft && !R_.cls && !knows(E.S, r) && (R_.unlock || []).includes('level') && (R_.level || 1) <= lv; });
    const fresh = can.filter(r => !(heardOf(E.S, r) || {}).level);
    return shuffle((fresh.length >= 2 ? fresh : can).slice()).slice(0, 2);
  }
  H.unknownRecipe = (S_, list) => { const u = list.filter(r => !knows(S_, r)); return u.length ? pickOne(u) : null; };
  // Gathering on purpose: ok gives three of the usual and a chance of something rare; a miss still gives one.
  H.gather = (S_, place, ok) => {
    const G = CR().gather[place]; const picks = [];
    const n = ok ? 3 : 1; for (let i = 0; i < n; i++) picks.push(pickOne(G.common));
    if (ok && (S_.items.hunters_snare || 0) > 0) picks.push(pickOne(G.common));
    if (ok && (S_.crew || []).some(m => m.role === 'gatherer')) picks.push(pickOne(G.common));
    if (ok && S_.perks && passive(S_, 'forage')) picks.push(pickOne(G.common));
    // Tools in your Pack (craften v3): { gather: { hvitmark: 1 } } or { gather: { all: 1 } }, one more find each.
    for (const k in S_.items) { const g = S_.items[k] > 0 && ((R.items[k] || {}).kind === 'tool') && R.items[k].gather; if (ok && g) for (let i = 0; i < (g[place] || 0) + (g.all || 0); i++) picks.push(pickOne(G.common)); }
    if (ok && Math.random() < 0.3) picks.push(pickOne(G.rare));
    const had = bagTotal(S_), got = foundMats(S_, picks);
    if (bagTotal(S_) > had) S_.flags.craft_gathered = true;
    craftQuestCheck(S_);
    return got;
  };
  // On every road you find something: 1 or 2 things a leg, more with Survival 3 or a gatherer along.
  function roadFinds(legs) {
    const picks = [], extra = skill(E.S, 'survival') >= 3 ? 1 : 0;
    legs.forEach(l => { const list = CR().roads[l.deck || (l.a === 'ruin' || l.b === 'ruin' ? 'ruin' : 'coast')]; const n = 1 + Math.floor(Math.random() * 2) + extra + (crewWith(E.S, 'gatherer') ? 1 : 0) + (passive(E.S, 'forage') || 0); for (let i = 0; i < n; i++) picks.push(pickOne(list)); });
    return foundMats(E.S, picks);
  }

  // Selling what you made (data/crafting.js, sell). Every piece sold in a town lowers its price there for a while.
  function soldHere(place) { E.S.sold = E.S.sold || {}; const st = E.S.sold[place] = E.S.sold[place] || { day: today(E.S), p: {} }; const SL = CR().sell;
    const days = today(E.S) - st.day; if (days > 0) { for (const k in st.p) { st.p[k] = Math.max(0, st.p[k] - days * SL.recover / SL.drop); if (!st.p[k]) delete st.p[k]; } st.day = today(E.S); }
    return st; }
  // What a thing is worth to a buyer: its value in crafting.js (sell), or else what the cheapest shop asks for it
  // (bought gear, for one), or its price in the rules. Keepsakes and key items have none and are not for sale.
  function itemValue(k) {
    const v = CR().sell.value[k]; if (v) return v;
    if ((R.items[k] || {}).kind === 'key') return 0;
    let best = 0; for (const id in window.SHOPS || {}) { const p = (window.SHOPS[id].stock || {})[k]; if (p && (!best || p < best)) best = p; }
    return best || (R.items[k] || {}).price || 0;
  }
  // What a keeper usually gives for a thing you made, before the town, your skills and how many you sold: for the recipe card.
  const usualPrice = k => { const v = itemValue(k); return v ? Math.max(1, Math.round(v * CR().sell.share)) : 0; };
  function makePrice(place, k, extra = 0) { const SL = CR().sell, v = itemValue(k); if (!v) return 0;
    const liked = (SL.likes[place] || []).includes(k), p = (soldHere(place).p[k] || 0) + extra;
    // Never more than the cheapest shop asks you for it: buying something to sell it on is what the market is for.
    const asks = Object.values(window.SHOPS || {}).filter(sh => sh.chapter === 'world' && sh.stock[k] != null).map(sh => shopCost(sh, k));
    return Math.max(1, Math.min(Math.round(v * SL.share * (1 + (passive(E.S, 'haggle') || 0) + (passive(E.S, 'fence') || 0)) * (liked ? SL.liked : 1) * Math.max(SL.floor, 1 - SL.drop * p)), ...asks.map(n => n - 1))); }

  H.sellable = S_ => Object.keys(S_.items || {}).filter(k => S_.items[k] > 0 && itemValue(k)).sort((a, b) => makePrice(S_.place, b) - makePrice(S_.place, a));
  H.makePrice = (S_, k) => makePrice(S_.place, k);
  H.likedHere = (S_, k) => (CR().sell.likes[S_.place] || []).includes(k);
  H.sellMade = (S_, k) => { if (!(S_.items[k] > 0)) return 0; const n = makePrice(S_.place, k); H.take(S_, k); S_.gold += n; const st = soldHere(S_.place); st.p[k] = (st.p[k] || 0) + 1;
    S_.stats = S_.stats || {}; S_.stats.madeSold = (S_.stats.madeSold || 0) + n; return n; };

  const stationOf = craft => Object.keys(CR().stations).find(st => CR().stations[st].craft === craft);
  // ---------- craft levels ----------
  function craftXp(craft) { E.S.craftXp = E.S.craftXp || {}; return E.S.craftXp[craft] || 0; }
  function craftLevel(craft, xp) { const at = CR().levels.at; xp = xp != null ? xp : craftXp(craft); let l = 1; at.forEach((n, i) => { if (xp >= n) l = i + 1; }); return l; }
  const craftBonusOf = craft => CR().levels.bonusAt.filter(l => craftLevel(craft) >= l).length;
  // Tools in your Pack (craften v3): { craft: { smithing: 1 } } or { craft: { all: 1 } } helps with that craft's tests.
  const toolsFor = craft => Object.keys(E.S.items).filter(k => E.S.items[k] > 0 && (R.items[k] || {}).kind === 'tool' && R.items[k].craft && (R.items[k].craft[craft] || R.items[k].craft.all));
  const toolBonus = craft => toolsFor(craft).reduce((n, k) => n + (R.items[k].craft[craft] || 0) + (R.items[k].craft.all || 0), 0);
  H.toolBonus = toolBonus;
  const levelLocked = r => (CR().recipes[r].level || 0) > craftLevel(CR().recipes[r].craft);
  H.craftLevel = (S_, c) => craftLevel(c, ((S_ || E.S).craftXp || {})[c] || 0); H.craftXp = (S_, c) => craftXp(c);
  function missingFor(r) { const R_ = CR().recipes[r]; return Object.keys(R_.needs).filter(m => H.mat(E.S, m) < R_.needs[m]).map(m => [m, R_.needs[m] - H.mat(E.S, m)]); }
  function whereToGet(m) {
    const P = W().places, out = [];
    for (const p in CR().gather) if (CR().gather[p].common.includes(m) || CR().gather[p].rare.includes(m)) out.push(ui('gatherAt', { p: P[p].name }));
    for (const p in CR().supplies) if (CR().supplies[p][m] != null) out.push(ui('buyAt', { p: P[p].name }));
    if (Object.values(CR().roads).some(l => l.includes(m))) out.push(ui('onTheRoad'));
    const t = out.slice(0, 2).join(ui('orWord'));
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // The level bar of a craft: how far to the next level.
  function levelPct(c) { const l = craftLevel(c), at = CR().levels.at, next = at[l]; return next == null ? 100 : Math.round((craftXp(c) - at[l - 1]) / (next - at[l - 1]) * 100); }
  // Your skill in the test of a recipe, with everything that counts: the bonus after a miss, a cook in your crew,
  // your craft level and your class's own work.
  const craftBase = r => { const R_ = CR().recipes[r]; return skill(E.S, craftSkill(r)) + (E.S.craftBonus || 0) + cookHelp(R_) + craftBonusOf(R_.craft) + toolBonus(R_.craft) + homeBonus(r); };
  // How often a test comes off, counted over your own Fate Deck.
  function oddsText(base, dc) {
    const deck = baseDeck(E.S).concat(E.S.extra || []), n = deck.filter(c => { const t = cardTotal(c, base); return t !== null && t >= dc; }).length;
    const ten = Math.round(n / deck.length * 10);
    return ten >= 10 ? ui('oddsAll') : ten <= 0 ? ui('oddsNone') : ui('oddsN', { n: ten });
  }
  // Can you make it now? ready, missing (with what), level, fitted (a harness you have) or room (no room on the cart).
  function recipeState(r) {
    const R_ = CR().recipes[r];
    if (R_.fx === 'harness' && E.S.cart && E.S.cart.harness) return { key: 'fitted', text: ui('alreadyFitted') };
    if (R_.cart && E.S.cart && (E.S.cart.works || {})[r]) return { key: 'fitted', text: ui('alreadyFitted') };
    if (levelLocked(r)) return { key: 'level', text: ui('craftLevelN', { c: ui('craft_' + R_.craft), n: R_.level }) };
    const miss = missingFor(r);
    if (miss.length) return { key: 'missing', text: ui('craftNeedShort', { g: miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }), miss };
    return { key: 'ready', text: ui('craftReady') };
  }

  // A cook in your crew cooks with their own skill when it is better than yours.
  function cookHelp(R_) { const m = R_.craft === 'cooking' && window.CARAVAN && crewWith(E.S, 'cook'); return m ? Math.max(0, crewSkill(m, 'survival') - skill(E.S, 'survival')) : 0; }

  function qualityOf(R_, res, lv) {
    const Q = CR().quality, margin = res ? res.total - R_.dc : 0, x2 = !!(res && res.card === 'x2');
    const rareMat = Object.keys(R_.needs).some(m => (CR().mats[m] || {}).rare || m === 'silver_blank');
    const rare = margin >= Q.rare.margin || (x2 && lv >= Q.rare.x2Level);
    if (rare && lv >= Q.epic.level && (rareMat || toolsFor(R_.craft).some(k => (R.items[k].epic || []).includes(R_.craft)))) return 'epic';   // a master's tool: epic without a rare material
    if (rare) return 'rare';
    if (margin >= Q.uncommon.margin || x2) return 'uncommon';
    return 'common';
  }
  H.qualityOf = (R_, res, lv) => qualityOf(R_, res, lv);

  return {
    CR, recipeName, learnRecipe, hearOf, knows, mname, mdesc, whereToGet, takeMat, giveMat, listMats, ensureCraft,
    craftQuestCheck, bagSlots, addMats, recipeState, stationOf, craftLevel, craftSkill, craftBase, oddsText, madeOf,
    levelPct, isHome, homeBonus, missingFor, levelLocked, cookHelp, craftBonusOf, toolBonus, craftXp, qualityOf,
    craftChoices, rumourLines, heardOf, hearTowns, makePrice, itemValue, usualPrice, foundMats, fitsAll, roadFinds
  };
};

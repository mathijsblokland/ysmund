// The caravan, the rules: your cart and its wear, supplies and crates, the crew with their wages and moods, and search
// parties. The screens stand in js/caravan-view.js, the numbers in data/caravan.js and data/expeditions.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).caravanRules = function (E) {
  const {
    H, ui, passive, shuffle, save, addXp, esc, W, skill, L, R, iname
  } = E;
  // These come from a part that starts later.
  const ensureTrade = (...a) => E.ensureTrade(...a);
  const cartUsed = (...a) => E.cartUsed(...a);
  const pickOne = (...a) => E.pickOne(...a);
  const takeMat = (...a) => E.takeMat(...a);
  const mname = (...a) => E.mname(...a);
  const CR = (...a) => E.CR(...a);
  const T = (...a) => E.T(...a);
  const giveMat = (...a) => E.giveMat(...a);
  const today = (...a) => E.today(...a);
  const ensureCraft = (...a) => E.ensureCraft(...a);
  const learnRecipe = (...a) => E.learnRecipe(...a);
  const recipeName = (...a) => E.recipeName(...a);
  const listMats = (...a) => E.listMats(...a);
  const foundMats = (...a) => E.foundMats(...a);
  const knows = (...a) => E.knows(...a);

  // ---------- the caravan: carts and crew (phase C1) ----------
  // Carts, roles, moods and life mottos live in data/caravan.js.
  const CV = () => window.CARAVAN;
  function ensureCaravan(S_) {
    const c = ensureTrade(S_);
    if (c.kind === 'cart') c.kind = 'mule_cart';        // the cart from B2 is a mule cart now, and keeps its space
    if (!c.cond) c.cond = 'intact';
    const T_ = toughOf(c); if (c.hp == null) c.hp = c.cond === 'damaged' ? 0 : T_; c.hp = Math.min(c.hp, T_);   // condition: from full (sound) to 0
    S_.crew = S_.crew || []; S_.hires = S_.hires || {}; S_.notes = S_.notes || [];
    // Saves from before goals counted from the day someone joined: count from now.
    S_.crew.forEach(m => { m.prog = m.prog || {}; if (m.prog.recipes0 == null) m.prog.recipes0 = Object.keys((S_.recipes) || {}).length; if (m.since == null) m.since = (S_.time || {}).day || 1; });
    return S_;
  }
  // ---------- wear on the cart (caravan.js: wear) ----------
  const toughOf = c => (CV().carts[c.kind] || CV().carts.handcart).tough;
  const breakRisk = (hp, tough) => { const W_ = CV().wear, p = hp / tough; return hp <= 0 ? 1 : p >= W_.risk ? 0 : (W_.risk - p) / W_.risk * W_.most; };
  // What a journey does to the cart, before you go: how much it costs, what is left, and the risk (0 to 1) that it breaks down.
  function cartRoad(S_, route, night) {
    const c = ensureCaravan(S_).cart, W_ = CV().wear, tough = toughOf(c), dmg = c.cond === 'damaged';
    if (dmg) return { dmg, cost: 0, hp: c.hp, left: c.hp, tough, risk: 0, heavy: false };
    const heavy = cartUsed() >= capNow(S_) * W_.heavyFrom;
    const cost = Math.ceil((route.days * W_.day[route.danger] + (night ? W_.night : 0)) * (heavy ? W_.heavy : 1) * (1 - H.cartSturdy(S_))), left = Math.max(0, c.hp - cost);
    return { dmg, cost, hp: c.hp, left, tough, risk: breakRisk(left, tough), heavy };
  }
  // You travel. Gives back { broke: true } when it breaks down on the way (story: wv_rd_breakdown), or what fell off a cart that was already damaged.
  function rideCart(route, night) {
    const r = cartRoad(E.S, route, night), c = E.S.cart;
    if (r.dmg) { const D = CV().wear.drag, lost = (cartUsed() || matsHeld(E.S)) && Math.random() < D.chance ? (cartUsed() ? H.loseCargo(E.S, 1) : H.loseSupplies(E.S, D.supplies)) : ''; return { note: lost ? ui('cartDragged', { l: lost }) : '' }; }
    c.hp = r.left; if (r.risk && Math.random() < r.risk) return { broke: true };
    return { note: r.cost && breakRisk(c.hp, r.tough) ? ui('cartCreaks') : '' };
  }
  const matsHeld = S_ => Object.values(S_.mats || {}).reduce((a, b) => a + b, 0);
  // Loose materials that fall off: a handful at a time, of whatever is there. Returns what was lost.
  H.loseSupplies = (S_, n) => { const lost = {}; for (let i = 0; i < n; i++) { const l = Object.keys(S_.mats || {}).filter(m => S_.mats[m] > 0); if (!l.length) break; const m = lost.last && S_.mats[lost.last] ? lost.last : pickOne(l); lost.last = m; takeMat(S_, m, 1); lost[m] = (lost[m] || 0) + 1; }
    delete lost.last; return Object.keys(lost).map(m => `${lost[m]} ${mname(m)}`).join(', '); };
  // The cart breaks down: it is damaged (and carries half), and so much falls off. {flag.lost_all} tells what.
  H.crashCart = (S_, crates, supplies) => { const l = [crates && cartUsed() ? H.loseCargo(S_, crates) : '', supplies ? H.loseSupplies(S_, supplies) : '', H.damageCart(S_)].filter(Boolean); S_.flags.lost_all = l.join(', ') || ui('nothingLuckily'); };
  H.cartWorn = S_ => { const c = ensureCaravan(S_).cart; return c.cond !== 'damaged' && c.hp < toughOf(c) * CV().wear.worn; };
  H.patchCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'intact'; c.hp = Math.max(c.hp, Math.round(toughOf(c) * CV().wear.patched)); };
  H.cartRoad = (S_, route, night) => cartRoad(S_, route, night);
  // Space you can use right now: a damaged cart carries half.
  function capNow(S_ = E.S) { const c = ensureCaravan(S_).cart; return (c.cond === 'damaged' ? Math.floor(c.cap / 2) : c.cap) + (passive(S_, 'cartRoom') || 0) - (c.fit ? CV().fittings[c.fit].takes : 0); }
  // ---------- cargo and supplies (Karavaan v2) ----------
  // One cart, two holds: cargo (crates of trade goods, capNow) and supplies (loose materials, ten to a stack, supplyCap).
  // Before the open world there is no cart: then the supplies are the bag of crafting.js (bag.slots).
  function supplyCap(S_ = E.S) { if (!S_.world || !S_.cart) return CR().bag.slots; return (CV().carts[S_.cart.kind] || CV().carts.handcart).stacks || CR().bag.slots; }
  const fitting = (S_ = E.S) => (S_.cart && S_.cart.fit) || null;
  const goodOf = m => Object.keys(T().goods).find(g => T().goods[g].opens === m) || null;
  // Room for n more of a material in the supplies, without losing any.
  function suppliesRoom(S_, m, n) { const T_ = { mats: Object.assign({}, S_.mats || {}), world: S_.world, cart: S_.cart }; return giveMat(T_, m, n) === n; }
  const canOpen = (S_, g) => { const m = T().goods[g].opens; return !!(m && (ensureTrade(S_).goods[g] || 0) > 0 && suppliesRoom(S_, m, CV().crate)); };
  const canPack = (S_, m) => { const g = goodOf(m); return !!(g && H.mat(S_, m) >= CV().crate && cartUsed() < capNow(S_)); };
  // Opening a crate: ten loose ones in your supplies. What you paid for the crate goes with it.
  H.openCrate = (S_, g) => { if (!canOpen(S_, g)) return false; const c = ensureTrade(S_), m = T().goods[g].opens;
    c.goods[g]--; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; } giveMat(S_, m, CV().crate); return true; };
  // Packing ten loose ones into a crate for the market. Bought or gathered: a crate is worth its fair price.
  H.packCrate = (S_, m) => { if (!canPack(S_, m)) return false; const c = ensureTrade(S_), g = goodOf(m), had = c.goods[g] || 0;
    takeMat(S_, m, CV().crate); c.cost[g] = Math.round(((c.cost[g] || 0) * had + T().goods[g].base) / (had + 1) * 10) / 10; c.goods[g] = had + 1; return true; };
  H.canOpen = canOpen; H.canPack = canPack; H.supplyCap = S_ => supplyCap(S_); H.fitting = S_ => fitting(S_);
  // A workshop on your cart (caravan.js: fittings): only from a mule cart on, one at a time, and only if the crates fit.
  H.fitCart = (S_, f) => { const c = ensureCaravan(S_).cart; if (f && !CV().fitFrom.includes(c.kind)) return false;
    const was = c.fit; c.fit = f || null; if (cartUsed() > capNow(S_)) { c.fit = was; return false; } return true; };
  const seats = (S_ = E.S) => (CV().carts[ensureCaravan(S_).cart.kind] || CV().carts.handcart).seats;
  const crewWith = (S_, role) => (ensureCaravan(S_).crew || []).find(m => m.role === role && !m.away) || null;
  const crewSkill = (m, k) => m.skills && m.skills[k] != null ? m.skills[k] : m.lv + 1;
  const moodKey = n => n >= 7 ? 'content' : n > CV().mood.leaves + 1 ? 'restless' : 'unhappy';
  const roleName = r => ui('role_' + r);
  const wages = () => E.S.crew.reduce((n, m) => n + m.wage, 0);
  function moodAll(d, all) { if (d < -1 && passive(E.S, 'cheapCrew')) d += 1; E.S.crew.filter(m => all || !m.away).forEach(m => { m.mood = Math.max(0, Math.min(CV().mood.max, m.mood + d)); }); }
  function joinCrew(m) {
    ensureCaravan(E.S); if (E.S.crew.length >= seats() || E.S.crew.some(x => x.id === m.id)) return false;
    if (!E.S.crew.length) E.S.wagesPaid = today(E.S);            // wages start counting today
    E.S.stats = E.S.stats || {}; E.S.stats.hired = (E.S.stats.hired || 0) + 1;
    E.S.crew.push(Object.assign({ mood: CV().mood.start, since: today(E.S), prog: { profit0: (E.S.stats || {}).tradeProfit || 0, recipes0: Object.keys(ensureCraft(E.S).recipes || {}).length, wins: 0, roadWins: 0, earned: 0, days: 0, places: {} } }, JSON.parse(JSON.stringify(m))));
    return true;
  }
  function leaveCrew(id) { E.S.crew = E.S.crew.filter(m => m.id !== id); }
  H.roleName = r => roleName(r);
  H.joinNamed = (S_, id) => joinCrew(Object.assign({ id, named: true }, CV().named[id]));
  // Someone who left (unhappy or sent away) can be won back; not someone who said goodbye, or fell.
  H.canRejoin = (S_, id) => !['farewell', 'fell'].includes((S_.flags.parted || {})[id]);
  H.inCrew = (S_, id) => !!(ensureCaravan(S_).crew || []).find(m => m.id === id);
  H.crewWith = (S_, role) => crewWith(S_, role);
  H.crewName = (S_, role) => (crewWith(S_, role) || {}).name || '';
  H.seatFree = S_ => ensureCaravan(S_).crew.length < seats(S_);
  // A damaged cart carries half; crates that no longer fit fall off and are lost. Returns what was lost ('' if nothing).
  H.damageCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'damaged'; c.hp = 0; const over = cartUsed() - capNow(); return over > 0 ? H.loseCargo(S_, over) : ''; };
  // One thing after another: 'crashed' takes the losses of a breakdown (caravan.js: wear.crash).
  H.breakCart = S_ => H.crashCart(S_, CV().wear.crash.crates, CV().wear.crash.supplies);
  // Iron-bound (craften v3): sturdy 0.5 = the cart wears half as fast on the road. The best one counts, they do not add up.
  H.cartSturdy = S_ => Math.max(0, ...Object.keys(ensureCaravan(S_).cart.works || {}).map(r => +(((CR().recipes[r] || {}).cart || {}).sturdy || 0)));
  H.repairCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'intact'; c.hp = toughOf(c); };
  H.cartDamaged = S_ => ensureCaravan(S_).cart.cond === 'damaged';
  H.covered = S_ => !!(CV().carts[ensureCaravan(S_).cart.kind] || {}).covered;
  H.buyCart = (S_, kind) => { const c = ensureCaravan(S_).cart, K = CV().carts[kind]; c.kind = kind; c.cap = K.cap + (c.harness ? CR().harnessBonus : 0); c.cond = 'intact'; c.hp = K.tough; if (c.fit && !CV().fitFrom.includes(kind)) delete c.fit; };
  // People for hire at an inn: a new pair every few days.
  // A person for hire: a folk that fits the town (by weight), a name of that folk nobody on your cart has, and a face.
  function someone(place, taken) {
    const HI = CV().hire, W_ = HI.folks[place] || { human: 1 }, all = Object.entries(W_), sum = all.reduce((a, [, w]) => a + w, 0);
    let r = Math.random() * sum, folk = all[0][0];
    for (const [f, w] of all) { if (r < w) { folk = f; break; } r -= w; }
    // A free name: this folk and kind, else the other kind, else another folk of this town; only if all are taken, a name twice.
    const free = (f, k) => HI.names[f][k].filter(n => !taken.has(n)), first = Math.random() < 0.5 ? 'm' : 'f', other = first === 'm' ? 'f' : 'm';
    const tries = [[folk, first], [folk, other], ...all.map(([f]) => f).filter(f => f !== folk).flatMap(f => [[f, first], [f, other]])];
    const hit = tries.find(([f, k]) => free(f, k).length) || [folk, first];
    folk = hit[0]; const pool = free(folk, hit[1]), list = pool.length ? pool : HI.names[folk][hit[1]];
    const name = list[Math.floor(Math.random() * list.length)]; taken.add(name);
    return { name, folk, face: `portrait_hire_${name.toLowerCase()}` };   // one face per name: the same person always looks the same
  }
  function hiresAt(place) {
    ensureCaravan(E.S); const HI = CV().hire; let h = E.S.hires[place];
    if (!h || h.day + HI.refresh <= today(E.S)) {
      // Never sort with a random answer: how often sort asks differs per phone and per Node version.
      const mottos = shuffle(HI.mottos.slice()), roles = shuffle(HI.roles[place].slice());   // two different people
      const taken = new Set(E.S.crew.map(x => x.name).concat(...Object.values(E.S.hires).map(o => (o.list || []).map(x => x.name))));   // nobody twice along the coast
      h = E.S.hires[place] = { day: today(E.S), list: [0, 1].map(i => { const mt = mottos[i % mottos.length], lv = 1 + Math.floor(Math.random() * 3), who = someone(place, taken);
        return { id: `h_${place}_${today(E.S)}_${i}`, name: who.name, folk: who.folk, face: who.face, role: roles[i % roles.length], lv, wage: lv + 1, motto: mt.motto, goal: Object.assign({}, mt.goal), goalTxt: mt.goalTxt, reward: mt.reward, from: place }; }) }; save();   // the same two people when you open the game again
    }
    return h.list.filter(m => !E.S.crew.some(x => x.id === m.id) && !(E.S.flags.parted || {})[m.id]);
  }
  H.hires = (S_, place) => hiresAt(place);
  H.hire = (S_, i) => { const m = hiresAt(S_.place)[i]; return m ? joinCrew(m) : false; };
  // Life mottos: how far along, and done?
  function goalProgress(m) {
    const g = m.goal, p = m.prog || {};
    if (g.type === 'profit') return [Math.max(0, ((E.S.stats || {}).tradeProfit || 0) - (p.profit0 || 0)), g.n];
    if (g.type === 'fights') return [p.wins || 0, g.n];
    if (g.type === 'roadFights') return [p.roadWins || 0, g.n];
    if (g.type === 'earned') return [p.earned || 0, g.n];
    if (g.type === 'searches') return [p.goodSearches || 0, g.n];
    if (g.type === 'places') return [Object.keys(p.places || {}).length, g.n];
    if (g.type === 'days') return [p.days || 0, g.n];
    if (g.type === 'recipes') return [Math.max(0, Object.keys(ensureCraft(E.S).recipes).length - (p.recipes0 || 0)), g.n];
    if (g.type === 'visit') return [E.S.place === g.place && (!g.needs || E.S.flags[g.needs]) ? 1 : 0, 1];
    if (g.type === 'site') return [(p.sites || {})[g.site] ? 1 : 0, 1];   // a good search there, with them in the party
    if (g.type === 'rep') return [(E.S.rep[g.faction] || 0) >= g.n && E.S.place === g.place ? 1 : 0, 1];
    return [0, 1];
  }
  const FAREWELL = {
    rurik: S_ => { S_.flags.rurik_harbourmaster = true; S_.rep.quay = (S_.rep.quay || 0) + 1; return ui('bye_rurik'); },
    lies: S_ => { S_.extraRoutes = (S_.extraRoutes || []).concat([{ a: 'ysmund', b: 'saltmere', days: 1, danger: 0, deck: null, sea: true }]); return ui('bye_lies'); },
    aslak: S_ => { learnRecipe(S_, 'smoked_whale'); S_.rep.rimeborn = (S_.rep.rimeborn || 0) + 1; return ui('bye_aslak'); }
  };
  // Check everyone's motto; those who reach it say goodbye (a note on the story screen) and leave a reward.
  function checkGoals() {
    ensureCaravan(E.S); const out = [];
    E.S.crew.slice().forEach(m => { if (m.away || today(E.S) - (m.since || 0) < CV().minDays) return; const [a, b] = goalProgress(m); if (a < b) return;
      let gift;
      if (FAREWELL[m.id]) gift = FAREWELL[m.id](E.S);
      else if (m.reward === 'recipe') { const r = H.unknownRecipe(E.S, Object.keys(CR().recipes)); if (r) learnRecipe(E.S, r); gift = r ? ui('giftRecipe', { r: recipeName(r) }) : ui('giftGold', { n: 15 * m.lv }); if (!r) E.S.gold += 15 * m.lv; }
      else { E.S.gold += 15 * m.lv; gift = ui('giftGold', { n: 15 * m.lv }); }
      leaveCrew(m.id); E.S.flags.parted = E.S.flags.parted || {}; E.S.flags.parted[m.id] = 'farewell'; addXp(E.S, 3); E.S.stats = E.S.stats || {}; E.S.stats.farewells = (E.S.stats.farewells || 0) + 1;
      out.push(`<p><b>${esc(ui('farewellOf', { n: m.name }))}</b></p><p>${esc(ui('farewellTxt', { n: m.name, m: m.motto }))}</p><p>${gift}</p>`); });
    E.S.notes.push(...out);
    return out.length;
  }
  H.checkGoals = () => checkGoals();
  // Called at the end of a journey: wages, moods, progress, who leaves.
  // Wages are paid for every day that passes (on the road, at the inn, waiting in town), for the crew who are
  // with you; a search party was paid when it left. Returns what to tell the player ('' when nothing was due).
  function settleWages(where) {
    ensureCaravan(E.S); if (!E.S.crew.length) { E.S.wagesPaid = null; return ''; }
    if (E.S.wagesPaid == null) E.S.wagesPaid = today(E.S);
    const days = today(E.S) - E.S.wagesPaid; if (days <= 0) return '';
    E.S.wagesPaid = today(E.S);
    const here = present(), due = Math.ceil(here.reduce((n, m) => n + m.wage, 0) * days * (1 - (passive(E.S, 'cheapCrew') || 0))), out = [];
    if (!due) return '';
    if (E.S.gold >= due) { E.S.gold -= due; here.forEach(m => { m.prog.earned = (m.prog.earned || 0) + m.wage * days; }); moodAll(CV().mood.paid); out.push(ui('paidCrew', { n: due, d: days })); }
    else { const paid = E.S.gold; E.S.gold = 0; here.forEach(m => { m.prog.earned = (m.prog.earned || 0) + Math.floor(paid * m.wage / (due / days) / days); }); moodAll(CV().mood.unpaid); out.push(ui('unpaidCrew', { n: paid, d: due })); }
    keepFloor();
    E.S.crew.filter(m => m.mood <= CV().mood.leaves && !m.away).forEach(m => { leaveCrew(m.id); E.S.flags.parted = E.S.flags.parted || {}; E.S.flags.parted[m.id] = 'left'; out.push(ui('crewLeft', { n: m.name, p: W().places[where || E.S.place].name })); });
    return out.join(' ');
  }
  // One journey, however bad (no wages, no food), never costs anyone more than mood.worstJourney (2 January).
  let journeyFloor = null;
  const keepFloor = () => { if (journeyFloor) E.S.crew.forEach(m => { if (journeyFloor[m.id] != null) m.mood = Math.max(m.mood, journeyFloor[m.id]); }); };
  function crewTravel(days, to) {
    ensureCaravan(E.S); if (!E.S.crew.length) return '';
    const worst = CV().mood.worstJourney; journeyFloor = worst == null ? null : Object.fromEntries(E.S.crew.map(m => [m.id, Math.max(0, m.mood + worst)]));
    try { return travelled(days, to); } finally { keepFloor(); journeyFloor = null; }
  }
  function travelled(days, to) {
    E.S.crew.filter(m => !m.away).forEach(m => { m.prog.days = (m.prog.days || 0) + days; m.prog.places = m.prog.places || {}; m.prog.places[to] = 1; });
    const food = present().length ? crewRations(days) : '';
    return [food, settleWages(to)].filter(Boolean).join(' ');
  }
  // One raw food a day for the whole crew (caravan.js: rations). A hungry day costs mood; a cook makes it a feast.
  function crewRations(days) {
    const RA = CV().rations, ate = {}; let hungry = 0;
    for (let d = 0; d < days; d++) { const m = RA.food.find(k => H.mat(E.S, k) > 0); if (m) { takeMat(E.S, m, 1); ate[m] = (ate[m] || 0) + 1; } else hungry++; }
    const out = [], cook = crewWith(E.S, 'cook'), list = Object.keys(ate).map(k => `${ate[k]} ${mname(k)}`).join(', ');
    if (list) out.push(ui(cook ? 'crewCooked' : 'crewAte', { c: cook ? cook.name : '', l: list }));
    if (list && !hungry && RA.fed) moodAll(RA.fed);
    if (cook && list) moodAll(RA.cookCheer);
    if (hungry) { moodAll(Math.max(RA.hungryMost ?? -Infinity, RA.hungry * hungry)); out.push(ui('crewHungry', { n: hungry })); }
    return out.join(' ');
  }
  // Crew members do tests for you in some choices (choice.crew = role): the test uses their skill.
  function choiceBonus(c) {
    if (c.crew && c.check) { const m = crewWith(E.S, c.crew); return m ? crewSkill(m, c.check[0]) - skill(E.S, c.check[0]) : 0; }
    return c.bonus ? c.bonus(E.S) : 0;
  }

  // ---------- search parties (phase C2, v2) ----------
  // Crew can be sent from a town to a nearby ruin, wreck or mine (data/expeditions.js), for a short, long or deep search.
  // While they are away (m.away) they do not help on the road and do not count for roles. You pay a wage purse up front:
  // the days of the search, plus the days they wait in town for you afterwards. What is left comes back to you.
  // The party itself: S.parties[site] = { from, len, ids, per, back, until, found, lost, letter }.
  // Their finds are counted on the day they come back (found); they report when you are in that town.
  // The purse empty and you not there? A letter; they sell common finds to eat, then their mood sinks, then they sell
  // the rare finds out of spite and walk out, and the town thinks less of you. Send wages by courier to stop it.
  const EX = () => window.EXPED;
  const siteName = id => (L().sites[id] || [id, ''])[0];
  const siteDesc = id => (L().sites[id] || ['', ''])[1];
  const present = (S_ = E.S) => (ensureCaravan(S_).crew || []).filter(m => !m.away);
  const lenOf = k => EX().lengths[k] || EX().lengths.short;
  const lenOpen = k => !EX().lengths[k].needs || !!E.S.flags[EX().lengths[k].needs];
  function siteState(id) {
    E.S.exped = E.S.exped || {}; const s = E.S.exped[id] = E.S.exped[id] || { n: 0, until: 0, unique: false };
    if (s.n >= EX().finds && today(E.S) >= s.until) s.n = 0;        // it has grown back
    return s;
  }
  const pickedClean = id => siteState(id).n >= EX().finds;
  const sitesFrom = place => Object.keys(EX().sites).filter(id => EX().sites[id].from === place && EX().sites[id].known(E.S));
  const partyAt = id => (ensureCaravan(E.S).crew || []).filter(m => m.away && m.away.site === id);
  const partyOf = id => (E.S.parties || {})[id] || null;
  // How good a party is: its best member's skill, a hand for every extra member, and a bonus for a suitable role.
  function partyScore(id, party) {
    const X = EX(), site = X.sites[id]; if (!party.length) return 0;
    return Math.max(...party.map(m => crewSkill(m, site.skill))) + X.extraHand * (party.length - 1) + (party.some(m => site.roles.includes(m.role)) ? X.roleBonus : 0);
  }
  // The search adds 0 to 3 (luck) to the score. The chance in percent that it reaches the difficulty.
  const partyChance = (id, party) => { const need = EX().sites[id].dc - partyScore(id, party); return Math.round(100 * Math.max(0, Math.min(4, 4 - need)) / 4); };
  const perDay = party => party.reduce((n, m) => n + m.wage, 0) * (1 - (passive(E.S, 'cheapCrew') || 0));
  // The wage purse: their wages for the days of the search and the days they wait.
  const partyCost = (id, ids, len, wait) => Math.ceil(perDay(present().filter(m => ids.includes(m.id))) * (lenOf(len).days + (wait || 0)));
  function sendParty(id, ids, len, wait) {
    len = EX().lengths[len] && lenOpen(len) ? len : 'short'; wait = Math.max(0, Math.min(EX().maxWait, wait || 0));
    const site = EX().sites[id]; if (!site || pickedClean(id) || partyAt(id).length) return false;
    const party = present().filter(m => ids.includes(m.id)); if (!party.length) return false;
    const cost = partyCost(id, ids, len, wait); if (E.S.gold < cost) return false;
    E.S.gold -= cost;
    const back = today(E.S) + lenOf(len).days;
    party.forEach(m => { m.away = { site: id, back, from: site.from }; });
    E.S.parties = E.S.parties || {};
    E.S.parties[id] = { from: site.from, len, ids: party.map(m => m.id), per: perDay(party), out: today(E.S), back, until: back + wait, found: null, lost: 0, sold: 0, letter: false, paidTo: back + wait };
    return true;
  }
  const FIND = {
    skerry_point: party => { H.give(E.S, 'wreckers_ledger'); E.S.flags.wreckers = true; return party.some(m => m.id === 'rurik') ? ui('find_skerry_point_rurik') : ui('find_skerry_point'); },
    seventh_shaft: () => { H.give(E.S, 'blue_shard'); E.S.flags.shaft_clue = true; return ui('find_seventh_shaft'); },
    ice_barrows: party => { learnRecipe(E.S, 'rune_of_light'); if (party.some(m => m.id === 'aslak')) { E.S.rep.rimeborn = (E.S.rep.rimeborn || 0) + 1; return ui('find_ice_barrows_aslak'); } return ui('find_ice_barrows'); },
    salt_shoals: () => { E.S.gold += 30; giveMat(E.S, 'spices', 2); return ui('find_salt_shoals'); }
  };
  const addTo = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  // The search itself, on the day they come back: what they found and how it went. What they find fits the place and
  // the length, and a site has only so much to give (a deep search counts for two), so waiting out a site pays nothing.
  function searchDone(id) {
    const P = partyOf(id), X = EX(), site = X.sites[id], L_ = lenOf(P.len), party = partyAt(id);
    const score = partyScore(id, party) + Math.floor(Math.random() * 4);
    const res = score >= site.dc + X.great ? 'great' : score >= site.dc ? 'ok' : 'failed';
    const common = {}, rare = {}, n = res === 'failed' ? 1 : L_.common + (res === 'great' ? 1 : 0) + (party.some(m => m.role === 'gatherer') ? 1 : 0);
    for (let i = 0; i < n; i++) addTo(common, pickOne(site.common), X.stack);
    const r = res === 'failed' ? 0 : L_.rare + (res === 'great' ? 1 : 0);
    for (let i = 0; i < r; i++) addTo(rare, pickOne(site.rare), 1);
    const [lo, hi] = site.gold, gold = res === 'failed' ? 0 : Math.round((res === 'great' ? hi : (lo + hi) / 2) * L_.gold);
    // A deep search is dangerous: someone may come back hurt. A guard makes it less likely.
    const risk = (L_.hurt || 0) * (1 + (site.danger || 0)) * (party.some(m => m.role === 'guard') ? 0.5 : 1);
    const hurt = party.length && Math.random() < risk ? pickOne(party).id : null;
    if (hurt) { const m = party.find(x => x.id === hurt); m.mood = Math.max(0, m.mood - X.mood.hurt); }
    P.found = { res, common, rare, gold, hurt };
  }
  const commonLeft = P => Object.keys(P.found.common).filter(k => P.found.common[k] > 0);
  // One day the purse did not cover. They find a way, and it costs you.
  function unpaidDay(id) {
    const P = partyOf(id), party = partyAt(id), X = EX(), c = P.found.common, left = commonLeft(P);
    if (left.length) { const k = left[0]; const q = Math.min(c[k], X.stack); c[k] -= q; if (!c[k]) delete c[k]; P.sold += q; return; }
    party.forEach(m => { m.mood = Math.max(0, m.mood - X.mood.unpaidDay); }); P.lost += X.mood.unpaidDay;
    if (party.some(m => m.mood <= CV().mood.leaves)) return spite(id);
  }
  // They sell the rest, take what they are owed and walk out, and tell the whole town why.
  function spite(id) {
    const P = partyOf(id), party = partyAt(id), names = party.map(m => m.name).join(` ${ui('and')} `), f = ((window.TRADE || {}).markets || {})[P.from] || {};
    party.forEach(m => { delete m.away; leaveCrew(m.id); E.S.flags.parted = E.S.flags.parted || {}; E.S.flags.parted[m.id] = 'left'; });
    if (f.faction) H.repChange(E.S, f.faction, -EX().spiteRep, { k: 'crew', w: ui('repWhySpite') });
    delete E.S.parties[id];
    E.S.notes.push(`<p><b>${esc(ui('spiteTitle', { p: W().places[P.from].name }))}</b></p><p>${esc(ui('spiteText', { n: names, p: W().places[P.from].name }))}</p>`);
  }
  // The days go by while they are away, wherever you are: the search ends, the purse runs dry, a letter comes.
  function partiesTick() {
    ensureCaravan(E.S); const now = today(E.S);
    // Saves from before v2: a party without a purse waited as long as it took. Give it one; you paid nothing into it, so nothing comes back.
    E.S.crew.filter(m => m.away && !partyOf(m.away.site)).forEach(m => { const id = m.away.site, party = partyAt(id); E.S.parties = E.S.parties || {};
      E.S.parties[id] = { from: m.away.from, len: 'short', ids: party.map(x => x.id), per: perDay(party), out: m.away.back - 2, back: m.away.back, until: m.away.back + EX().maxWait, found: null, lost: 0, sold: 0, letter: false, paidTo: m.away.back + EX().maxWait, old: true }; });
    Object.keys(E.S.parties || {}).forEach(id => {
      const P = partyOf(id); if (!partyAt(id).length) { delete E.S.parties[id]; return; }
      if (!P.found && now >= P.back) searchDone(id);
      if (!P.found || now <= P.until) return;
      // A letter only where you can still do something about it: in their own town, the report says it all.
      if (!P.letter && E.S.place !== P.from) { P.letter = true; E.S.notes.push(letter(id)); }
      for (let d = P.paidTo + 1; d <= now && partyOf(id); d++) { P.paidTo = d; unpaidDay(id); }
    });
  }
  // The letter when the purse is empty: what happens if no one pays, and that you can still send wages.
  function letter(id) {
    const P = partyOf(id), party = partyAt(id), first = party[0], town = W().places[P.from].name, steps = ['stepSell', 'stepMood', 'stepLeave'];
    return `<p><b>${esc(ui('letterTitle', { p: town }))}</b></p><p class="letter"><i>${esc(ui('letterText'))}</i><br><span>— ${esc(ui('letterFrom', { n: first.name, p: town }))}</span></p>`
      + `<ol class="letsteps">${steps.map(k => `<li><b>${esc(ui(k + 'B'))}</b> ${esc(ui(k, { p: town }))}</li>`).join('')}</ol><p>${esc(ui('letterPay'))}</p>`;
  }
  // Send wages by courier: from any town, it reaches them today. Their mood is back to what it was.
  const wageCost = (id, days) => { const P = partyOf(id); return P ? Math.ceil(P.per * days) + EX().courier : 0; };
  function sendWages(id, days) {
    const P = partyOf(id); days = Math.max(1, Math.min(EX().maxWait, days | 0)); if (!P) return false;
    const cost = wageCost(id, days); if (E.S.gold < cost) return false;
    E.S.gold -= cost;
    const from = Math.max(P.until, today(E.S)); P.until = from + days; P.paidTo = Math.max(P.paidTo, today(E.S));
    if (P.lost) { partyAt(id).forEach(m => { m.mood = Math.min(CV().mood.max, m.mood + P.lost); }); P.lost = 0; }
    P.letter = false;
    return cost;
  }
  // Parties that are back report now, as notes on the story screen. What does not fit on your cart stays behind.
  function returnParties() {
    ensureCaravan(E.S); partiesTick(); const X = EX();
    Object.keys(E.S.parties || {}).forEach(id => {
      const P = partyOf(id), party = partyAt(id), L_ = lenOf(P.len);
      if (!party.length || E.S.place !== P.from || !P.found) return;
      const F = P.found, res = F.res, st = siteState(id), names = party.map(m => m.name).join(` ${ui('and')} `);
      const all = Object.assign({}, F.common); Object.keys(F.rare).forEach(k => addTo(all, k, F.rare[k]));
      const want = Object.values(all).reduce((a, b) => a + b, 0), got = Object.keys(all).map(k => [k, giveMat(E.S, k, all[k])]).filter(([, n]) => n > 0);
      const kept = got.reduce((a, [, n]) => a + n, 0);
      const back = P.old ? 0 : Math.max(0, Math.floor(P.per * Math.max(0, P.until - today(E.S))));
      E.S.gold += F.gold + back;
      let extra = '';
      if (res !== 'failed') {
        st.n += L_.counts; if (st.n >= X.finds) st.until = today(E.S) + X.regrow;
        if (!st.unique) { st.unique = true; extra = FIND[EX().sites[id].unique] ? FIND[EX().sites[id].unique](party) : ''; }
        // A great search can turn up a blueprint of a recipe you do not know yet (craften v3).
        const bps = Object.keys(CR().recipes).map(r => CR().recipes[r].blueprint).filter(b => b && !knows(E.S, R.items[b].blueprint) && !E.S.items[b]);
        if (res === 'great' && bps.length) { const b = pickOne(bps); H.give(E.S, b); extra += (extra ? ' ' : '') + esc(ui('partyBlueprint', { i: iname(b) })); }
        party.forEach(m => { m.prog.sites = m.prog.sites || {}; m.prog.sites[id] = 1; m.prog.goodSearches = (m.prog.goodSearches || 0) + 1; });
      }
      party.forEach(m => { delete m.away; m.mood = Math.max(0, Math.min(CV().mood.max, m.mood + (res === 'failed' ? X.mood.failed : X.mood.back))); m.prog.searches = (m.prog.searches || 0) + 1; });
      delete E.S.parties[id];
      E.S.stats = E.S.stats || {}; E.S.stats.searches = (E.S.stats.searches || 0) + 1;
      addXp(E.S, res === 'failed' ? 1 : P.len === 'short' ? 2 : 3);
      const list = got.map(([k, n]) => `${n}× ${esc(L().mats[k] ? L().mats[k][0] : k)}`).join(', ');
      const hurt = F.hurt ? party.find(m => m.id === F.hurt) : null;
      E.S.notes.push(`<div class="partyrep"><p><b>${esc(ui('partyBack', { s: siteName(id) }))}</b></p><p>${esc(ui('party_' + res, { n: names }).replace(party.length === 1 ? /^(\S+) come back/ : /^$/, '$1 comes back'))}</p>`
        + (hurt ? `<p>${esc(ui('partyHurt', { n: hurt.name }))}</p>` : '')
        + `<p>${list ? ui('partyFound', { g: list }) : esc(ui('partyNothing'))}${F.gold ? ' ' + ui('partyGold', { n: F.gold }) : ''}</p>`
        + (kept < want ? `<p class="lost">${esc(ui(kept ? 'partyNoRoom' : 'partyNoRoomAll'))}</p>` : '')
        + (P.sold ? `<p>${esc(ui('partySold', { n: P.sold }))}</p>` : '') + (P.lost ? `<p>${esc(ui('partySulk', { d: today(E.S) - P.until }))}</p>` : '')
        + (back ? `<p>${ui('partyPurseBack', { n: back })}</p>` : '')
        + (extra ? `<p>${extra}</p>` : '') + (st.n >= X.finds ? `<p>${esc(ui('pickedCleanNow', { d: st.until }))}</p>` : '') + '</div>');
    });
    checkGoals();
  }
  H.sitesFrom = (S_, place) => sitesFrom(place);
  H.siteName = id => siteName(id);
  H.siteDesc = id => siteDesc(id);
  H.present = S_ => present(S_);
  H.partyAt = (S_, id) => partyAt(id);
  H.partyOf = (S_, id) => partyOf(id);
  H.lengthsOpen = () => Object.keys(EX().lengths).filter(lenOpen);
  H.partyChance = (S_, id, ids) => partyChance(id, present().filter(m => ids.includes(m.id)));
  H.sendParty = (S_, id, ids, len, wait) => sendParty(id, ids, len, wait);
  H.partyCost = (S_, id, ids, len, wait) => partyCost(id, ids, len, wait);
  H.wageCost = (S_, id, days) => wageCost(id, days);
  H.sendWages = (S_, id, days) => sendWages(id, days);
  H.partiesTick = () => partiesTick();
  H.pickedClean = (S_, id) => pickedClean(id);
  H.cleanUntil = (S_, id) => siteState(id).until;
  H.awayFrom = (S_, place) => (ensureCaravan(S_).crew || []).filter(m => m.away && m.away.from === place);
  H.returnParties = () => returnParties();
  H.waitForParty = (S_, place) => { const a = H.awayFrom(S_, place); if (!a.length) return 0; const back = Math.min(...a.map(m => m.away.back)), d = back - today(S_);
    if (d > 0) { S_.time.day = back; S_.time.phase = 0; H.rest(S_); } return d; };

  return {
    choiceBonus, crewWith, settleWages, returnParties, moodAll, CV, ensureCaravan, toughOf, capNow, goalProgress,
    moodKey, roleName, siteName, supplyCap, canOpen, goodOf, canPack, wages, fitting, leaveCrew, checkGoals,
    crewTravel, rideCart, cartRoad, crewSkill
  };
};

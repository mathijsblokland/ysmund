// The storehouse: a storeroom you rent in a town, for crates and loose supplies (Pakhuis, 2 January 2027).
// You choose how many crates and stacks, for 50 days at a time (data/caravan.js: store). In the storehouse the
// screen looks like your cart: tap a slot and it goes to the other side. At that town's market you can sell
// straight from the storehouse (js/trade.js). Caravan → Storehouse shows what lies where, to look at only.
//
// Save: S.stores[place] = { crates, stacks, until, goods: {good: n}, cost: {good: price}, mats: {mat: n} }.
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).storeView = function (E) {
  const { H, ui, esc, $, W, section, screen, hud, nav, render, bindChrome, save, tabs, sheet, bindSheet, picImg, matPic } = E;
  const T = () => window.TRADE, CV = () => window.CARAVAN;
  const CR = () => window.CRAFT, ST = () => CV().store;
  const today = S_ => S_.time ? S_.time.day : (S_.day || 1);
  const capNow = () => E.capNow(), supplyCap = () => E.supplyCap(), cartUsed = () => E.cartUsed();
  const gname = g => E.gname(g), mname = m => E.mname(m);
  const STACK = () => CR().bag.stack;
  const stacksOf = mats => Object.values(mats || {}).reduce((n, v) => n + Math.ceil(v / STACK()), 0);

  // ---------- the rules ----------
  const storeOf = (S_, p) => (S_.stores || {})[p] || null;
  const hasStore = p => !!(T().markets || {})[p];   // every town with a market has a storehouse
  // But not every storehouse lets you in. Greyhold: Brenna, after her story in chapter 2. Saltmere: the Salt Vaults, in
  // chapter 3. Ysmund and Hvitmark: once Brenna's is open and the town likes you. A room you rent stays yours.
  const friendOf = (S_, p) => { const f = ((T().markets || {})[p] || {}).faction; return !!f && (S_.rep[f] || 0) >= ST().likes; };
  const OPENS = { greyhold: S_ => !!S_.flags.store_greyhold, saltmere: S_ => !!S_.flags.store_saltmere };
  const known = (S_, p) => hasStore(p) && (!!storeOf(S_, p) || (OPENS[p] ? OPENS[p](S_) : !!S_.flags.store_greyhold && friendOf(S_, p)));
  // Like the market: when the town is hostile, the storehouse shuts its doors too.
  const shut = (S_, p) => !!H.tradeClosed && H.tradeClosed(S_, p);
  const locked = (S_, p) => { const s = storeOf(S_, p); return !!s && (today(S_) > s.until || shut(S_, p)); };
  const used = s => ({ crates: Object.values(s.goods).reduce((a, b) => a + b, 0), stacks: stacksOf(s.mats) });
  const friendly = (S_, p) => { const f = ((T().markets || {})[p] || {}).faction; return !!f && (S_.rep[f] || 0) >= 2; };
  // What room costs: per crate and stack per day, less for friends.
  function rentCost(S_, p, crates, stacks, days) {
    const R = ST(), full = (crates * R.crate + stacks * R.stack) * days;
    return Math.ceil(full * (friendly(S_, p) ? 1 - R.friend : 1));
  }
  // A new contract (or a renewal once it ran out): `days` from today, at least room for what is stored. Returns the price.
  function quote(S_, p, crates, stacks) {
    const s = storeOf(S_, p), R = ST();
    if (s && !locked(S_, p)) {         // more room while the contract runs: only the days that are left
      const left = s.until - today(S_);
      return rentCost(S_, p, Math.max(0, crates - s.crates), Math.max(0, stacks - s.stacks), left);
    }
    return rentCost(S_, p, crates, stacks, R.days) + (s ? R.fine : 0);
  }
  function rent(S_, p, crates, stacks) {
    const R = ST(); S_.stores = S_.stores || {}; if (shut(S_, p) || !known(S_, p)) return false;
    const s = storeOf(S_, p), u = s ? used(s) : { crates: 0, stacks: 0 };
    crates = Math.max(0, Math.min(R.max.crates, crates)); stacks = Math.max(0, Math.min(R.max.stacks, stacks));
    const active = s && !locked(S_, p);
    if (active && crates < s.crates) crates = s.crates;
    if (active && stacks < s.stacks) stacks = s.stacks;
    if (crates < u.crates || stacks < u.stacks || crates + stacks === 0) return false;
    const cost = quote(S_, p, crates, stacks); if (cost > S_.gold) return false;
    S_.gold -= cost;
    if (active) Object.assign(s, { crates, stacks });
    else S_.stores[p] = Object.assign(s || { goods: {}, cost: {}, mats: {} }, { crates, stacks, until: today(S_) + R.days });
    return cost;
  }
  // One crate or one stack to the other side. to: 'store' or 'cart'. Returns true if it moved.
  function moveCrate(S_, p, g, to) {
    const s = storeOf(S_, p), c = S_.cart; if (!s || locked(S_, p)) return false;
    if (to === 'store') {
      if (!c.goods[g] || used(s).crates >= s.crates) return false;
      const had = s.goods[g] || 0; s.cost[g] = ((s.cost[g] || 0) * had + (c.cost[g] || 0)) / (had + 1);
      s.goods[g] = had + 1; c.goods[g]--; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; }
    } else {
      if (!s.goods[g] || cartUsed() >= capNow()) return false;
      const had = c.goods[g] || 0; c.cost[g] = ((c.cost[g] || 0) * had + (s.cost[g] || 0)) / (had + 1);
      c.goods[g] = had + 1; s.goods[g]--; if (!s.goods[g]) { delete s.goods[g]; delete s.cost[g]; }
    }
    return true;
  }
  function moveStack(S_, p, m, to) {
    const s = storeOf(S_, p); if (!s || locked(S_, p)) return false;
    const from = to === 'store' ? (S_.mats || {}) : s.mats, into = to === 'store' ? s.mats : (S_.mats = S_.mats || {});
    const n = Math.min(STACK(), from[m] || 0); if (!n) return false;
    const trial = Object.assign({}, into); trial[m] = (trial[m] || 0) + n;
    if (stacksOf(trial) > (to === 'store' ? s.stacks : supplyCap())) return false;
    into[m] = (into[m] || 0) + n; from[m] -= n; if (!from[m]) delete from[m];
    return true;
  }
  Object.assign(H, { storeOf, storeKnown: known, storeShut: shut, storeRent: (S_, p, c, s) => rent(S_, p, c, s), storeQuote: quote, storeLocked: locked,
    storeCrate: moveCrate, storeStack: moveStack, storeUsed: (S_, p) => used(storeOf(S_, p)) });

  // ---------- the screens ----------
  let TAB = 'cargo', RENT = null, MSG = '';
  const sname = p => ui('store_' + p);
  const cell = (inner, st, attrs) => `<button type="button" class="pcell ${st || ''}" ${attrs}>${inner}</button>`;
  const empty = crate => `<span class="pcell empty ${crate ? 'kcrate' : ''}" aria-hidden="true"></span>`;
  const crateCell = (g, side, off) => { const src = (window.IMAGES || {})[T().goods[g].img];
    return cell(`${src ? picImg(src, 78) : ico(T().goods[g].icon, 24, '#EDE3CC')}<span class="kcratelab">${ui('crateW')}</span>`, 'kcrate', `data-mv="${side}:c:${g}" aria-label="${esc(ui(side === 'cart' ? 'storeThis' : 'loadThis', { i: ui('crateOf', { g: gname(g) }) }))}" ${off ? 'disabled' : ''}`); };
  const stackCell = (m, n, side, off) => { const col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
    return `<button type="button" class="pcell" data-mv="${side}:m:${m}" aria-label="${esc(ui(side === 'cart' ? 'storeThis' : 'loadThis', { i: `${mname(m)} ×${n}` }))}" style="border:1.5px solid ${col};box-shadow:inset 0 0 12px ${col}40" ${off ? 'disabled' : ''}>${matPic(m, 24, 80)}${n > 1 ? `<span class="pqty">${n}</span>` : ''}</button>`; };
  function grid(side, s) {
    const S = E.S, c = S.cart;
    if (TAB === 'cargo') {
      const holder = side === 'cart' ? c.goods : s.goods, cap = side === 'cart' ? capNow() : s.crates;
      const full = side === 'cart' ? used(s).crates >= s.crates : cartUsed() >= capNow();
      const list = []; Object.keys(holder).sort().forEach(g => { for (let i = 0; i < holder[g]; i++) list.push(g); });
      const orders = side === 'cart' ? c.orders.reduce((a, o) => a + o.qty, 0) : 0;
      return `<div class="pgrid six">${list.map(g => crateCell(g, side, full)).join('')}${Array.from({ length: Math.max(0, cap - list.length - orders) }, () => empty(true)).join('')}</div>`;
    }
    const mats = side === 'cart' ? (S.mats || {}) : s.mats, cap = side === 'cart' ? supplyCap() : s.stacks;
    const cells = []; Object.keys(mats).sort().forEach(m => { let left = mats[m]; while (left > 0) { const n = Math.min(left, STACK()); cells.push([m, n]); left -= n; } });
    return `<div class="pgrid six">${cells.map(([m, n]) => stackCell(m, n, side, false)).join('')}${Array.from({ length: Math.max(0, cap - cells.length) }, () => empty(false)).join('')}</div>`;
  }
  function rentSheet(p) {
    const S = E.S, s = storeOf(S, p), R = ST(), active = s && !locked(S, p), u = s ? used(s) : { crates: 0, stacks: 0 };
    const cost = quote(S, p, RENT.crates, RENT.stacks), can = cost <= S.gold && RENT.crates + RENT.stacks > 0 && (!active || RENT.crates > s.crates || RENT.stacks > s.stacks);
    const minC = active ? s.crates : u.crates, minS = active ? s.stacks : u.stacks;
    const row = (k, name, sub, min, max) => `<div class="strent"><span><b>${esc(name)}</b><small>${esc(sub)}</small></span>
      <button type="button" class="btn-paper" data-rent="${k}:-1" aria-label="${esc(ui('fewerOf', { w: name.toLowerCase() }))}" ${RENT[k] <= min ? 'disabled' : ''}>${ico('minus', 14, '#2B2118', 2.2)}</button><span class="strentn">${RENT[k]}</span>
      <button type="button" class="btn-paper" data-rent="${k}:1" aria-label="${esc(ui('moreOf', { w: name.toLowerCase() }))}" ${RENT[k] >= max ? 'disabled' : ''}>${ico('plus', 14, '#2B2118', 2.2)}</button></div>`;
    const lines = active ? ui('storeMoreLine', { d: s.until }) : ui(s ? 'storeRenewLine' : 'storeNewLine', { a: today(S), b: today(S) + R.days, n: R.days });
    return sheet({ label: ui('rentRoom'), cls: 'stsheet', body: `
      <div><span class="lab" style="color:#8A5A1A">${esc(W().places[p].name + ' · ' + sname(p))}</span><h2 class="stsh">${esc(ui(active ? 'moreRoom' : 'rentRoom'))}</h2><p class="stsub">${esc(lines)}</p></div>
      ${row('crates', ui('cratesW'), ui('cratesFor'), minC, R.max.crates)}${row('stacks', ui('stacksW'), ui('stacksFor'), minS, R.max.stacks)}
      <div class="stsum">${friendly(S, p) ? `<span class="stfriend">${esc(ui('storeFriends', { f: E.L().ui.factions[T().markets[p].faction] }))}</span>` : ''}${s && !active ? `<span><span>${esc(ui('storeFine'))}</span><b>${R.fine}</b></span>` : ''}
        <span class="sttot"><span>${esc(ui(active ? 'storeUntilDay' : 'storeForDays', { n: R.days, d: active ? s.until : 0 }))}</span><b>${ico('coin', 15, '#8A5A1A', 1.8)}${cost}</b></span></div>
      <p class="stsub">${esc(ui('storeRules'))}</p>
      <button type="button" class="btn-gold" id="strentok" ${can ? '' : 'disabled style="opacity:0.55"'}>${ico('key', 18, '#1B1208', 2)}${esc(cost > S.gold ? ui('notEnoughGold') : ui(active ? 'payMore' : 'rentFor', { n: cost }))}</button>` });
  }
  function openStore() { TAB = 'cargo'; RENT = null; MSG = ''; save(); storeView(); }
  function storeView() {
    const S = E.S, p = S.place; if (!hasStore(p)) { E.VIEW = 'story'; return render(); }
    E.VIEW = 'store'; E.SCREEN = 'store';
    const s = storeOf(S, p), lock = locked(S, p), R = ST();
    const head = `<div style="display:flex;align-items:flex-end;gap:10px"><div style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(W().places[p].name)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${esc(sname(p))}</h1></div>
      ${s && !lock ? `<button type="button" class="btn-line" id="strent" style="min-height:40px">${ico('key', 16, '#C9D6DE')}${esc(ui('rentW'))}</button>` : ''}</div>`;
    const msg = MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(MSG)}</span></div>` : ''; MSG = '';
    let body;
    if (shut(S, p)) {
      body = `${section(ui('storeShutTitle'), `<div class="cvcard" style="gap:8px;border-color:#6A4A28"><span style="font-size:14.5px;line-height:1.4;color:#F2C46E">${esc(ui(s ? 'storeShutYours' : 'storeShut'))}</span></div>`)}`;
    } else if (!s || lock) {
      const cheapest = rentCost(S, p, 1, 0, R.days);
      const gives = [['cart', 'storeGive1'], ['coin', 'storeGive2'], ['key', 'storeGive3']].map(([i, k]) => `<div style="display:flex;gap:10px;align-items:flex-start">${ico(i, 18, '#C9A56A')}<span style="font-size:14.5px;line-height:1.35;color:#D7DEE3">${esc(ui(k))}</span></div>`).join('');
      const stored = s ? `${section(ui('storeLockedTitle'), `<div class="cvcard" style="gap:8px;border-color:#6A4A28"><span style="font-size:14.5px;line-height:1.4;color:#F2C46E">${esc(ui('storeLockedText', { d: s.until, n: R.fine }))}</span></div>`)}` : '';
      body = `<p style="margin:0;font-size:15.5px;line-height:1.45;color:#D7DEE3">${esc(ui('storeIntro_' + p))}</p>${stored}
        ${s ? '' : section(ui('storeGivesTitle'), `<div class="cvcard" style="gap:10px">${gives}</div>`)}
        <button type="button" class="btn-gold" id="strent">${ico('key', 18, '#1B1208', 2)}${esc(s ? ui('storeReopen') : ui('rentRoom'))}${s ? '' : `<span class="stfrom">${esc(ui('fromW'))} ${ico('coin', 14, '#1B1208', 2)}${cheapest}</span>`}</button>`;
    } else {
      const u = used(s);
      const lab = (t, sub, col) => `<div style="display:flex;align-items:center;gap:10px"><span class="lab" style="color:${col}">${t}</span><span style="flex-grow:1;height:1px;background:linear-gradient(90deg,${col}88,${col}00)"></span><span style="font-size:12px;color:#9FB0BC">${sub}</span></div>`;
      const cartN = TAB === 'cargo' ? `${ui('cargoW')} ${cartUsed()}/${capNow()}` : `${ui('suppliesW')} ${stacksOf(S.mats)}/${supplyCap()}`;
      const storeN = TAB === 'cargo' ? `${ui('cargoW')} ${u.crates}/${s.crates}` : `${ui('suppliesW')} ${u.stacks}/${s.stacks}`;
      const sells = !!(T().markets || {})[p];
      body = `${tabs([['cargo', ui('cargoW'), null, 'cart'], ['supplies', ui('suppliesW'), null, 'leaf']], TAB, 'sttab')}
        <section style="display:flex;flex-direction:column;gap:10px">${lab(esc(ui('onYourCart') + ' · ' + cartN), esc(ui('tapToStore')), '#C9A56A')}${grid('cart', s)}</section>
        <section style="display:flex;flex-direction:column;gap:10px">${lab(esc(ui('inTheStore') + ' · ' + storeN), esc(ui('tapToLoad')), '#7FC0C1')}${grid('store', s)}</section>
        ${sells ? `<button type="button" class="btn-line" id="stmarket" style="width:100%;min-height:48px">${ico('coin', 17, '#C9D6DE')}${esc(ui('sellAtMarket', { m: T().markets[p].name }))}</button>` : ''}
        <p style="margin:0;text-align:center;font-size:13.5px;line-height:1.35;color:#9FB0BC">${esc(ui('storeUntil', { d: s.until }))}</p>`;
    }
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${head}${msg}${body}
      <button class="btn-dark" id="stleave2" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${esc(ui('leaveStore'))}</button></main>${RENT ? rentSheet(p) : ''}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
    document.querySelectorAll('[data-sttab]').forEach(b => b.onclick = () => { TAB = b.dataset.sttab; storeView(); });
    document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const [side, kind, k] = b.dataset.mv.split(':'), to = side === 'cart' ? 'store' : 'cart';
      if (kind === 'c' ? moveCrate(S, p, k, to) : moveStack(S, p, k, to)) save(); storeView(); });
    const rb = $('#strent'); if (rb) rb.onclick = () => { const x = storeOf(S, p), u = x ? used(x) : { crates: 0, stacks: 0 };
      RENT = x && !locked(S, p) ? { crates: x.crates, stacks: x.stacks } : { crates: Math.max(u.crates, x ? x.crates : 4), stacks: Math.max(u.stacks, x ? x.stacks : 6) }; storeView(); };
    document.querySelectorAll('[data-rent]').forEach(b => b.onclick = () => { const [k, d] = b.dataset.rent.split(':'); RENT[k] = Math.max(0, Math.min(R.max[k], RENT[k] + Number(d))); storeView(); });
    const ok = $('#strentok'); if (ok) ok.onclick = () => { const cost = rent(S, p, RENT.crates, RENT.stacks); if (cost !== false) { MSG = ui('rentedMsg', { n: cost, d: storeOf(S, p).until }); RENT = null; save(); } storeView(); };
    if (RENT) bindSheet(() => { RENT = null; storeView(); });
    const mk = $('#stmarket'); if (mk) mk.onclick = () => { E.SELLFROM = 'store'; E.openMarket(true); };
    $('#stleave2').onclick = () => { RENT = null; E.VIEW = 'story'; save(); render(); };
    bindChrome();
  }
  // Caravan → Storehouse: what lies where, to look at only.
  function storesTab() {
    const S = E.S, list = Object.keys(S.stores || {});
    if (!list.length) return `<div class="crempty">${ico('store', 22, '#8FA3B0')}<span>${esc(ui('noStores'))}</span></div>`;
    const cards = list.map(p => { const s = S.stores[p], lock = locked(S, p), u = used(s);
      const crates = []; Object.keys(s.goods).forEach(g => { for (let i = 0; i < s.goods[g]; i++) crates.push(crateCell(g, 'store', true)); });
      const stacks = []; Object.keys(s.mats).forEach(m => { let left = s.mats[m]; while (left > 0) { const n = Math.min(left, STACK()); stacks.push(stackCell(m, n, 'store', true)); left -= n; } });
      const chip = lock ? E.darkChip(ui('lockedRent'), '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.5)', 'key', 11) : E.darkChip(ui('untilDay', { n: s.until }), '#A9D6D2', 'rgba(14,19,26,0.6)', '#3F7778', 'key', 11);
      return `<div class="cvcard" style="gap:10px${lock ? ';border-color:#6A4A28' : ''}"><div style="display:flex;align-items:center;gap:8px"><span style="flex:1;font-family:var(--fell);font-size:20px;color:#F3EBDA">${esc(W().places[p].name)}</span>${chip}</div>
        ${crates.length + stacks.length ? `<div class="pgrid six stlook">${crates.join('')}${stacks.join('')}</div>` : `<span style="font-size:13.5px;color:#9FB0BC">${esc(ui('storeEmpty'))}</span>`}
        <span style="font-size:13px;color:${lock ? '#F2C46E' : '#9FB0BC'}">${esc(shut(S, p) ? ui('storeShutShort') : lock ? ui('storeLockedShort', { d: s.until }) : ui('storeFill', { a: u.crates, b: s.crates, c: u.stacks, d: s.stacks }))}</span></div>`; }).join('');
    return `${section(ui('storedInTowns'), cards, `<span style="font-size:12px;color:#9FB0BC">${esc(ui('lookOnly'))}</span>`)}<p class="crnote">${esc(ui('storesNote'))}</p>`;
  }
  return { openStore, storeView, storesTab };
};

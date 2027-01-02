// Buying and selling: the shops with a counter (data/shops.js), and the markets of the open world with their prices,
// orders and events (data/trade.js).
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).trade = function (E) {
  const { R, makePrice, itemValue, itemColour, esc, iname, itemIcon, passive, ui, CR, tipCard, tipLab, itemKind, tipName,
    tipText, idesc, $, render, H, save, L, CV, capNow, addXp, checkGoals, W, giveMat, mname, matPic, parchment,
    section, screen, hud, coach, darkChip, repLabel, metFactions, tabs, nav, takeMat, levelGate, bindSel, bindChrome } = E;
  // These come from a part that starts later.
  const findRoute = (...a) => E.findRoute(...a);

  // ---------- shops: buy and sell at a counter (scene.shop, data/shops.js) ----------
  // A shop lives in the story, not in your Pack: Buy (light, the keeper's goods) above, Sell (dark, your Pack) below.
  // Tap an item for its card, choose how many with − and +, then buy or sell. Bought things go into your Pack.
  let SHOPSEL = null, SHOPQ = 1, SHOPMSG = '', SHOPAT = null;
  const shopOf = sc => (window.SHOPS || {})[sc.shop];
  const shopPlace = sh => E.S.world ? E.S.place : sh.place || 'ysmund';
  const packUsed = () => Object.values(E.S.items).reduce((n, v) => n + (v > 0 ? v : 0), 0);
  const packCap = () => (R.packSize || 24) + (H.passive(E.S, 'packRoom') || 0);   // a bigger pack (craften v3: passive packRoom)
  function sellTotal(place, k, n) { let t = 0; for (let i = 0; i < n; i++) t += makePrice(place, k, i); return t; }
  function shopMax(sh, side, k) {
    const S = E.S;
    if (side === 'buy') return Math.max(0, Math.min(Math.floor(S.gold / shopCost(sh, k)), packCap() - packUsed()));
    return sh.buys && itemValue(k) ? S.items[k] || 0 : 0;
  }
  function shopCell(sh, side, k) {
    const S = E.S;
    const key = side + ':' + k, sel = SHOPSEL === key, c = itemColour(k), img = (window.IMAGES || {})[H.itemPicId(k)];
    const price = side === 'buy' ? shopCost(sh, k) : sh.buys && itemValue(k) ? makePrice(shopPlace(sh), k) : 0;
    const n = side === 'sell' ? S.items[k] : 0;
    return `<button class="pcell ${side === 'buy' ? 'scell' : ''} ${side === 'sell' && !price ? 'nosale' : ''}" data-shop="${key}" aria-expanded="${sel}" aria-label="${esc(iname(k))}${n > 1 ? ' ×' + n : ''}${price ? ' · ' + price : ''}" style="border:1.5px solid ${c};box-shadow:inset 0 0 12px ${c}40${sel ? ';outline:2px solid ' + (side === 'buy' ? '#2B2118' : '#F3EBDA') + ';outline-offset:2px' : ''}">${img ? `<img src="${esc(img)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(itemIcon(k), 24, '#EDE3CC')}<span class="pgem" style="background:${c}"></span>${n > 1 ? `<span class="pqty">${n}</span>` : ''}${price ? `<span class="ptag">${price}</span>` : ''}</button>`;
  }
  // What something costs you in a shop: Haggler takes off 15%, Bog Remedy a quarter of anything that heals (the better of the two counts).
  const shopCost = (sh, k) => { const v = sh.stock[k], off = Math.max(passive(E.S, 'haggle') || 0, !(R.items[k] || {}).food && (R.items[k] || {}).heal ? passive(E.S, 'cheapDrinks') || 0 : 0); return v == null ? v : off ? Math.max(1, Math.ceil(v * (1 - off))) : v; };
  function shopTip(sh, side, k) {
    const S = E.S;
    const max = shopMax(sh, side, k), q = Math.max(1, Math.min(SHOPQ, max || 1)), place = shopPlace(sh);
    const total = side === 'buy' ? shopCost(sh, k) * q : sellTotal(place, k, q);
    const step = max > 1 ? `<span class="mstep"><button id="shopless" aria-label="${ui('less')}" ${q > 1 ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" id="shopmore" aria-label="${ui('more')}" ${q < max ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span>` : '';
    const why = side === 'buy' ? (S.gold < shopCost(sh, k) ? ui('needsN', { n: shopCost(sh, k) }) : ui('packFull')) : ui('innNoBuy');
    const act = max ? `<button class="btn-gold" id="shopdeal" style="padding:8px 14px">${ico('coin', 16, '#1B1208')}${esc(ui(side === 'buy' ? 'buyNFor' : 'sellNFor', { q, n: total }))}</button>` : `<span style="font-size:13px;color:#6A5440">${esc(why)}</span>`;
    const liked = side === 'sell' && max && (CR().sell.likes[place] || []).includes(k) ? `<span style="font-size:12.5px;color:#2E6566">${esc(ui('shopWanted'))}</span>` : '';
    const own = side === 'buy' && S.items[k] ? `<span style="font-size:12.5px;color:#6A5440">${esc(ui('youHaveN', { n: S.items[k] }))}</span>` : '';
    return tipCard(`${tipLab(`${itemKind(k)}${side === 'sell' && S.items[k] > 1 ? ' · ×' + S.items[k] : ''}`)}${tipName(esc(iname(k)))}${tipText(esc(idesc(k)))}<div style="margin-top:4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${step}${act}</div>${liked}${own}`, iname(k));
  }
  function shopPanel(sc) {
    const S = E.S;
    const sh = shopOf(sc); if (!sh) return '';
    if (SHOPAT !== S.scene) { SHOPAT = S.scene; SHOPSEL = null; SHOPQ = 1; }
    const [side, k] = SHOPSEL ? SHOPSEL.split(':') : [];
    const goods = Object.keys(sh.stock);
    const buyTip = side === 'buy' && sh.stock[k] ? shopTip(sh, 'buy', k) : '';
    const buy = `<div class="shopbuy"><div class="shophead"><span class="lab" style="font-size:11px;color:#8A5A1A">${ico('coin', 13, '#8A5A1A')}${esc(ui('shopBuy'))}</span><span class="lab" style="font-size:11px;color:#5A4632">${ui('yourCrowns', { n: S.gold })}</span></div>
      <div style="position:relative"><div class="pgrid">${goods.map(g => shopCell(sh, 'buy', g)).join('')}</div>${buyTip}</div></div>`;
    let sell = '';
    if (sh.buys) {
      const inv = Object.keys(S.items).filter(x => S.items[x] > 0).sort((a, b) => (itemValue(b) ? 1 : 0) - (itemValue(a) ? 1 : 0));
      const cells = Math.max(5, Math.ceil(inv.length / 5) * 5);
      const grid = Array.from({ length: cells }, (_, i) => inv[i] ? shopCell(sh, 'sell', inv[i]) : `<span class="pcell empty" aria-hidden="true"></span>`).join('');
      const sellTip = side === 'sell' && S.items[k] > 0 ? shopTip(sh, 'sell', k) : '';
      sell = `<div class="shopsell"><div class="shophead"><span style="display:flex;align-items:center;gap:5px;font-family:var(--sc);font-weight:700;font-size:12px;color:#A9D6D2">${ico('pack', 14, '#A9D6D2')}${ui('shopSell')} · ${ui('packCap', { a: packUsed(), b: packCap() })}</span><span class="bar" style="height:6px;flex-grow:1;max-width:120px"><span style="width:${Math.min(100, packUsed() / packCap() * 100)}%;background:#5E9A9B"></span></span></div>
        ${inv.some(x => itemValue(x)) ? '' : `<span style="font-size:13px;color:#9FB0BC">${esc(ui('shopNothing'))}</span>`}
        <div style="position:relative"><div class="pgrid">${grid}</div>${sellTip}</div></div>`;
    }
    return `<div class="shop">${buy}${sell}</div>`;
  }
  function bindShop(sc) {
    const S = E.S;
    const sh = shopOf(sc); if (!sh) return;
    const redraw = () => { const y = $('#scroll') ? $('#scroll').scrollTop : 0; render(); if ($('#scroll')) $('#scroll').scrollTop = y; placeShopPop(); };
    document.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => { SHOPSEL = SHOPSEL === b.dataset.shop ? null : b.dataset.shop; SHOPQ = 1; redraw(); });
    const c = $('#popclose'); if (c) c.onclick = () => { SHOPSEL = null; redraw(); };
    const less = $('#shopless'); if (less) less.onclick = () => { SHOPQ = Math.max(1, SHOPQ - 1); redraw(); };
    const more = $('#shopmore'); if (more) more.onclick = () => { SHOPQ++; redraw(); };
    const deal = $('#shopdeal'); if (deal) deal.onclick = () => {
      const [side, k] = SHOPSEL.split(':'), q = Math.max(1, Math.min(SHOPQ, shopMax(sh, side, k)));
      if (side === 'buy') { S.gold -= shopCost(sh, k) * q; H.give(S, k, q); SHOPMSG = ui('boughtN', { q, i: iname(k), n: shopCost(sh, k) * q }); }
      else { const place = S.place; if (!S.world) S.place = shopPlace(sh); let n = 0; for (let i = 0; i < q; i++) n += H.sellMade(S, k); if (!S.world) S.place = place; SHOPMSG = ui('soldN', { q, i: iname(k), n }); if (!(S.items[k] > 0)) SHOPSEL = null; }
      SHOPQ = 1; save(); redraw(); shopToast();
    };
    placeShopPop();
  }
  function placeShopPop() {
    // The card floats under the item it belongs to, over what follows, like the cards in your Pack.
    // Nothing moves: the page only gets room at the bottom when the card would hang past the end.
    const shop = $('.shop'); if (shop) shop.style.paddingBottom = '';
    const pop = $('#pop'); if (!pop || !SHOPSEL) return;
    const anchor = document.querySelector(`[data-shop="${SHOPSEL}"]`); if (!anchor) return;
    const box = pop.parentElement.getBoundingClientRect(), t = anchor.getBoundingClientRect();
    pop.style.top = (t.bottom - box.top + 10) + 'px';
    $('#poparrow').style.left = Math.max(10, Math.min(box.width - 26, t.left - box.left + t.width / 2 - 8)) + 'px';
    const sc = $('#scroll'); if (!sc || !shop) return;
    const over = pop.getBoundingClientRect().bottom + 24 - (sc.getBoundingClientRect().top + sc.scrollHeight - sc.scrollTop);
    if (over > 0) shop.style.paddingBottom = over + 'px';
  }
  function shopToast() {
    if (!SHOPMSG) return;
    document.querySelectorAll('.shoptoast').forEach(t => t.remove());
    const el = document.createElement('div'); el.className = 'shoptoast'; el.setAttribute('role', 'status');
    el.innerHTML = `${ico('check', 16, '#A9D6D2')}<span>${esc(SHOPMSG)}</span>`; SHOPMSG = '';
    (document.querySelector('.screen') || document.body).appendChild(el); el.addEventListener('animationend', () => el.remove());
  }

  // ---------- trade (phase B2) ----------
  // Goods, markets and prices live in data/trade.js. A market's prices follow its "pressure" per good:
  // +1 for every crate bought there, −1 for every crate sold. Pressure fades a little each day, stock grows back,
  // and now and then a market has news that makes one good cheap or dear.
  const T = () => window.TRADE;
  const gname = g => (L().goods[g] || [g, ''])[0];
  const gdesc = g => (L().goods[g] || ['', ''])[1];
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const today = S_ => S_.time ? S_.time.day : (S_.day || 1);
  function ensureTrade(S_) {
    if (!S_.cart) S_.cart = { kind: 'handcart', cap: CV().carts.handcart.cap, goods: {}, cost: {}, orders: [] };   // carts and their upgrades: data/caravan.js
    const c = S_.cart; c.goods = c.goods || {}; c.cost = c.cost || {}; c.orders = c.orders || [];   // older or damaged saves
    S_.markets = S_.markets || {}; S_.seen = S_.seen || {}; S_.offers = S_.offers || {}; S_.stats = S_.stats || {};
    R.factions.forEach(f => { if (S_.rep[f] == null) S_.rep[f] = 0; });
    return S_.cart;
  }
  function market(place) {
    const S = E.S;
    const M = T().markets[place]; if (!M) return null;
    ensureTrade(S);
    let m = S.markets[place]; const was = m && m.day;
    if (!m) m = S.markets[place] = { day: today(S), p: {}, stock: Object.assign({}, M.makes), ev: null, vol: 0 };
    while (m.day < today(S)) {          // catch up on the days since the last visit
      m.day++;
      for (const g in m.p) { const d = Math.max(1, Math.round(Math.abs(m.p[g]) * 0.25)); m.p[g] = m.p[g] > 0 ? Math.max(0, m.p[g] - d) : Math.min(0, m.p[g] + d); if (!m.p[g]) delete m.p[g]; }
      for (const g in M.makes) m.stock[g] = Math.min(Math.max(M.makes[g], m.stock[g] || 0), (m.stock[g] || 0) + Math.max(1, Math.ceil(M.makes[g] / 4)));
      if (m.loose) { const LS = CR().loose; for (const x in m.loose) m.loose[x] = Math.min(LS.start, m.loose[x] + LS.refill); }
      if (m.ev && m.ev.until <= m.day) m.ev = null;
      const list = T().events[place] || [];
      const can = list.filter(e => !e.req || e.req(S));   // some news only happens while a story runs (req)
      if (!m.ev && can.length && Math.random() < T().eventChance) { const e = pickOne(can); m.ev = { id: e.id, until: m.day + e.days }; }
    }
    if (m.day !== was) save();   // kept at once: opening the game again does not bring other news
    return m;
  }
  function evOf(place) { const m = market(place); return m && m.ev ? (T().events[place] || []).find(e => e.id === m.ev.id) || null : null; }
  function goodFactor(place, g) { const M = T().markets[place]; return M.makes[g] != null ? T().made : M.wants.includes(g) ? T().wanted : 1; }
  function midPrice(place, g, extra) {
    const m = market(place), e = evOf(place);
    const mult = Math.max(T().floor, Math.min(T().ceiling, 1 + T().step * ((m.p[g] || 0) + (extra || 0))));
    return T().goods[g].base * goodFactor(place, g) * mult * (e && e.good === g ? e.factor : 1) * modFactor(place, g);
  }
  // Standing changes in a market that the story makes (TRADE.mods: place, good, factor, when(S), text).
  const modsOf = place => (T().mods || []).filter(x => x.place === place && (!x.when || x.when(E.S)));
  const modFactor = (place, g) => modsOf(place).filter(x => x.good === g).reduce((f, x) => f * x.factor, 1);
  function repOf(place) { const S = E.S; const f = T().markets[place].faction; return f ? (S.rep[f] || 0) : 0; }
  function repAdj(place, side) { const S = E.S; const r = Math.max(-2, Math.min(4, repOf(place))); const t = H.crewWith(S, 'trader') || (place === 'ysmund' && S.flags.rurik_harbourmaster) ? CV().traderBonus : 0;
    const t2 = t + (passive(S, 'haggle') || 0) + (T().markets[place].faction === 'merchants' ? passive(S, 'houseHaggle') || 0 : 0) + (side === 'sell' ? passive(S, 'tradeSell') || 0 : 0);
    return side === 'buy' ? (1 - 0.04 * r) * (1 - t2) : (1 + 0.03 * r) * (1 + t2); }
  // One crate, after n crates already in the same deal.
  function unitPrice(place, g, side, n) {
    const x = midPrice(place, g, side === 'buy' ? (n || 0) : -(n || 0)) * repAdj(place, side);
    if (side === 'buy') return Math.max(1, Math.ceil(x * (1 + T().spread)));
    let sell = Math.max(1, Math.floor(x * (1 - T().spread)));
    // Where a good is made, the market never pays more for a crate than it asked for the crate before it,
    // so buying and selling back in the same place can never make money.
    if (T().markets[place].makes[g] != null) sell = Math.min(sell, unitPrice(place, g, 'buy', -(n || 0) - 1) - 1);
    return Math.max(1, sell);
  }
  function dealTotal(place, g, side, qty) { let t = 0; for (let i = 0; i < qty; i++) t += unitPrice(place, g, side, i); return t; }
  function cartUsed() { const S = E.S; const c = ensureTrade(S); return Object.values(c.goods).reduce((a, b) => a + b, 0) + c.orders.reduce((a, o) => a + o.qty, 0); }
  const tradeClosed = place => !T().markets[place] || repOf(place) <= T().hostile;
  const goodAllowed = (place, g) => { const n = (T().markets[place].need || {})[g]; return !n || n(E.S); };
  function remember(place) {
    const S = E.S;
    const M = T().markets[place], p = {};
    for (const g in T().goods) p[g] = { buy: M.makes[g] != null ? unitPrice(place, g, 'buy', 0) : null, sell: unitPrice(place, g, 'sell', 0) };
    const e = evOf(place);
    S.seen[place] = { day: today(S), p, ev: e ? e.id : null };
  }
  function bestElsewhere(g, side, here) {
    const S = E.S;
    let best = null;
    for (const p in S.seen || {}) {
      if (p === here) continue; const v = (S.seen[p].p[g] || {})[side]; if (v == null) continue;
      if (!best || (side === 'sell' ? v > best.v : v < best.v)) best = { p, v, day: S.seen[p].day };
    }
    return best;
  }
  function buyGoods(place, g, qty) {
    const S = E.S;
    const m = market(place), c = ensureTrade(S);
    qty = Math.min(qty, m.stock[g] || 0, capNow() - cartUsed());
    if (qty <= 0 || !goodAllowed(place, g) || tradeClosed(place)) return 0;
    const total = dealTotal(place, g, 'buy', qty); if (total > S.gold) return 0;
    S.gold -= total;
    const had = c.goods[g] || 0;
    c.cost[g] = Math.round(((c.cost[g] || 0) * had + total) / (had + qty) * 10) / 10;
    c.goods[g] = had + qty; m.stock[g] -= qty; m.p[g] = (m.p[g] || 0) + qty;
    S.stats = S.stats || {}; S.stats.deals = (S.stats.deals || 0) + 1;
    remember(place); return total;
  }
  // Winning a friend: +1 with a faction (up to Friendly), and its rival trusts you a little less.
  let REPNOTE = [];
  function befriend(f, why) {
    const S = E.S;
    if (!f || (S.rep[f] || 0) >= 2) return;
    const w0 = H.repShown(S, f);
    S.rep[f] = (S.rep[f] || 0) + 1; REPNOTE.push([f, 1]); S.repSeen = S.repSeen || {}; S.repSeen[f] = S.time ? S.time.day : (S.day || 1);   // a friend you trade with does not slip back
    H.repNote(S, f, w0, why ? why[0] : 'trade', why ? why[1] : S.place);
    const r = passive(S, 'noRival') ? null : T().rivals[f];
    if (r && (S.rep[r] || 0) > T().rivalFloor) { const w1 = H.repShown(S, r); S.rep[r] = (S.rep[r] || 0) - 1; REPNOTE.push([r, -1]); H.repNote(S, r, w1, 'rival', f); }
  }
  const repNoteText = () => REPNOTE.map(([f, d]) => `${d > 0 ? '+' : '−'}1 ${L().ui.factions[f].replace(/^The /, '')}`).join(', ');
  // from: where the crates come from, your cart (default) or your storehouse in this town (S.stores[place]).
  function sellGoods(place, g, qty, from) {
    const S = E.S;
    const m = market(place), c = from || ensureTrade(S);
    qty = Math.min(qty, c.goods[g] || 0); if (qty <= 0 || tradeClosed(place)) return 0;
    const total = dealTotal(place, g, 'sell', qty);
    const profit = total - Math.round((c.cost[g] || 0) * qty);
    S.gold += total;
    c.goods[g] -= qty; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; }
    m.p[g] = (m.p[g] || 0) - qty; if (m.stock[g] != null) m.stock[g] += qty;
    S.stats.tradeProfit = (S.stats.tradeProfit || 0) + profit; S.stats.deals = (S.stats.deals || 0) + 1;
    // The logbook: profit per good, and per town where it was sold (a loss counts as nothing).
    if (profit > 0) { const by = (n, k) => { const o = (S.stats[n] = S.stats[n] || {}); o[k] = (o[k] || 0) + profit; }; by('profitBy', g); by('soldAt', place); }
    if (profit > 0) { S.tradeXp = (S.tradeXp || 0) + profit; const n = Math.floor(S.tradeXp / T().xpPerProfit); if (n) { S.tradeXp -= n * T().xpPerProfit; addXp(S, n); } }
    const f = T().markets[place].faction;            // steady trade makes friends, up to Friendly
    m.vol = (m.vol || 0) + total;
    while (f && m.vol >= 80) { m.vol -= 80; befriend(f); }
    if (S.crew && S.crew.length) checkGoals();
    remember(place); return total;
  }
  // Delivery jobs: someone gives you crates to carry to another market and pays when they arrive.
  function offerAt(place) {
    const S = E.S;
    ensureTrade(S); const O = T().orders; let o = S.offers[place];
    if (o && (o.until < today(S) || (o.taken && o.day < today(S)))) o = null;
    if (o && o.taken) return o;                  // one job per market per day
    if (!o) {
      const makes = Object.keys(T().markets[place].makes).filter(g => goodAllowed(place, g));
      const dests = Object.keys(T().markets).filter(p => p !== place && S.known && S.known[p] && findRoute(place, p));
      if (!makes.length || !dests.length) return null;
      const pairs = []; makes.forEach(g => dests.forEach(p => { if (T().markets[p].wants.includes(g)) pairs.push([g, p]); }));
      const [g, to] = pairs.length ? pickOne(pairs) : [pickOne(makes), pickOne(dests)];
      const days = findRoute(place, to).days, qty = 2 + Math.floor(Math.random() * 3);
      o = S.offers[place] = { id: place + today(S) + Math.floor(Math.random() * 1e4), day: today(S), from: place, to, good: g, qty, days,
        pay: days * O.perDay + qty * O.perCrate, due: today(S) + days * 2 + 2, until: today(S) + 2, who: pickOne(O.who[place]) }; save();
    }
    return o;
  }
  function takeOrder(place) {
    const S = E.S;
    const o = offerAt(place); if (!o || o.taken || o.qty > capNow() - cartUsed()) return false;
    o.taken = true; S.cart.orders.push(Object.assign({}, o, { taken: undefined })); remember(place); return true;
  }
  function deliverOrder(i) {
    const S = E.S;
    const o = S.cart.orders[i]; if (!o || o.to !== S.place) return 0;
    const late = today(S) > o.due, pay = late ? Math.floor(o.pay / 2) : o.pay, f = T().markets[o.from].faction;
    S.gold += pay; S.cart.orders.splice(i, 1);
    if (late) { if (f) { const w0 = H.repShown(S, f); S.rep[f] = (S.rep[f] || 0) + T().orders.lateRep; H.repNote(S, f, w0, 'late', o.from); } }
    else { befriend(f, ['order', o.from]); addXp(S, T().orders.xp); }
    S.stats.orders = (S.stats.orders || 0) + 1; return pay;
  }
  // For story files: losing crates on the road, a bigger cart.
  H.cargo = S_ => { const c = ensureTrade(S_); return Object.values(c.goods).reduce((a, b) => a + b, 0); };
  H.loseCargo = (S_, n) => { const c = ensureTrade(S_), lost = [];
    for (let i = 0; i < n; i++) { const gs = Object.keys(c.goods); if (!gs.length) break; const g = pickOne(gs); c.goods[g]--; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; } lost.push(gname(g)); }
    return lost.join(', ') || ui('nothing'); };
  H.tradeClosed = (S_, place) => tradeClosed(place);
  H.trade = { market, unitPrice, dealTotal, buy: buyGoods, sell: sellGoods, cartUsed, offerAt, takeOrder, deliver: deliverOrder, remember, evOf, ensure: () => ensureTrade(E.S) };

  // ---------- market screen ----------
  let mktTab = 'buy', BASKET = {}, DEAL = '';   // BASKET: crates by good, loose materials as 'm:<mat>'
  // What a loose material fetches at a market (crafting.js: matSale).
  // Loose materials on a market (craften v3): a price and a stock that follow the news about the trade good they
  // belong to (data/crafts/materials.js, follows). The harbour iced up: no cod. Whale oil in the gutters: cheap.
  function looseOf(place, x) {
    const base = (CR().supplies[place] || {})[x]; if (base == null) return null;
    const m = market(place), LS = CR().loose, g = (CR().follows || {})[x], e = evOf(place);
    const f = g && e && e.good === g ? e.factor : 1;
    m.loose = m.loose || {}; if (m.loose[x] == null) m.loose[x] = LS.start;
    const max = f >= LS.scarce ? 0 : f < 1 ? LS.start * 2 : LS.start;
    return { price: Math.max(1, Math.round(base * Math.min(f, LS.scarce))), stock: Math.min(max, f < 1 ? m.loose[x] + LS.start : m.loose[x]), scarce: f >= LS.scarce };
  }
  function takeLoose(place, x, n) { const m = market(place); m.loose = m.loose || {}; m.loose[x] = Math.max(0, (m.loose[x] == null ? CR().loose.start : m.loose[x]) - n); }
  // What a crate is worth per piece when you open it: selling the loose ones back never pays more than the crate.
  const crateOf = x => Object.keys(T().goods).find(g => T().goods[g].opens === x) || null;
  const matSalePrice = m => { const MS = CR().matSale; let v = MS.rare[m] || 0; if (!v) for (const p in CR().supplies) v = Math.max(v, CR().supplies[p][m] || 0); const each = Math.max(1, Math.floor((v || MS.other) * MS.share * (1 + (passive(E.S, 'matSale') || 0))));
    // From a crate: a tenth of what a fresh crate is worth, so opening one and selling it loose never makes money.
    const g = crateOf(m); return g ? Math.min(each, Math.max(0.1, Math.floor(T().goods[g].base * T().made / CV().crate * 10) / 10)) : each; };
  const coins = v => Number.isInteger(v) ? String(v) : v.toFixed(1);   // a price under one crown: 0.5
  function goodPic(g, size) { const src = (window.IMAGES || {})[T().goods[g].img]; return src ? `<img src="${esc(src)}" alt="" style="width:86%;height:86%;object-fit:contain">` : ico(T().goods[g].icon, size || 22, '#EDE3CC'); }
  function marketView() {
    const S = E.S;
    if (passive(S, 'contacts')) Object.keys(T().markets).filter(p => S.known[p]).forEach(remember);   // word from every town
    const place = S.place, M = T().markets[place];
    if (!M) { E.VIEW = 'story'; return render(); }
    E.SCREEN = 'market:' + mktTab; E.VIEW = 'market';
    const m = market(place), c = ensureTrade(S); remember(place);
    const side = mktTab === 'sell' ? 'sell' : 'buy', used = cartUsed();
    // Selling: from your cart, or from your storehouse in this town (js/store-view.js). The flow is the same.
    const st = H.storeOf ? H.storeOf(S, place) : null, stOpen = !!st && !H.storeLocked(S, place) && (Object.keys(st.goods).length + Object.keys(st.mats).length > 0);
    if (!stOpen || side !== 'sell') SELLFROM = 'cart';
    const fromStore = SELLFROM === 'store', src = fromStore ? st : c;
    const haveM = m => fromStore ? (st.mats[m] || 0) : H.mat(S, m);
    const goods = mktTab === 'buy' ? Object.keys(M.makes) : mktTab === 'sell' ? Object.keys(src.goods) : [];
    // One market, two holds (Karavaan v2): crates go on your cargo, loose materials in your supplies.
    const isMat = k => k.startsWith('m:');
    const basketN = Object.values(BASKET).reduce((a, b) => a + b, 0), crateN = Object.keys(BASKET).filter(k => !isMat(k)).reduce((a, k) => a + BASKET[k], 0);
    const LO = {}; if (window.CRAFT && S.flags.craft_open) for (const x in CR().supplies[place] || {}) LO[x] = looseOf(place, x);
    const SUP = {}; for (const x in LO) SUP[x] = LO[x].price;
    const looseT = k => Math.floor((side === 'sell' ? matSalePrice(k.slice(2)) : SUP[k.slice(2)]) * BASKET[k]);
    const total = Object.keys(BASKET).reduce((t, k) => t + (isMat(k) ? looseT(k) : dealTotal(place, k, side, BASKET[k])), 0);
    // The supplies as they would be after this basket: stacks used now and after.
    const stacksOf = mats => Object.values(mats).reduce((a, n) => a + Math.ceil(n / CR().bag.stack), 0);
    const after = () => { const T_ = JSON.parse(JSON.stringify({ mats: S.mats || {}, condUntil: {}, recipes: {}, world: S.world, cart: S.cart })); for (const k in BASKET) if (isMat(k)) { if (side === 'buy') giveMat(T_, k.slice(2), BASKET[k]); else T_.mats[k.slice(2)] -= BASKET[k]; } return T_; };
    const coinI = (size, col) => ico('coin', size, col || '#8A5A1A');
    const fac = M.faction, rep = repOf(place);
    const row = g => {
      const q = BASKET[g] || 0, price = unitPrice(place, g, side, q), allowed = side === 'sell' || goodAllowed(place, g);
      const free = capNow() - used - crateN;
      const canMore = side === 'buy' ? allowed && q < (m.stock[g] || 0) && free > 0 && S.gold >= total + price : q < (src.goods[g] || 0);
      let line, col = '#6A5440', arrow = '';
      if (!allowed) { line = ui('friendsOnly'); col = '#8E3524'; }
      else if (side === 'buy') { const b = bestElsewhere(g, 'sell', place);
        if (b && b.v > price) { line = ui('fetchesIn', { n: b.v, p: W().places[b.p].name }); col = '#2E6566'; arrow = 'down'; }
        else if (b) line = ui('fetchesIn', { n: b.v, p: W().places[b.p].name });
        else line = ui('noBuyerKnown'); }
      else { const cost = src.cost[g]; if (cost) { const d = price - Math.round(cost); line = ui('boughtFor', { n: Math.round(cost), d: (d >= 0 ? '+' : '−') + Math.abs(d) }); col = d >= 0 ? '#2E6566' : '#8E3524'; arrow = d >= 0 ? 'up' : 'down'; } else line = ui('noCostKnown'); }
      const ev = evOf(place), hot = ev && ev.good === g;
      const sub = side === 'buy' ? ((m.stock[g] || 0) ? ui('inStock', { n: m.stock[g] }) : ui('soldOut')) : ui(fromStore ? 'inStore' : 'inCart', { n: src.goods[g] });
      const tags = [M.wants.includes(g) && side === 'sell' ? `<span class="mtag">${ui('wantedHere')}</span>` : '', hot ? `<span class="mtag hot">${ui('inTheNews')}</span>` : ''].join('');
      return `<div class="mrow"><button class="mgood" data-sel="good:${g}" aria-label="${esc(gname(g))}" style="border-color:${M.wants.includes(g) ? '#E0A040' : '#5E9A9B'}${E.SEL === 'good:' + g ? ';outline:2px solid #231A12;outline-offset:2px' : ''}">${goodPic(g)}</button>
        <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(gname(g))}</span>${tags}</span>
          <span style="display:flex;align-items:center;gap:4px;font-size:12.5px;color:${col}">${arrow ? ico(arrow, 14, col, 2) : ''}${esc(line)}</span><span style="font-size:12px;color:#6A5440">${esc(sub)}</span></span>
        <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${price}</span>
          <span class="mstep"><button data-mq="${g}" data-d="-1" aria-label="${ui('less')} ${esc(gname(g))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="${g}" data-d="1" aria-label="${ui('more')} ${esc(gname(g))}" ${canMore ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`;
    };
    let tip = '';
    if (E.SEL && E.SEL.startsWith('good:')) { const g = E.SEL.slice(5);
      const makers = Object.keys(T().markets).filter(p => T().markets[p].makes[g] != null).map(p => W().places[p].name);
      const wanters = Object.keys(T().markets).filter(p => T().markets[p].wants.includes(g)).map(p => W().places[p].name);
      tip = tipCard(`${tipLab(ui('goodsW'))}${tipName(esc(gname(g)))}${tipText(esc(gdesc(g)))}${tipText(`${ui('madeIn')}: ${esc(makers.join(', ') || '—')}<br>${ui('wantedIn')}: ${esc(wanters.join(', ') || '—')}`)}`, gname(g)); }
    let body;
    const supRow = m => { const q = BASKET['m:' + m] || 0, room = giveMat(after(), m, 1);
      const left = LO[m].stock - q, canMore = room && left > 0 && S.gold >= total + SUP[m];
      return `<div class="mrow"><button type="button" class="mgood" data-info="mat:${m}" aria-label="${esc(mname(m))}" style="border-color:#A9894E">${matPic(m, 22)}</button>
        <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(mname(m))}</span><span style="font-size:12.5px;color:${LO[m].scarce ? '#8E3524' : '#6A5440'}">${esc(LO[m].scarce ? ui('looseNone') : ui('inSupplies', { n: H.mat(S, m) }) + ' · ' + ui('forSaleN', { n: Math.max(0, left) }))}</span></span>
        <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${SUP[m]}</span>
          <span class="mstep"><button data-mq="m:${m}" data-d="-1" aria-label="${ui('less')} ${esc(mname(m))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="m:${m}" data-d="1" aria-label="${ui('more')} ${esc(mname(m))}" ${canMore ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`; };
    // Selling loose materials: everything in your bag, at half what it is worth (matSalePrice).
    const sellRow = m => { const q = BASKET['m:' + m] || 0, have = haveM(m);
      return `<div class="mrow"><button type="button" class="mgood" data-info="mat:${m}" aria-label="${esc(mname(m))}" style="border-color:#A9894E">${matPic(m, 22)}</button>
        <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(mname(m))}</span><span style="font-size:12.5px;color:#6A5440">${esc(ui('inSupplies', { n: have }))}</span></span>
        <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${coins(matSalePrice(m))}</span>
          <span class="mstep"><button data-mq="m:${m}" data-d="-1" aria-label="${ui('less')} ${esc(mname(m))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="m:${m}" data-d="1" aria-label="${ui('more')} ${esc(mname(m))}" ${q < have ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`; };
    if (mktTab === 'orders') {
      const o = offerAt(place), mine = c.orders;
      const offerCard = o && !o.taken ? parchment(`<div style="position:relative;display:flex;flex-direction:column;gap:6px">${tipLab(ui('jobOffer'))}
          <span style="font-family:var(--fell);font-size:19px;line-height:1.15;color:#231A12">${esc(ui('carryX', { n: o.qty, g: gname(o.good), p: W().places[o.to].name }))}</span>
          <span style="font-size:14px;line-height:1.4;color:#5A4632">${esc(ui('jobFrom', { w: o.who, n: o.pay, d: o.due, t: o.days === 1 ? ui('oneDayW') : ui('daysN', { n: o.days }) }))}</span>
          <div style="margin-top:4px"><button class="btn-dark" id="takejob" ${o.qty > capNow() - used ? 'disabled style="opacity:0.5"' : ''}>${o.qty > capNow() - used ? ui('jobNoRoom') : ui('takeJob')}</button></div></div>`, 'padding:12px 14px')
        : `<p class="mempty">${ui('noJobs')}</p>`;
      const mineHtml = mine.length ? mine.map((x, i) => { const here = x.to === place, late = today(S) > x.due;
        return `<div class="mjob"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px"><span style="font-family:var(--fell);font-size:16px;color:#F3EBDA">${esc(ui('carryX', { n: x.qty, g: gname(x.good), p: W().places[x.to].name }))}</span><span style="font-size:13px;color:${late ? '#F0A592' : '#9FB0BC'}">${esc(late ? ui('jobLate', { n: Math.floor(x.pay / 2) }) : ui('jobDue', { d: x.due, n: x.pay }))}</span></span>${here ? `<button class="btn-gold" style="min-height:40px;width:auto;padding:0 14px" data-deliver="${i}">${ico('check', 16, '#1B1208')}${ui('deliver')}</button>` : ''}</div>`; }).join('') : `<p class="mempty" style="color:#7D8C97">${ui('noOrders')}</p>`;
      body = `${offerCard}${section(ui('yourOrders'), mineHtml)}`;
    } else {
      const empty = mktTab === 'sell' && !goods.length ? `<p class="mempty" style="color:#5A4632">${esc(fromStore ? ui('storeNoCrates') : ui('cartEmpty', { g: M.wants.map(gname).join(', ') }))}</p>` : '';
      const fromPick = side === 'sell' && stOpen ? `<div role="group" aria-label="${esc(ui('sellFromW'))}" class="sellfrom">${[['cart', 'fromCart', Object.values(c.goods).reduce((a, b) => a + b, 0)], ['store', 'fromStore', Object.values(st.goods).reduce((a, b) => a + b, 0)]].map(([k, t, n]) =>
        `<button type="button" data-sfrom="${k}" aria-pressed="${SELLFROM === k}" class="${SELLFROM === k ? 'on' : ''}"><span class="lab">${esc(ui(t))}</span><small>${esc(ui('nCrates', { n }))}</small></button>`).join('')}</div>` : '';
      // Many crates of one good: every crate moves the price (trade.js: step). Say so, once it starts to bite.
      const many = Object.keys(BASKET).some(g => BASKET[g] >= 4);
      const mix = many ? `<p class="mempty" style="color:#5A4632;font-style:italic">${esc(ui(side === 'buy' ? 'mixBuy' : 'mixSell', { n: Math.round(T().step * 100) }))}</p>` : '';
      const loose = side === 'buy' ? Object.keys(SUP) : (S.flags.craft_open ? Object.keys(CR().mats).filter(m => haveM(m) > 0) : []);
      const head = (t, sub) => `<div style="display:flex;align-items:baseline;gap:8px;padding-top:12px"><span class="lab" style="font-size:11px;color:#8A5A1A">${t}</span><span style="font-size:12px;color:#6A5440">${sub}</span></div>`;
      const pieces = basketN - crateN, totalLab = [crateN ? ui(crateN === 1 ? 'totalOne' : 'totalN', { n: crateN }).replace(/^[^·]*· /, '') : '', pieces ? ui('looseN', { n: pieces }) : ''].filter(Boolean).join(' + ') || ui('totalN', { n: 0 }).replace(/^[^·]*· /, '');
      const any = goods.length || loose.length;
      body = `${fromPick}<div style="position:relative">${parchment(`<div style="position:relative;display:flex;flex-direction:column">${loose.length ? head(ui('byCrate'), ui(side === 'buy' ? 'goesCargo' : 'fromCargo')) : ''}${goods.map(row).join('')}${empty}${mix}
          ${loose.length ? `${head(ui('looseW'), ui(side === 'buy' ? 'goesSupplies' : 'fromSupplies'))}${side === 'sell' ? `<span style="padding-top:4px;font-size:12.5px;line-height:1.35;color:#6A5440;font-style:italic">${ui('looseSellHelp')}</span>` : ''}${loose.map(side === 'buy' ? supRow : sellRow).join('')}` : ''}
          ${any ? `<div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('totalW') + ' · ' + totalLab)}</span><span style="display:flex;align-items:center;gap:4px;font-family:var(--fell);font-size:22px;color:#231A12">${coinI(18)}${total}</span></div>` : ''}</div>`, 'padding:4px 14px 12px')}${tip}</div>
        ${any ? `<button class="btn-gold" id="mktok" ${basketN && (side === 'sell' || total <= S.gold) ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${basketN ? ui(side === 'buy' ? 'buyFor' : 'sellFor', { n: total }) : ui(side === 'buy' ? 'pickToBuy' : 'pickToSell')}</button>` : ''}`;
    }
    const ev = evOf(place);
    const standing = modsOf(place).filter(x => x.text).map(x => `<div class="mnews">${ico('flag', 18, '#A9D6D2')}<span style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:10px;color:#A9D6D2">${ui('marketStanding')}</span><span style="font-size:14px;line-height:1.35;color:#E7ECEF">${esc(x.text)}</span></span></div>`).join('');
    const news = standing + (ev ? `<div class="mnews">${ico('flag', 18, '#F2C46E')}<span style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:10px;color:#F2C46E">${ui('marketNews')}</span><span style="font-size:14px;line-height:1.35;color:#E7ECEF">${esc(ev.text)}</span></span></div>` : '');
    const pend = side === 'buy' && mktTab === 'buy' ? crateN : 0;
    const stNow = stacksOf(S.mats || {}), stAfter = mktTab === 'orders' ? stNow : stacksOf(after().mats), stCap = H.supplyCap(S), stPend = Math.max(0, stAfter - stNow);
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${coach('market')}
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(W().places[place].name)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${esc(M.name)}</h1></div>
          ${fac ? darkChip(`${ui('repShort', { f: L().ui.factions[fac].replace(/^The /, ''), r: repLabel(rep) })}`, '#B9C6CF', 'rgba(14,19,26,0.6)', '#3A4856', 'talk', 11) : ''}</div>
        ${fac && T().rivals[fac] && metFactions().includes(T().rivals[fac]) ? `<span style="margin-top:-4px;font-size:13px;line-height:1.35;color:#9FB0BC;font-style:italic">${esc(ui('rivalNote', { f: L().ui.factions[T().rivals[fac]] }))}</span>` : ''}
        ${DEAL ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(DEAL)}</span></div>` : ''}${news}
        ${tabs([['buy', ui('buy')], ['sell', ui('sell'), Object.keys(c.goods).length || null], ['orders', ui('orders'), c.orders.length || null]], mktTab, 'mtab')}
        <div style="display:flex;align-items:center;gap:8px">${ico('cart', 16, '#A9D6D2')}<span class="lab" style="font-size:11px;color:#A9D6D2">${ui('cargoN', { a: used, p: pend ? ' + ' + pend : '', b: capNow(), k: ui('cart_' + c.kind) + (c.cond === 'damaged' ? ' (' + ui('damaged').toLowerCase() + ')' : '') })}</span><span style="flex-grow:1;height:8px;border-radius:4px;background:#26313B;overflow:hidden;display:flex"><span style="width:${used / capNow() * 100}%;background:#5E9A9B"></span><span style="width:${pend / capNow() * 100}%;background:repeating-linear-gradient(45deg,#E0A040 0 3px,#B8752A 3px 6px)"></span></span></div>
        ${S.flags.craft_open ? `<div style="display:flex;align-items:center;gap:8px">${ico('pack', 16, '#E0C48A')}<span class="lab" style="font-size:11px;color:#E0C48A">${ui('suppliesBar', { a: Math.min(stNow, stAfter), p: stPend ? ' + ' + stPend : '', b: stCap })}</span><span style="flex-grow:1;height:8px;border-radius:4px;background:#26313B;overflow:hidden;display:flex"><span style="width:${Math.min(stNow, stAfter) / stCap * 100}%;background:#A9894E"></span><span style="width:${stPend / stCap * 100}%;background:repeating-linear-gradient(45deg,#E0A040 0 3px,#B8752A 3px 6px)"></span></span></div>` : ''}
        ${body}
        <button class="btn-dark" id="mktleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('leaveMarket')}</button></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    document.querySelectorAll('[data-mtab]').forEach(b => b.onclick = () => { mktTab = b.dataset.mtab; BASKET = {}; E.SEL = null; DEAL = ''; marketView(); });
    document.querySelectorAll('[data-sfrom]').forEach(b => b.onclick = () => { SELLFROM = b.dataset.sfrom; BASKET = {}; DEAL = ''; marketView(); });
    document.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => { const g = b.dataset.mq; BASKET[g] = Math.max(0, (BASKET[g] || 0) + Number(b.dataset.d)); if (!BASKET[g]) delete BASKET[g]; DEAL = ''; marketView(); });
    const ok = $('#mktok'); if (ok) ok.onclick = () => {
      let n = 0, sum = 0; const names = []; REPNOTE = [];
      for (const k in BASKET) { if (!isMat(k)) continue; const m = k.slice(2);
        if (side === 'sell') { const q = Math.min(BASKET[k], haveM(m)); if (q) { if (fromStore) { st.mats[m] -= q; if (!st.mats[m]) delete st.mats[m]; } else takeMat(S, m, q); const t = Math.floor(matSalePrice(m) * q); S.gold += t; n += q; sum += t; names.push(`${q} ${mname(m)}`); } }
        else { const got = giveMat(S, m, Math.min(BASKET[k], LO[m] ? LO[m].stock : 0)); if (got) { takeLoose(place, m, got); S.gold -= SUP[m] * got; n += got; sum += SUP[m] * got; names.push(`${got} ${mname(m)}`); } }
        delete BASKET[k]; }
      for (const g in BASKET) { const q = BASKET[g], t = side === 'buy' ? buyGoods(place, g, q) : sellGoods(place, g, q, fromStore ? st : null); if (t) { n += q; sum += t; names.push(`${q} ${gname(g)}`); } }
      BASKET = {}; DEAL = n ? ui(side === 'buy' ? 'boughtDeal' : 'soldDeal', { g: names.join(', '), n: sum }) + (REPNOTE.length ? ' ' + repNoteText() + '.' : '') : '';
      save(); levelGate(marketView);
    };
    const tj = $('#takejob'); if (tj) tj.onclick = () => { if (takeOrder(place)) DEAL = ui('jobTaken'); save(); marketView(); };
    document.querySelectorAll('[data-deliver]').forEach(b => b.onclick = () => { REPNOTE = []; const pay = deliverOrder(Number(b.dataset.deliver)); if (pay) DEAL = ui('delivered', { n: pay }) + (REPNOTE.length ? ' ' + repNoteText() + '.' : ''); save(); levelGate(marketView); });
    $('#mktleave').onclick = () => { BASKET = {}; DEAL = ''; E.SEL = null; E.VIEW = 'story'; render(); };
    bindSel(marketView); bindChrome();
  }
  let SELLFROM = 'cart';
  // toSell: straight to the Sell tab (from the storehouse: E.SELLFROM = 'store').
  function openMarket(toSell) { mktTab = toSell === true ? 'sell' : 'buy'; SELLFROM = toSell === true && E.SELLFROM === 'store' ? 'store' : 'cart'; E.SELLFROM = null; BASKET = {}; DEAL = ''; E.SEL = null; marketView(); save(); }

  return { T, openMarket, marketView, today, shopPanel, bindShop, matSalePrice, gname, gdesc, packCap, tradeClosed,
    ensureTrade, pickOne, shopCost, goodPic, cartUsed };
};

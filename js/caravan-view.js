// The caravan, the screens: the Caravan tab, the card of a crate or a stack, and Hallvard's yard with carts and workshops.
// The rules stand in js/caravan-rules.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).caravanView = function (E) {
  const {
    CV, passTime, H, ui, save, heroView, ensureCaravan, toughOf, esc, darkChip, capNow, goalProgress, moodKey,
    roleName, siteName, W, picImg, supplyCap, matPic, canOpen, goodOf, canPack, tipCard, tipLab, tipName, tipText,
    sname, slot, wages, section, fitting, passive, parchment, $, screen, hud, nav, render, bindChrome, showCheck,
    leaveCrew
  } = E;
  // These come from a part that starts later.
  const takeMat = (...a) => E.takeMat(...a);
  const mname = (...a) => E.mname(...a);
  const recipeName = (...a) => E.recipeName(...a);
  const T = (...a) => E.T(...a);
  const gname = (...a) => E.gname(...a);
  const CR = (...a) => E.CR(...a);
  const gdesc = (...a) => E.gdesc(...a);
  const knows = (...a) => E.knows(...a);
  const mdesc = (...a) => E.mdesc(...a);
  const whereToGet = (...a) => E.whereToGet(...a);
  const cartUsed = (...a) => E.cartUsed(...a);
  const bagSlots = (...a) => E.bagSlots(...a);
  const bindSheet = (...a) => E.bindSheet(...a);
  const openCraft = (...a) => E.openCraft(...a);

  // ---------- hero: the caravan tab ----------
  function caravanTab() {
    ensureCaravan(E.S);
    const c = E.S.cart, K = CV().carts[c.kind] || CV().carts.handcart, dmg = c.cond === 'damaged';
    const stat = (v, l) => `<div class="cvstat"><span style="font-family:var(--fell);font-size:22px;line-height:1;color:#F3EBDA">${v}</span><span class="lab" style="font-size:10px;color:#9FB0BC">${l}</span></div>`;
    const W_ = CV().wear, tough = toughOf(c), part = c.hp / tough, state = dmg ? 'damaged' : part < W_.risk ? 'rickety' : part < W_.worn ? 'worn' : 'sound', stCol = { damaged: '#F0A592', rickety: '#F0A592', worn: '#F2C46E', sound: '#A9D6D2' }[state], stLine = { damaged: '#B04A34', rickety: '#B04A34', worn: '#C99A4A', sound: '#3F7778' }[state];
    const greaseNeeds = W_.grease.needs, canGrease = Object.keys(greaseNeeds).every(m => H.mat(E.S, m) >= greaseNeeds[m]), listNeeds = n => Object.keys(n).map(m => `${n[m]} ${mname(m)}`).join(', ');
    const repairNeeds = CV().repair.self, canMats = Object.keys(repairNeeds).every(m => H.mat(E.S, m) >= repairNeeds[m]);
    const cartCard = `<div class="cvcard"><div style="display:flex;align-items:center;gap:12px"><span class="cvicon">${ico('cart', 28, '#EDE3CC')}</span>
      <div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:20px;color:#F3EBDA">${ui('cart_' + c.kind)}</span>
        <span style="font-size:13.5px;line-height:1.35;color:#B9C6CF">${esc(ui('cartDesc_' + c.kind))}${c.harness ? ' ' + esc(ui('withHarness')) : ''}${Object.keys(c.works || {}).map(r => ' ' + esc(recipeName(r)) + '.').join('')}</span></div>
      <span style="flex-shrink:0;white-space:nowrap">${darkChip(ui(dmg ? 'damaged' : 'cart_' + state), stCol, 'rgba(14,19,26,0.6)', stLine, state === 'sound' ? 'check' : 'bolt', 11)}</span></div>
    <div style="display:flex;align-items:center;gap:8px" role="img" aria-label="${esc(ui('cartCond', { a: c.hp, b: tough }))}">${ico('hammer', 13, stCol)}<span class="bar" style="height:7px"><span style="width:${part * 100}%;background:${stLine}"></span></span><span class="lab" style="font-size:12px;letter-spacing:0;color:${stCol}">${c.hp}/${tough}</span></div>
    ${dmg || state !== 'sound' ? `<div class="chint">${ico('bolt', 16, stCol)}<span>${esc(dmg ? ui('damagedHelp', { n: capNow(), m: c.cap }) : ui(state === 'rickety' ? 'ricketyHelp' : 'wornHelp'))}</span></div>` : ''}
    ${c.hp < tough ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${dmg ? '' : `<button class="btn-dark" id="cvgrease" ${canGrease ? '' : 'disabled style="opacity:0.5"'}>${ico('drop', 16, '#F2C46E')} ${esc(ui('greaseCart', { m: listNeeds(greaseNeeds), n: W_.grease.gives }))}</button>`}<button class="btn-dark" id="cvrepair" ${canMats ? '' : 'disabled style="opacity:0.5"'}>${ico('hammer', 16, '#F2C46E')} ${esc(ui('repairSelf', { m: listNeeds(repairNeeds) }))}</button></div>` : ''}</div>`;
    const cards = E.S.crew.map(m => { const key = 'crew:' + m.id, sel = E.SEL === key, [a, b] = goalProgress(m), mk = moodKey(m.mood);
      const mc = { content: '#A9D6D2', restless: '#F2C46E', unhappy: '#F0A592' }[mk];
      return `<button class="cvcrew" data-sel="${key}" aria-expanded="${sel}" style="${sel ? 'outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${crewFace(m)}
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left"><span style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-family:var(--fell);font-size:18px;color:#F3EBDA">${esc(m.name)}</span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('lv')} ${m.lv} · ${esc(roleName(m.role))}</span></span>
        <span style="font-size:13.5px;line-height:1.35;font-style:italic;color:#C9D6DE">${esc(m.motto)}</span>
        <span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#9FB0BC">${ico('star', 12, '#C99A4A')}<span style="flex-grow:1">${esc(m.goalTxt)}</span>${b > 1 ? `<b style="color:#F2C46E">${Math.min(a, b)} / ${b}</b>` : ''}</span>${m.away ? `<span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#A9D6D2">${ico('compass', 12, '#A9D6D2')}<span>${esc(ui('awayAt', { s: siteName(m.away.site), d: m.away.back, p: W().places[m.away.from].name }))}</span></span>` : ''}</span>
      <span style="flex-shrink:0">${darkChip(ui('mood_' + mk), mc, 'rgba(14,19,26,0.6)', mc + '88', null, 10)}</span></button>`; }).join('');
    // Cargo: one crate to a cell, six to a row, empty places dashed. Supplies: the loose materials, ten to a stack.
    const crates = []; Object.keys(c.goods).sort((a, b) => T().goods[b].base - T().goods[a].base).forEach(g => { for (let i = 0; i < c.goods[g]; i++) crates.push(g); });
    const hold = Array.from({ length: Math.max(capNow(), crates.length) }, (_, i) => { const g = crates[i];
      if (!g) return `<span class="pcell empty kcrate" aria-hidden="true"></span>`;
      const src = (window.IMAGES || {})[T().goods[g].img];
      return `<button class="pcell kcrate" data-sel="cargo:${g}" aria-label="${esc(ui('crateOf', { g: gname(g) }))}">${src ? picImg(src, 78) : ico(T().goods[g].icon, 24, '#EDE3CC')}<span class="kcratelab">${ui('crateW')}</span></button>`; }).join('');
    const orders = (c.orders || []).length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#9FB0BC">${ico('scroll', 12, '#C99A4A')} ${esc(ui('cargoOrders', { n: c.orders.length }))}</p>` : '';
    const cargo = `<div class="pgrid six">${hold}</div>${crates.length ? orders : `<p class="empty-note">${ui('cargoEmpty')}</p>`}`;
    const cells = []; Object.keys(E.S.mats || {}).forEach(m => { let left = E.S.mats[m]; while (left > 0) { const n = Math.min(left, CR().bag.stack); cells.push([m, n]); left -= n; } });
    const stock = Array.from({ length: Math.max(supplyCap(), cells.length) }, (_, i) => { const x = cells[i];
      if (!x) return `<span class="pcell empty" aria-hidden="true"></span>`;
      const [m, n] = x, col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
      return `<button class="pcell" data-sel="mat:${m}" aria-label="${esc(mname(m))} ×${n}" style="border:1.5px solid ${col};box-shadow:inset 0 0 12px ${col}40">${matPic(m, 24, 80)}${n > 1 ? `<span class="pqty">${n}</span>` : ''}</button>`; }).join('');
    const supplies = `<div class="pgrid six">${stock}</div>${cells.length ? '' : `<p class="empty-note">${ui('bagEmptyLong')}</p>`}`;
    // The card of a crate or a stack: what it is, and opening a crate into supplies or packing ten into a crate.
    let sheet = '';
    if (E.SEL && E.SEL.startsWith('cargo:') && c.goods[E.SEL.slice(6)]) { const g = E.SEL.slice(6), G = T().goods[g], m = G.opens, src = (window.IMAGES || {})[G.img];
      const makers = Object.keys(T().markets).filter(p => T().markets[p].makes[g] != null).map(p => W().places[p].name);
      const wanters = Object.keys(T().markets).filter(p => T().markets[p].wants.includes(g)).map(p => W().places[p].name);
      const seen = Object.keys(E.S.seen || {}).map(p => [p, ((E.S.seen[p].p || {})[g] || {}).sell]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0];
      const can = m && canOpen(E.S, g);
      sheet = kvSheet(src ? picImg(src, 86) : ico(G.icon, 30, '#EDE3CC'), true, `${ui('cargoW')} · ×${c.goods[g]}`, ui('crateOf', { g: gname(g) }),
        gdesc(g) + ' ' + (m ? ui('opensInto', { n: CV().crate, m: mname(m).toLowerCase() }) : ui('opensNot')),
        [c.cost[g] ? ui('paidAbout', { n: Math.round(c.cost[g]) }) : '', seen ? ui('bestSeen', { n: seen[1], p: W().places[seen[0]].name, d: E.S.seen[seen[0]].day }) : '', `${ui('madeIn')}: ${makers.join(', ') || '—'}`, `${ui('wantedIn')}: ${wanters.join(', ') || '—'}`].filter(Boolean),
        m ? (can ? `<button class="btn-gold" id="kvopen">${ico('pack', 18, '#1B1208')}${esc(ui('openCrate', { n: CV().crate, m: mname(m).toLowerCase() }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('noRoomSupplies'))}</button>`) : '');
    } else if (E.SEL && E.SEL.startsWith('mat:') && H.mat(E.S, E.SEL.slice(4))) { const m = E.SEL.slice(4), n = H.mat(E.S, m), g = goodOf(m), food = CV().rations.food.includes(m);
      const used = Object.keys(CR().recipes).filter(r => CR().recipes[r].needs[m] && knows(E.S, r)).map(recipeName);
      const can = g && canPack(E.S, m);
      sheet = kvSheet(matPic(m, 30, 80), false, `${ui('suppliesW')} · ${food ? ui('crewFood') : ui('materialW')}`, `${mname(m)} ×${n}`, mdesc(m) + (food ? ' ' + ui('crewEats') : ''),
        [`${ui('foundW')}: ${whereToGet(m) || '—'}`, used.length ? `${ui('usedIn')}: ${used.join(', ')}` : ui('usedInNone')],
        g ? (can ? `<button class="btn-gold" id="kvpack">${ico('pack', 18, '#1B1208')}${esc(ui('packCrate', { n: CV().crate }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${esc(n < CV().crate ? ui('packNeeds', { n: CV().crate, h: n }) : ui('noRoomCrate'))}</button>`) : '');
    }
    let tip = '';
    if (E.SEL && E.SEL.startsWith('crew:')) { const m = E.S.crew.find(x => x.id === E.SEL.slice(5));
      if (m) tip = tipCard(`${tipLab(`${roleName(m.role)} · ${ui('lv')} ${m.lv}`)}${tipName(esc(m.name))}${tipText(esc(ui('roleHelp_' + m.role)))}${tipText(`${ui('wageW')}: ${m.wage} ${ui('perDay')} · ${ui('moodW')}: ${m.mood} / ${CV().mood.max}`)}${m.skills ? tipText(Object.keys(m.skills).map(k => `${sname(k)} ${m.skills[k]}`).join(' · ')) : ''}${m.away ? '' : `<div style="margin-top:4px"><button class="btn-dark" id="cvdismiss" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${DISMISS === m.id ? ui('partSure') : ui('partWays')}</button></div>`}`, m.name); }
    const msg = E.PACKMSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(E.PACKMSG)}</span></div>` : ''; E.PACKMSG = '';
    return `${msg}${slot(K.img, 'height:170px;border-radius:12px;background:#22303C;font-size:12px', ui('cartPh_' + c.kind))}
    <div style="display:flex;gap:8px">${stat(`${cartUsed()}/${capNow()}`, ui('cargoW'))}${stat(`${E.S.crew.length}/${K.seats}`, ui('crewW'))}${stat(wages(), ui('wagesDay'))}</div>
    ${section(ui('yourCart'), cartCard)}
    ${section(`${ui('cargoW')} · ${cartUsed()}/${capNow()}`, cargo, `<span style="font-size:12px;color:#9FB0BC">${ui('forMarket')}</span>`)}
    ${section(`${ui('suppliesW')} · ${bagSlots(E.S)}/${supplyCap()}`, supplies, `<span style="font-size:12px;color:#9FB0BC">${ui('forCrafting')}</span>`)}
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${E.S.flags.craft_open ? `<button class="btn-gold" id="kvcraft" style="min-height:48px">${ico('flame', 16, '#1B1208')}${ui('cookCraft')}</button>` : ''}<button class="btn-dark" id="openbook" style="min-height:48px;display:flex;align-items:center;justify-content:center;gap:6px">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button></div>
    <p style="margin:0;font-size:12.5px;line-height:1.4;color:#7D8C97;text-align:center">${esc(fitting() ? ui('fitNote', { f: ui('fit_' + fitting()), c: ui('craft_' + CR().stations[CV().fittings[fitting()].station].craft) }) : ui(CV().fitFrom.includes(c.kind) ? 'fitNoneYet' : 'fitNeedsCart'))}</p>
    ${section(ui('crewW'), `<div style="position:relative;display:flex;flex-direction:column;gap:8px">${cards || `<p class="empty-note">${ui('noCrew')}</p>`}${tip}</div>`)}
    ${E.S.crew.length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#7D8C97;font-style:italic">${ui('crewNote')}</p>` : ''}${(E.KVSHEET = sheet, '')}`;
  }
  // A crew member's face: their portrait when it exists (portrait_<id>), otherwise their initial.
  function crewFace(m) { const src = (window.IMAGES || {})['portrait_' + m.id] || (m.face && (window.IMAGES || {})[m.face]);
    return `<span style="flex-shrink:0;width:48px;height:48px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#2C3A47;box-shadow:0 0 0 2px #0E131A,0 0 0 3px #C99A4A;font-family:var(--fell);font-size:22px;color:#C9D6DE">${src ? `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(m.name.charAt(0))}</span>`; }
  let DISMISS = null;
  // ---------- the wainwright: carts and workshops (Karavaan v2) ----------
  // Hallvard in Ysmund (story: go '@wright'). Pick a cart and, from a mule cart on, a workshop for its back; see what
  // your caravan would be, and buy. What is on your cart moves over; a workshop that does not fit comes off.
  let ST_CART = null, ST_FIT = undefined, ST_MSG = '';
  function openStables() { ST_CART = null; ST_FIT = undefined; ST_MSG = ''; save(); stablesView(); }
  function stablesView() {
    ensureCaravan(E.S); E.SCREEN = 'stables'; E.VIEW = 'stables';
    const c = E.S.cart, mine = c.kind, order = Object.keys(CV().carts);
    if (!ST_CART) ST_CART = order.indexOf(mine) < order.length - 1 ? order[order.indexOf(mine) + 1] : mine;
    if (ST_FIT === undefined) ST_FIT = c.fit || null;
    const fitOk = CV().fitFrom.includes(ST_CART); if (!fitOk) ST_FIT = null;
    const pic = (img, alt) => { const src = (window.IMAGES || {})[img]; return src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : `<span class="stnopic">${ico('cart', 28, '#7D8C97')}</span>`; };
    const carts = order.map(k => { const K = CV().carts[k], on = ST_CART === k, yours = k === mine, lower = order.indexOf(k) < order.indexOf(mine);
      return `<button class="strow ${on ? 'on' : ''}" data-cart="${k}" aria-pressed="${on}" ${lower ? 'disabled' : ''}>${pic(K.img, ui('cart_' + k))}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="display:flex;align-items:baseline;justify-content:space-between;gap:6px"><span style="font-family:var(--fell);font-size:18px;line-height:1.1;color:#F3EBDA">${ui('cart_' + k)}</span><span class="lab" style="font-size:11px;color:${yours ? '#A9D6D2' : '#F2C46E'};white-space:nowrap">${yours ? ui('yoursW') : ui('crownsN', { n: K.price })}</span></span><span style="font-size:12.5px;line-height:1.3;color:#B9C6CF">${esc(ui('cartLine_' + k))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:#E0C48A">${esc(ui('cartStats', { a: K.cap, b: K.stacks, s: K.seats }))}</span></span></button>`; }).join('');
    const fits = [null].concat(Object.keys(CV().fittings)).map(f => { const F = f ? CV().fittings[f] : null, on = ST_FIT === f, locked = !!f && !fitOk;
      return `<button class="stfit ${on ? 'on' : ''}" data-fit="${f || 'none'}" aria-pressed="${on}" ${locked ? 'disabled' : ''}><span class="stfitpic">${f ? pic(F.img, ui('fit_' + f)) : ico('cart', 26, '#7D8C97')}</span><span style="font-family:var(--fell);font-size:16px;line-height:1.1;color:#F3EBDA">${f ? ui('fit_' + f) : ui('fitNone')}</span><span style="font-size:12px;line-height:1.3;color:#B9C6CF">${esc(locked ? ui('fitNeedsMule') : f ? ui('fitDesc_' + f) : ui('fitNoneDesc'))}</span><span class="lab" style="font-size:11px;color:#E0C48A">${esc(f ? ui('fitStats', { n: F.price, t: F.takes }) : ui('freeW'))}</span></button>`; }).join('');
    const K = CV().carts[ST_CART], F = ST_FIT ? CV().fittings[ST_FIT] : null;
    const cost = (ST_CART !== mine ? K.price : 0) + (ST_FIT && ST_FIT !== c.fit ? F.price : 0), change = ST_CART !== mine || (ST_FIT || null) !== (c.fit || null);
    const crates = (ST_CART === mine ? capNow() + (c.fit ? CV().fittings[c.fit].takes : 0) : K.cap + (c.harness ? CR().harnessBonus : 0) + (passive(E.S, 'cartRoom') || 0)) - (F ? F.takes : 0), fitsLoad = cartUsed() <= crates;
    const crafts = [ui('craft_cooking')].concat(F ? [ui('craft_' + CR().stations[F.station].craft)] : []).join(', ');
    const summary = parchment(`<span class="lab" style="font-size:11px;color:#8A5A1A">${ui('caravanWouldBe')}</span><span style="font-family:var(--fell);font-size:20px;line-height:1.15;color:#231A12">${esc(ui('cart_' + ST_CART) + (F ? ' · ' + ui('fit_' + ST_FIT) : ''))}</span>
      <div class="cfacts"><span><b>${ui('cargoW')}</b>${ui('nCrates', { n: crates })}</span><span><b>${ui('suppliesW')}</b>${ui('nStacks', { n: K.stacks })}</span><span><b>${ui('onTheRoadW')}</b>${esc(crafts)}</span></div>
      <span style="font-size:13px;line-height:1.35;color:#5A4632">${esc((F ? ui('fitTakesNote', { f: ui('fit_' + ST_FIT).toLowerCase(), t: F.takes }) + ' ' : '') + ui('goodsMoveOver'))}</span>`, 'padding:12px 14px');
    const can = change && cost <= E.S.gold && fitsLoad;
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">
      <div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('wrightPlace'))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('cartsTitle')}</h1></div>
      ${ST_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(ST_MSG)}</span></div>` : ''}
      <span class="lab" style="font-size:11px;color:#C9A56A">${ui('stepCart')}</span>${carts}
      <span class="lab" style="font-size:11px;color:#C9A56A">${ui('stepFit')}</span><div class="stfits">${fits}</div>
      ${summary}
      <button class="btn-gold" id="stbuy" ${can ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${esc(!change ? ui('thisYouHave') : !fitsLoad ? ui('loadTooBig') : cost > E.S.gold ? ui('notEnoughGold', { n: cost }) : cost ? ui('buyForN', { n: cost }) : ui('fitFree'))}</button>
      <button class="btn-dark" id="stleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('backToWright')}</button></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    document.querySelectorAll('[data-cart]').forEach(b => b.onclick = () => { ST_CART = b.dataset.cart; ST_MSG = ''; stablesView(); });
    document.querySelectorAll('[data-fit]').forEach(b => b.onclick = () => { ST_FIT = b.dataset.fit === 'none' ? null : b.dataset.fit; ST_MSG = ''; stablesView(); });
    const by = $('#stbuy'); if (by) by.onclick = () => { if (!can) return; E.S.gold -= cost; if (ST_CART !== mine) H.buyCart(E.S, ST_CART); H.fitCart(E.S, ST_FIT);
      ST_MSG = ui('boughtCaravan', { c: ui('cart_' + ST_CART) + (ST_FIT ? ' · ' + ui('fit_' + ST_FIT) : '') }); ST_CART = null; ST_FIT = undefined; save(); stablesView(); };
    $('#stleave').onclick = () => { ST_MSG = ''; E.VIEW = 'story'; save(); render(); };
    bindChrome();
  }
  // The card that slides up from the Caravan tab, built like the recipe card of Cook & Craft.
  function kvSheet(pic, crate, label, name, text, lines, btn) {
    return `<div class="csheet" role="dialog" aria-label="${esc(name)}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig ${crate ? 'kcrate' : ''}">${pic}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(label)}</span><span style="font-family:var(--fell);font-size:23px;line-height:1.1;color:#231A12">${esc(name)}</span></span></div>
      <span style="font-size:15px;line-height:1.4;color:#3D2F22">${esc(text)}</span>
      ${lines.map(l => `<span style="font-size:13.5px;line-height:1.35;color:#5A4632">${esc(l)}</span>`).join('')}${btn}</div></div>`;
  }
  function bindCaravan() {
    bindSheet(() => { E.SEL = null; heroView(); });
    const op = $('#kvopen'); if (op) op.onclick = () => { const g = E.SEL.slice(6), m = T().goods[g].opens; if (H.openCrate(E.S, g)) E.PACKMSG = ui('openedCrate', { n: CV().crate, m: mname(m).toLowerCase() }); E.SEL = null; save(); heroView(); };
    const pk = $('#kvpack'); if (pk) pk.onclick = () => { const m = E.SEL.slice(4); if (H.packCrate(E.S, m)) E.PACKMSG = ui('packedCrate', { n: CV().crate, m: mname(m).toLowerCase() }); E.SEL = null; save(); heroView(); };
    const cc = $('#kvcraft'); if (cc) cc.onclick = () => openCraft({ cart: true });
    const gr = $('#cvgrease'); if (gr) gr.onclick = () => { const G = CV().wear.grease, c = E.S.cart; for (const m in G.needs) takeMat(E.S, m, G.needs[m]); c.hp = Math.min(toughOf(c), c.hp + G.gives); E.PACKMSG = ui('greased'); save(); heroView(); };
    const r = $('#cvrepair'); if (r) r.onclick = () => showCheck({ k: 'craft', dc: CV().repair.dc, bonus: 0, practice: true, label: ui('repairCart'), what: 'repair', p: {} });
    const d = $('#cvdismiss'); if (d) d.onclick = () => { const id = E.SEL.slice(5); if (DISMISS === id) { leaveCrew(id); E.S.flags.parted = E.S.flags.parted || {}; E.S.flags.parted[id] = 'dismissed'; DISMISS = null; E.SEL = null; save(); } else DISMISS = id; heroView(); };
  }

  // You mended the cart yourself: the materials and a part of the day are spent, whether it worked or not.
  function repaired(ok) { const n = CV().repair.self; for (const m in n) takeMat(E.S, m, n[m]); if (E.S.world) passTime(E.S, 1); if (ok) H.repairCart(E.S); E.PACKMSG = ui(ok ? 'repaired' : 'repairFailed'); save(); heroView(); }

  return {
    openStables, repaired, stablesView, caravanTab, bindCaravan
  };
};

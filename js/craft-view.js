// Crafting, the screens: the workshop, making and experimenting, the choice at a craft level, the Recipe Book and the
// materials in your Pack. The rules stand in js/craft-rules.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).craftView = function (E) {
  const {
    CR, fitting, CV, itemPic, matPic, idesc, ui, mdesc, mname, W, esc, recipeState, stationOf, H, whereToGet,
    craftLevel, sname, craftSkill, craftBase, oddsText, madeOf, recipeName, $, screen, hud, nav, learnRecipe, hearOf,
    save, bindChrome, ensureCraft, knows, coach, levelPct, openView, render, R, L, parchment, isHome, homeBonus,
    passiveFrom, darkChip, cardSign, cardFaceBig, SKILL_STYLE, feel, hear, testDone, missingFor, levelLocked, capNow,
    takeMat, giveMat, passTime, showCheck, cookHelp, craftBonusOf, toolBonus, craftXp, passive, qualityOf, usualPrice, addXp,
    craftChoices, craftQuestCheck, levelGate, hub, rumourLines, heardOf, hearTowns, tipCard, infoText, bagSlots, iname
  } = E;
  // These come from a part that starts later.
  const goodPic = (...a) => E.goodPic(...a);
  const gname = (...a) => E.gname(...a);
  const cartUsed = (...a) => E.cartUsed(...a);
  const ensureTrade = (...a) => E.ensureTrade(...a);
  const T = (...a) => E.T(...a);

  // ---------- cook & craft screen ----------
  // One place, three screens (docs: the design study, page "Craften v2"): the list of what you know at a station, the
  // recipe card that slides up (the same card as in the Recipe Book), and making it: what you make, the ingredients into
  // the pot, the Fate Deck test, the result. Experiment is a tab next to the stations, with the same three steps.
  // CR_ST: the station, or 'exp'. CR_SHEET: the recipe whose card is open. CR_MAKE: the recipe being made.
  // CR_RES: what came of the last try at CR_MAKE. CR_XSTEP: the step of an experiment (0 choose, 1 in the pot, 2 result).
  let CR_TURN = false, CR_ST = null, CR_SHEET = null, CR_MAKE = null, CR_RES = null, CR_EXP = [], CR_XSTEP = 0, CR_XRES = null, CR_MSG = '';
  const CR_TRIES = {};   // per place: what you tried at this fire, newest first (this visit only)
  // At your cart (CR_CART, from the Caravan tab) you have a campfire and the workshop on your cart, wherever you are.
  let CR_CART = false;
  function stationsHere() {
    const list = CR_CART ? ['campfire'] : (CR().placeStations[E.S.place] || ['campfire']).filter(st => st !== 'runestone' || E.S.flags.spire_done || E.S.cls === 'mage');   // a Mage can read the old stones without the Spire
    if (E.S.cls === 'alchemist' && !list.includes('alchemy')) list.push('alchemy');
    const f = E.S.world && fitting(); if (f && !list.includes(CV().fittings[f].station)) list.push(CV().fittings[f].station);
    return list;
  }
  // The station that comes from your cart, not from the place.
  const fromCart = st => { const f = E.S.world && fitting(); return !!f && CV().fittings[f].station === st && (CR_CART || !(CR().placeStations[E.S.place] || []).includes(st)); };

  const STATE_INK = { ready: ['#A9D6D2', '#2E6566'], missing: ['#F0A592', '#8E3524'], level: ['#9FB0BC', '#7A6A55'], fitted: ['#9FB0BC', '#7A6A55'] };
  const madePic = (R_, size) => R_.makes ? itemPic(R_.makes, size) : R_.crate ? goodPic(R_.crate, size) : R_.mat ? matPic(R_.mat, size) : ico('cart', size, '#EDE3CC');
  const madeEffect = R_ => R_.makes ? idesc(R_.makes) : R_.crate ? ui('crateHelp', { g: gname(R_.crate) }) : R_.mat ? mdesc(R_.mat) + ' ' + ui('matHelp') : ui('fxd_' + R_.fx, { n: CR().harnessBonus });
  const needsLine = R_ => Object.keys(R_.needs).map(m => `${R_.needs[m]} ${mname(m)}`).join(' · ');
  // The top of every craft screen: where you are, the Recipe Book, the stations here and Experiment.
  function craftTop(active) {
    const where = CR_CART ? ui('atYourCart') : E.S.place && W().places[E.S.place] ? W().places[E.S.place].name : '';
    const tabs = stationsHere().map(st => [st, CR().stations[st].icon, ui('st_' + st)]).concat([['exp', 'help', ui('experiment')]]);
    return `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(where)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('cookCraft')}</h1></div>
      <button class="btn-dark" id="crbook" style="display:flex;align-items:center;gap:6px;background:none;box-shadow:inset 0 0 0 1px #5B6E7C;color:#F3EBDA">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button></div>
    <div class="ctabs" style="grid-template-columns:repeat(${tabs.length},minmax(0,1fr))">${tabs.map(([id, icon, label]) => { const on = id === active;
        return `<button class="ctab ${on ? 'on' : ''}" data-st="${id}" aria-pressed="${on}">${ico(icon, 20, on ? '#F2C46E' : '#9FB0BC')}<span>${esc(label)}</span>${id !== 'exp' && fromCart(id) ? `<i class="ccart">${ui('cartTag')}</i>` : ''}</button>`; }).join('')}</div>`;
  }
  const stepsBar = (labels, at) => `<div class="csteps">${labels.map((l, i) => `<span class="${i <= at ? 'on' : ''}"><i></i>${esc(l)}</span>`).join('')}</div>`;
  // The recipe card that slides up, in the workshop and in the Recipe Book. mode: 'cook' (at the station: Cook it),
  // 'go' (in the book, and a station is a choice away: Go to the campfire), 'away' (no station here).
  function recipeSheet(r, mode) {
    const R_ = CR().recipes[r], st = recipeState(r), craft = R_.craft, sta = stationOf(craft), made = (E.S.made || {})[r] || 0;
    const value = R_.makes ? usualPrice(R_.makes) : 0, liked = R_.makes ? Object.keys(CR().sell.likes).filter(p => CR().sell.likes[p].includes(R_.makes)) : [];
    const box = m => { const have = H.mat(E.S, m), need = R_.needs[m], ok = have >= need;
      return `<button type="button" class="cbox" data-info="mat:${m}"><span class="cslot" style="border:${ok ? '1.5px solid #5E9A9B' : '1.5px dashed #B04A34'}">${matPic(m)}</span><span style="font-size:13px;line-height:1.2;text-align:center;color:#2B2118">${esc(mname(m))}</span><span style="font-family:var(--sc);font-weight:800;font-size:13px;color:${ok ? '#2E6566' : '#8E3524'}">${Math.min(have, need)} / ${need}</span></button>`; };
    const hint = st.key === 'missing' ? ui('youNeed', { g: st.miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }) + ' ' + whereToGet(st.miss[0][0]) + '.'
      : st.key === 'level' ? ui('needsCraftLevel', { c: ui('craft_' + craft), n: R_.level, l: craftLevel(craft) }) : st.key === 'fitted' ? ui('alreadyFitted') + '.' : '';
    const facts = [[ui('factMakes'), R_.crate ? ui(R_.n > 1 ? 'nCrates' : 'nCrate', { n: R_.n }) : '×' + R_.n],
      [ui('factSells'), R_.cart || R_.fx ? ui('notForSale') : value ? (liked.length ? ui(value === 1 ? 'sellsMoreOne' : 'sellsMore', { n: value, p: W().places[liked[0]] ? W().places[liked[0]].name : liked[0] }) : ui(value === 1 ? 'sellsForOne' : 'sellsFor', { n: value })) : ui('atMarket')],
      [ui('factMade'), made ? ui(made > 1 ? 'madeTimes' : 'madeOnce', { n: made }) : ui('madeNever')]];
    const btn = mode === 'cook' ? (st.key === 'ready' ? `<button class="btn-gold" id="crmake">${ico(CR().stations[sta].icon, 18, '#1B1208')}${esc(ui('cookIt', { v: ui('verb_' + craft) }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${esc(st.key === 'level' ? st.text : st.key === 'fitted' ? ui('alreadyFitted') : ui('needsMore'))}</button>`)
      : mode === 'go' ? `<button class="btn-gold" id="crgoto">${ico(CR().stations[sta].icon, 18, '#1B1208')}${esc(ui('goToStation', { s: ui('st_' + sta).toLowerCase() }))}</button>` : '';
    const foot = (mode === 'away' ? ui('makeItAt', { w: ui('stationFor_' + craft) }) + ' ' : '') + ui('testOdds', { s: sname(craftSkill(r)), a: craftBase(r), d: R_.dc, o: oddsText(craftBase(r), R_.dc) });
    const ref = madeOf(R_);
    return `<div class="csheet" role="dialog" aria-label="${esc(recipeName(r))}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cbig">${madePic(R_, 30)}</${ref ? 'button' : 'span'}>
        <span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft) + ' · ' + ui('st_' + sta))}</span><span style="font-family:var(--fell);font-size:23px;line-height:1.1;color:#231A12">${esc(recipeName(r))}</span></span></div>
      <span style="font-size:15px;line-height:1.4;color:#3D2F22">${esc(madeEffect(R_))}</span>
      <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap">${Object.keys(R_.needs).map(box).join('')}</div>
      ${hint ? `<span style="font-size:14px;line-height:1.35;color:#8E3524">${esc(hint)}</span>` : ''}
      <div class="cfacts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b>${esc(v)}</span>`).join('')}</div>
      ${btn}<span style="text-align:center;font-size:13px;line-height:1.35;color:#6A5440">${esc(foot)}</span></div></div>`;
  }
  // The recipe card closes with a tap beside it, or by pulling it down by its grip or from the top of its content.
  function bindSheet(close) {
    const bg = $('#shclose'); if (!bg) return; bg.onclick = close;
    const card = $('.csheetin'); let y0 = null, dy = 0;
    card.addEventListener('touchstart', e => { y0 = card.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; card.style.transition = 'none'; }, { passive: true });
    card.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) { card.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } }, { passive: false });
    card.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; card.style.transition = 'transform 0.2s ease';
      if (dy > 90) { card.style.transform = 'translateY(100%)'; setTimeout(close, 180); } else card.style.transform = ''; });
  }
  // A craft level up with recipes a level can teach (craftChoices): pick one, the other becomes a rumour.
  let CR_CHOSE = null;   // { r, other }: what you just picked, shown once
  function choiceView() {
    E.SCREEN = 'craftchoice'; E.VIEW = 'craft';
    const c = E.S.craftChoice, done = CR_CHOSE, opts = c ? c.opts : [done.r].concat(done.other ? [done.other] : []), craft = CR().recipes[opts[0]].craft;
    const cards = opts.map(r => { const R_ = CR().recipes[r], on = done && done.r === r, off = done && done.r !== r;
      return `<div class="chcard ${on ? 'on' : ''} ${off ? 'off' : ''}"><div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig">${madePic(R_, 26)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft))}</span><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</span><span style="font-size:13px;color:#5A4632">${esc(needsLine(R_))}</span></span></div>
      <span style="font-size:14.5px;line-height:1.4;color:#3D2F22">${esc(madeEffect(R_))}</span>
      ${done ? `<span class="lab chstate">${esc(on ? ui('chLearned') : ui('chRumour'))}</span>` : `<button type="button" class="btn-gold" data-pick="${r}" style="min-height:46px">${ico('book', 16, '#1B1208')}${ui('chLearn')}</button>`}</div>`; }).join('');
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('craft_' + craft) + ' · ' + ui('levelN', { n: c ? c.lv : done.lv }))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('chTitle')}</h1><span style="font-size:14px;line-height:1.4;color:#B9C6CF">${esc(ui(opts.length > 1 ? 'chSub' : 'chSubOne'))}</span></div>
      ${cards}
      ${done ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(done.other ? ui('chDone', { r: recipeName(done.r), o: recipeName(done.other) }) : ui('chDoneOne', { r: recipeName(done.r) }))}</span></div>
        <button class="btn-dark" id="chback" style="width:100%;min-height:46px">${ico('goback', 16, '#B9C6CF')}${ui('backToRecipes')}</button>` : ''}</main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const r = b.dataset.pick, other = c.opts.find(x => x !== r) || null;
      learnRecipe(E.S, r); if (other) hearOf(E.S, other, 'level', c.lv); delete E.S.craftChoice; CR_CHOSE = { r, other, lv: c.lv }; save(); choiceView(); });
    const bk = $('#chback'); if (bk) bk.onclick = () => { CR_CHOSE = null; craftView(); };
    bindChrome();
  }
  function craftView() {
    ensureCraft(E.S); E.SCREEN = 'craft'; E.VIEW = 'craft';
    const sts = stationsHere(); if (CR_ST !== 'exp' && !sts.includes(CR_ST)) CR_ST = sts[0];
    if (CR_ST === 'exp') return expView();
    const craft = CR().stations[CR_ST].craft;
    if (CR_MAKE && (CR().recipes[CR_MAKE] || {}).craft !== craft) CR_MAKE = null;
    if (CR_MAKE) return makeView(CR_MAKE);
    if (E.S.craftChoice || CR_CHOSE) return choiceView();
    const order = { ready: 0, missing: 1, fitted: 2, level: 3 };
    const known = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === craft && knows(E.S, r)).map(r => [r, recipeState(r)]).sort((a, b) => order[a[1].key] - order[b[1].key]);
    const ready = known.filter(([, s]) => s.key === 'ready').length;
    const rows = known.map(([r, s]) => { const R_ = CR().recipes[r];
      return `<button type="button" class="crow ${s.key}" data-rc="${r}"><span class="cslot">${madePic(R_, 22)}</span><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#F3EBDA">${esc(recipeName(r))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.3;color:#B9C6CF">${esc(needsLine(R_))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${STATE_INK[s.key][0]}">${esc(s.text)}</span></span>${ico('chev', 18, '#7D8C97')}</button>`; }).join('');
    const l = craftLevel(craft), bonusNote = E.S.craftBonus ? `<div class="chint" style="color:#F2C46E">${ico('star', 16, '#F2C46E')}<span>${esc(ui('craftBonusNote', { n: E.S.craftBonus }))}</span></div>` : '';
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${coach('craft')}${craftTop(CR_ST)}
      <div class="crbox"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><span class="lab" style="font-size:12px;color:#F2C46E">${esc(ui('craftLevelN', { c: ui('craft_' + craft), n: l }))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('testsSkill', { s: sname(CR().crafts[craft].skill) }))}</span></div><span class="crbar"><span style="width:${levelPct(craft)}%"></span></span></div>
      ${CR_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${CR_MSG}</span></div>` : ''}${bonusNote}
      <span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('craftKnowReady', { n: known.length, r: ready }))}</span>
      <div style="display:flex;flex-direction:column;gap:8px">${rows || `<p class="empty-note">${esc(ui('craftNoneKnown'))}</p>`}</div>
      <button class="btn-dark" id="crleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('leaveCraft')}</button></main>
      ${CR_SHEET ? recipeSheet(CR_SHEET, 'cook') : ''}${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    bindCraftTop();
    document.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => { CR_SHEET = b.dataset.rc; CR_MSG = ''; craftView(); });
    bindSheet(() => { CR_SHEET = null; craftView(); });
    const mk = $('#crmake'); if (mk) mk.onclick = () => { CR_MAKE = CR_SHEET; CR_SHEET = null; CR_RES = null; CR_MSG = ''; craftView(); };
    $('#crleave').onclick = () => { CR_MSG = ''; CR_EXP = []; CR_SHEET = null; CR_MAKE = null; if (CR_CART) { CR_CART = false; E.heroTab = 'caravan'; return openView('hero'); } E.VIEW = 'story'; render(); };
    bindChrome();
  }
  function bindCraftTop() {
    document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { CR_ST = b.dataset.st; CR_SHEET = null; CR_MAKE = null; CR_RES = null; CR_MSG = ''; if (CR_ST === 'exp') { CR_EXP = []; CR_XSTEP = 0; CR_XRES = null; } craftView(); });
    $('#crbook').onclick = () => { E.CR_FROM = 'craft'; E.BOOK_OPEN = null; openView('recipes'); };
  }
  // Making one recipe: what you make, its ingredients into the pot, the test (the Fate Deck screen every test uses),
  // and what came of it.
  function makeView(r, t) {
    const R_ = CR().recipes[r], craft = R_.craft, st = recipeState(r), res = !t && CR_RES && CR_RES.r === r ? CR_RES : null, sk = craftSkill(r), base = craftBase(r);
    const made = (E.S.made || {})[r] || 0, it = R.items[R_.makes] || {}, value = R_.makes ? usualPrice(R_.makes) : 0;
    const tags = [it.heal ? [ui('tagHeals', { n: it.heal }), 'good'] : 0, it.cond ? [(L().conditions[it.cond] || [it.cond])[0] + (it.days ? ' · ' + ui('tagDays', { n: it.days }) : ''), 'good'] : 0,
      it.cures ? [ui('tagCures', { c: (L().conditions[it.cures] || [it.cures])[0] }), 'good'] : 0, it.food ? [ui('tagFood'), ''] : 0, value ? [ui(value === 1 ? 'sellsForOne' : 'sellsFor', { n: value }), ''] : 0].filter(Boolean);
    const ref = madeOf(R_);
    const dish = res ? `<div style="display:flex;align-items:center;gap:12px"><span class="cslot" style="width:52px;height:52px">${madePic(R_, 24)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA">${esc(recipeName(r))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('craft_' + craft))}</span></span></div>`
      : parchment(`<div style="display:flex;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cdish">${madePic(R_, 40)}</${ref ? 'button' : 'span'}>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft) + ' · ' + (R_.crate ? ui(R_.n > 1 ? 'nCrates' : 'nCrate', { n: R_.n }) : ui('makesN', { n: R_.n })))}</span><h2 style="margin:0;font-family:var(--fell);font-weight:400;font-size:24px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</h2><span style="font-size:14px;line-height:1.35;color:#3D2F22">${esc(madeEffect(R_))}</span></div></div>
      ${tags.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${tags.map(([t, k]) => `<span class="ctag ${k}">${esc(t)}</span>`).join('')}</div>` : ''}
      <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(made ? ui('madeSoFar', { n: made }) : ui('madeNotYet'))}</span>`, 'padding:12px');
    const slots = Object.keys(R_.needs).map(m => { const ok = H.mat(E.S, m) >= R_.needs[m];
      return `<button type="button" class="cpotslot" data-info="mat:${m}" style="border-color:${ok ? '#E0A040' : '#B04A34'};border-style:${ok ? 'solid' : 'dashed'}">${matPic(m, 26, 100)}<span class="cpotn">×${R_.needs[m]}</span><span class="cpotname">${esc(mname(m))}</span></button>`; }).join('<span class="cplus" aria-hidden="true">+</span>');
    const bonusNote = E.S.craftBonus ? `<div class="chint" style="color:#F2C46E">${ico('star', 16, '#F2C46E')}<span>${esc(ui('craftBonusNote', { n: E.S.craftBonus }))}</span></div>` : '';
    const homeNote = isHome(r) ? `<div class="chint" style="color:#A9D6D2">${ico('star', 16, '#A9D6D2')}<span>${esc(ui('homeCraftNote', { s: sname(sk) }) + (homeBonus(r) ? ' ' + ui('homeCraftPerk', { p: passiveFrom(E.S, 'homeCraft').join(', ') }) : ''))}</span></div>` : '';
    const hint = st.key === 'missing' ? ui('youNeed', { g: st.miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }) + ' ' + whereToGet(st.miss[0][0]) + '.' : st.key === 'level' ? ui('needsCraftLevel', { c: ui('craft_' + craft), n: R_.level, l: craftLevel(craft) }) : '';
    const go = st.key === 'ready' ? `<button class="btn-gold" id="crgo">${ico(CR().stations[CR_ST].icon, 18, '#1B1208')}${esc(res ? ui('cookAgain', { v: ui('verb_' + craft) }) + ' · ' : ui('verb_' + craft) + ' · ')}${esc(sname(sk))} ${base} vs ${R_.dc}</button>`
      : `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${esc(st.key === 'level' ? st.text : st.key === 'fitted' ? ui('alreadyFitted') : res ? ui('notEnoughAgain') : ui('needsMore'))}</button>`;
    const ck = t ? { k: t.k, base: t.r.base, bonus: t.r.bonus, dc: t.dc } : res && res.check;
    const result = res ? parchment(`<div style="display:flex;align-items:center;justify-content:space-between"><span class="lab" style="color:#8A5A1A">${ui('result')}</span>${darkChip(res.ok ? (res.fine ? ui('fineWork') : ui('success')) : ui('failure'), '#FFFFFF', res.ok ? '#3F7778' : '#A8432F', res.ok ? '#3F7778' : '#A8432F', res.ok ? 'check' : 'minus')}</div>
      ${ck ? `<div style="display:flex;align-items:baseline;justify-content:center;gap:10px;font-family:var(--fell);color:#231A12"><span style="font-size:30px">${ck.total === null ? ui('missed') : `${ck.base} ${cardSign(ck.card)} = ${ck.total}`}</span><span style="font-size:20px;color:#6A5440">${ck.sure ? esc(ck.sure) : `${res.ok ? '≥' : '<'} ${ck.dc}`}</span></div>` : ''}
      <p style="margin:0;font-family:var(--fell);font-size:19px;line-height:1.25;color:#231A12;text-align:center">${res.msg}</p>
      ${ck ? `<p style="margin:0;font-size:14px;line-height:1.45;color:#5A4632;text-align:center">${ui(ck.card === 'miss' || ck.card === 'x2' ? 'reshuffle' : ck.card === 'blessing' || ck.card === 'curse' ? 'tempGone' : 'discardNote', { c: L().cards[ck.card] })}</p>` : ''}
      <div style="display:flex;flex-direction:column;gap:5px;padding-top:8px;border-top:1px solid #D9C9A3"><div style="display:flex;align-items:baseline;justify-content:space-between"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craftLevelN', { c: ui('craft_' + craft), n: craftLevel(craft) }))}</span><span style="font-size:13px;color:#5A4632">${esc(res.ok ? ui('xpGained', { n: res.xp }) : ui('xpNone'))}</span></div><span class="crbar" style="background:rgba(140,105,55,0.25)"><span style="width:${levelPct(craft)}%"></span></span></div>`, 'padding:14px 16px') : '';
    // Your skill, the card from your Fate Deck and the test, as on every test screen: here on the making screen.
    const testRow = ck ? (() => { const flipped = !t, card = t ? t.r.card : ck.card, turn = flipped && CR_TURN; CR_TURN = false;
      const face = `<span class="flipper"><span class="face"><span class="card" style="width:108px;height:156px;border-radius:13px;background:repeating-linear-gradient(45deg,#1B2530 0 6px,#22303C 6px 12px)">${cardEmblem(64)}</span></span><span class="face back">${cardFaceBig(card)}</span></span>`;
      return `<div style="display:flex;align-items:center;justify-content:center;gap:10px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, SKILL_STYLE[ck.k].badge)}<span class="shn">${ck.base}</span></span><span class="lab" style="font-size:10px;color:#C4B8E6">${ui('yourSkill', { s: sname(ck.k) })}</span>${ck.bonus ? `<span class="lab" style="font-size:10px;color:#F2C46E">${ui('inclBonus', { n: ck.bonus })}</span>` : ''}</div>
      <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">+</span>
      ${t ? `<button id="flipcard" aria-label="${ui('drawCard')}" style="position:relative;width:108px;height:156px;padding:0;border:0;background:none;cursor:pointer;perspective:800px">${face}</button>` : `<span class="cshown ${turn ? 'cturning' : ''}" aria-label="${esc(L().cards[card] || card)}">${cardFaceBig(card)}</span>`}
      <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">vs</span>
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, '#2B2118')}<span class="shn">${ck.dc}</span></span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('difficulty')}</span></div></div>`; })() : '';
    const small = `<div style="display:flex;align-items:center;gap:12px"><span class="cslot" style="width:52px;height:52px">${madePic(R_, 24)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA">${esc(recipeName(r))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('craft_' + craft))}</span></span></div>`;
    const body = t ? `${small}${testRow}<p style="margin:0;text-align:center;font-size:15px;color:#B9C6CF">${ui('tapCard')}</p><p style="margin:0;text-align:center;font-size:13px;color:#7D8C97">${ui('inThePot')}</p>`
      : res ? `${ck ? testRow : small}${result}`
      : `${dish}<div class="cpot"><span class="lab" style="font-size:11px;color:#C9A56A">${ui('intoPot')}</span><div style="display:flex;align-items:center;justify-content:center;gap:10px">${slots}</div><span style="font-size:13px;color:#9FB0BC">${esc(ui('bagHas', { g: Object.keys(R_.needs).map(m => `${H.mat(E.S, m)} ${mname(m)}`).join(', ') }))}</span></div>`;
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${craftTop(CR_ST)}
      ${stepsBar([ui('stepIngredients'), ui('stepTest'), ui('stepResult')], t ? 1 : res ? 2 : 0)}
      ${body}
      ${!t && CR_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${CR_MSG}</span></div>` : ''}
      ${!t && hint ? `<div class="chint">${ico(st.key === 'level' ? 'lock' : 'eye', 16, '#F0A592')}<span>${esc(hint)}</span></div>` : ''}${t ? '' : homeNote + bonusNote}
      ${t ? '' : `<div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">${go}<button class="btn-dark" id="crlist" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('backToRecipes')}</button></div>`}</main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    if (t) {   // the card: turn it, and what came of it shows on this same screen
      $('#flipcard').onclick = () => { if (t.flipped) return; t.flipped = true; save(); feel('tap'); hear('flip'); setTimeout(() => hear(t.r.ok ? 'pass' : 'fail'), 420);
        CR_TURN = true; E.RESUME = null; testDone(t); };
      bindChrome(); return;
    }
    bindCraftTop();
    const g = $('#crgo'); if (g) g.onclick = () => makeRecipe(r);
    $('#crlist').onclick = () => { CR_MAKE = null; CR_RES = null; CR_MSG = ''; craftView(); };
    bindChrome();
  }
  // A craft test waiting for its card (also after closing the game): the making screen with the card face down.
  function craftTest(t) {
    const r = t.p.r, st = stationOf(CR().recipes[r].craft); if (stationsHere().includes(st)) CR_ST = st;
    CR_MAKE = r; CR_SHEET = null; E.SCREEN = 'test'; E.VIEW = 'story'; E.RESUME = () => craftTest(t);
    if (t.flipped) { E.RESUME = null; return testDone(t); }
    makeView(r, t);
  }
  // Experiment: choose two or three materials, put them in the pot, taste. No test: it only takes time.
  function expView() {
    const mine = Object.keys(E.S.mats).filter(m => E.S.mats[m] > 0), step = CR_XSTEP, x = CR_XRES;
    const slots = [0, 1, 2].map(i => { const m = CR_EXP[i];
      return m ? `<button type="button" class="cpotslot" ${step === 0 ? `data-xd="${m}" aria-label="${esc(ui('takeOut', { m: mname(m) }))}"` : `data-info="mat:${m}"`}>${matPic(m, 26, 100)}<span class="cpotname">${esc(mname(m))}</span></button>`
        : `<span class="cpotslot empty"><span class="cpotname">${i < 2 ? ui('pickBox') : ui('optionalBox')}</span></span>`; }).join('');
    const tries = (CR_TRIES[E.S.place] || []);
    const bag = mine.length ? `<span class="lab" style="font-size:11px;color:#C9A56A">${ui('materials')}</span><div class="pgrid six">${mine.map(m => { const on = CR_EXP.includes(m), col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
        return `<button type="button" class="pcell" data-xm="${m}" aria-pressed="${on}" aria-label="${esc(mname(m))} ×${E.S.mats[m]}" style="border:${on ? '2px solid #E0A040' : `1.5px solid ${col}`};box-shadow:inset 0 0 12px ${col}40">${matPic(m, 24, 80)}<span class="pqty">${E.S.mats[m]}</span></button>`; }).join('')}</div>`
      : `<p class="empty-note">${ui('bagEmpty')}</p>`;
    let result = '';
    if (step === 2 && x) {
      if (x.kind === 'new') { const R_ = CR().recipes[x.r], ref = madeOf(R_);
        result = parchment(`<span class="lab" style="font-size:11px;color:#8A5A1A">${ui('expDiscoveredLab')}</span><div style="display:flex;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cdish">${madePic(R_, 40)}</${ref ? 'button' : 'span'}><div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-family:var(--fell);font-size:23px;line-height:1.05;color:#231A12">${esc(recipeName(x.r))}</span><span style="font-size:14px;line-height:1.35;color:#3D2F22">${esc(madeEffect(R_))}</span></div></div>
        <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('discovered', { r: recipeName(x.r) }) + ' ' + ui('expInBook'))}</span>${x.q ? `<span style="font-size:13px;color:#2E6566">${x.q}</span>` : ''}`, 'padding:12px');
      } else { const look = { known: ['#C9D6DE', 'book'], close: ['#F2C46E', 'eye'], none: ['#9FB0BC', 'close'] }[x.kind];
        result = `<div class="cnote" style="color:${look[0]}">${ico(look[1], 18, look[0])}<span>${esc(x.text)}</span></div>`; }
    }
    const btn = step === 0 ? `<button class="btn-gold" id="crgo" ${CR_EXP.length >= 2 ? '' : 'disabled style="opacity:0.55"'}>${ico('flame', 18, '#1B1208')}${ui(CR_EXP.length >= 2 ? 'expPut' : 'expPickMore')}</button>`
      : step === 1 ? `<button class="btn-gold" id="crtaste">${ico('eye', 18, '#1B1208')}${ui('expTaste')}</button>` : `<button class="btn-gold" id="crgo">${ico('flame', 18, '#1B1208')}${ui('expAgain')}</button>`;
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${coach('craft')}${craftTop('exp')}
      ${stepsBar([ui('stepChoose'), ui('stepPot'), ui('stepResult')], step)}
      <div class="cpot"><span class="lab" style="font-size:11px;color:#C9A56A">${ui(step === 0 ? 'expPick' : step === 1 ? 'stepPot' : 'expWhatCame')}</span><div style="display:flex;align-items:center;justify-content:center;gap:8px;opacity:${step ? 0.65 : 1}">${slots}</div><span style="font-size:13px;line-height:1.35;color:#9FB0BC;text-align:center">${esc(step === 0 ? ui('expPickHelp') : step === 1 ? ui('expSimmer') : ui('expTried', { g: CR_EXP.map(mname).join(' + ') }))}</span></div>
      ${step === 0 ? bag : ''}${result}
      ${tries.length && step !== 1 ? `<span class="lab" style="font-size:11px;color:#C9A56A">${ui('expTriedHere')}</span><div style="display:flex;flex-direction:column;gap:6px">${tries.map(t => `<div class="ctry"><span>${esc(t.what)}</span><b style="color:${t.ink}">${esc(ui('tried_' + t.kind))}</b></div>`).join('')}</div>` : ''}
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:6px">${btn}${step === 0 ? `<span style="text-align:center;font-size:13px;color:#9FB0BC">${ui('expNoTest')}</span>` : ''}</div></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
    bindCraftTop();
    document.querySelectorAll('[data-xm]').forEach(b => b.onclick = () => { const m = b.dataset.xm; CR_EXP = CR_EXP.includes(m) ? CR_EXP.filter(y => y !== m) : CR_EXP.concat(CR_EXP.length < 3 ? [m] : []); craftView(); });
    document.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => { CR_EXP = CR_EXP.filter(y => y !== b.dataset.xd); craftView(); });
    const g = $('#crgo'); if (g) g.onclick = () => { if (step === 0) { if (CR_EXP.length < 2) return; CR_XSTEP = 1; } else { CR_XSTEP = 0; CR_EXP = []; CR_XRES = null; } craftView(); };
    const t = $('#crtaste'); if (t) t.onclick = () => experiment();
    bindChrome();
  }

  function makeRecipe(r) {
    const R_ = CR().recipes[r], sk = craftSkill(r);
    if (missingFor(r).length || levelLocked(r)) return;
    if (R_.crate && cartUsed() + R_.n > capNow()) { CR_MSG = esc(ui(R_.n > 1 ? 'noRoomCrates' : 'noRoomCrate', { n: R_.n })); return craftView(); }
    // A material you make (iron bar, cured leather) goes in your supplies: is there room once the ingredients are out?
    if (R_.mat) { const T_ = { mats: Object.assign({}, E.S.mats), world: E.S.world, cart: E.S.cart }; for (const m in R_.needs) takeMat(T_, m, R_.needs[m]);
      if (giveMat(T_, R_.mat, R_.n) < R_.n) { CR_MSG = esc(ui('noRoomSupplies')); return craftView(); } }
    E.S.made = E.S.made || {}; CR_MAKE = r; CR_RES = null; CR_MSG = '';
    // The ingredients go into the pot now: a burnt stew is gone, and leaving the screen does not bring them back.
    for (const m in R_.needs) takeMat(E.S, m, R_.needs[m]);
    if (E.S.world) passTime(E.S, 1);
    save();
    showCheck({ k: sk, dc: R_.dc, bonus: (E.S.craftBonus || 0) + cookHelp(R_) + craftBonusOf(R_.craft) + toolBonus(R_.craft) + homeBonus(r), practice: !!E.S.made[r], label: recipeName(r), what: 'craft', p: { r, lv: craftLevel(R_.craft) } });
  }

  function cooked(r, lvBefore, ok, res) {
    const R_ = CR().recipes[r], xpBefore = craftXp(R_.craft);
    let msg, fine = false;
    if (ok) {
      E.S.craftBonus = 0;
      E.S.craftXp = E.S.craftXp || {}; E.S.craftXp[R_.craft] = craftXp(R_.craft) + (E.S.made[r] ? 1 : CR().levels.xpFirst);
      fine = !!(res && (res.card === 'x2' || res.total - R_.dc >= 3 - (passive(E.S, 'refine') || 0)) && (R_.makes || R_.mat));
      const skilled = !R_.quality && (R_.makes || R_.mat) && lvBefore >= CR().levels.extraFrom && Math.random() < CR().levels.extraChance;
      // Gear gets a quality instead of an extra piece (craften v3): how well the test went, your level, a rare material.
      const q = R_.quality ? qualityOf(R_, res, lvBefore) : null; if (q) fine = false;
      let n = R_.n + (fine ? 1 : 0) + (skilled ? 1 : 0) + (r === 'healing_draught' ? passive(E.S, 'brewMore') || 0 : 0);
      const got = R_.makes && (q && q !== 'common' ? H.withTrait(R_.makes, q) : R_.makes); if (got) H.give(E.S, got, n);
      if (R_.mat) n = giveMat(E.S, R_.mat, n) || R_.n;   // an extra one that does not fit is not counted; makeRecipe checked the room for the plain count
      if (R_.crate) { const c = ensureTrade(E.S), had = c.goods[R_.crate] || 0, worth = T().goods[R_.crate].base * T().made;   // what it would have cost to buy
        c.cost[R_.crate] = Math.round(((c.cost[R_.crate] || 0) * had + worth * n) / (had + n) * 10) / 10; c.goods[R_.crate] = had + n; }
      if (R_.fx === 'harness') { ensureTrade(E.S); E.S.cart.cap += CR().harnessBonus; E.S.cart.harness = true; }
      if (R_.cart) { ensureTrade(E.S); E.S.cart.works = E.S.cart.works || {}; E.S.cart.works[r] = 1; }   // work on your cart (craften v3), for any cart you own
      E.S.stats.crafted = (E.S.stats.crafted || 0) + 1; if (!E.S.made[r]) addXp(E.S, 1); E.S.made[r] = (E.S.made[r] || 0) + 1; if (R_.craft === 'cooking') E.S.flags.craft_cooked = true;
      msg = esc(R_.crate ? ui(n > 1 ? 'madeCrates' : 'madeCrate', { n, g: gname(R_.crate) }) : fine ? ui('madeFine', { r: recipeName(r), n }) : q && q !== 'common' ? ui('madeQuality', { r: got ? iname(got) : recipeName(r), q: ui('q_' + q) }) : R_.makes || R_.mat ? ui('madeIt', { r: recipeName(r), n }) : ui('fittedIt', { r: recipeName(r) }));
      if (skilled) msg += ' ' + esc(ui('skilledExtra'));
      const lvNow = craftLevel(R_.craft); if (lvNow > lvBefore) { msg += ' ' + esc(ui('craftLevelUp', { c: ui('craft_' + R_.craft), n: lvNow }));
        const opts = craftChoices(R_.craft, lvNow); if (opts.length) E.S.craftChoice = { craft: R_.craft, lv: lvNow, opts }; }
    } else { E.S.craftBonus = Math.min(3, (E.S.craftBonus || 0) + 1); msg = esc(ui('craftFailed', { n: E.S.craftBonus })); }
    const qd = craftQuestCheck(E.S); if (qd) msg += ' ' + qd;
    CR_MAKE = r; CR_RES = { r, ok, fine, msg, xp: craftXp(R_.craft) - xpBefore, check: res ? { k: craftSkill(r), base: res.base, bonus: res.bonus, card: res.card, total: res.total, dc: R_.dc, sure: res.sure } : null }; CR_MSG = ''; CR_SHEET = null;
    const st = stationOf(R_.craft); if (stationsHere().includes(st)) CR_ST = st;
    save(); levelGate(craftView);
  }
  // Tasting what is in the pot: a new recipe, one you know, a hint, or nothing. Every craft whose station is here counts.
  function experiment() {
    const pick = CR_EXP.slice().sort().join(',');
    if (E.S.world) passTime(E.S, 1);
    const crafts = stationsHere().map(st => CR().stations[st].craft);
    const same = r => Object.keys(CR().recipes[r].needs).sort().join(',') === pick;
    const mine = Object.keys(CR().recipes).filter(r => crafts.includes(CR().recipes[r].craft));
    const unknown = mine.filter(r => !CR().recipes[r].cls && !knows(E.S, r));
    const hit = unknown.find(same), knownHit = mine.find(r => knows(E.S, r) && same(r));
    let x;
    if (hit) { learnRecipe(E.S, hit); addXp(E.S, 2); x = { kind: 'new', r: hit, q: craftQuestCheck(E.S) || '' }; }
    else if (knownHit) x = { kind: 'known', text: ui('expKnown', { r: recipeName(knownHit) }) };
    else { const close = unknown.find(r => Object.keys(CR().recipes[r].needs).some(m => pick.split(',').includes(m)));
      if (close) hearOf(E.S, close, 'experiment');
      x = close ? { kind: 'close', text: ui('almost', { h: CR().hints[close] }) } : { kind: 'none', text: ui('nothingCame') }; }
    const what = CR_EXP.map(mname).join(' + '), ink = { new: '#A9D6D2', known: '#B9C6CF', close: '#F2C46E', none: '#7D8C97' }[x.kind];
    CR_TRIES[E.S.place] = [{ what, kind: x.kind, ink }].concat((CR_TRIES[E.S.place] || []).filter(t => t.what !== what)).slice(0, 4);
    CR_XRES = x; CR_XSTEP = 2;
    save(); levelGate(craftView);
  }
  function openCraft(o) { CR_CART = !!(o && o.cart); if (E.S.scene === 'w_craft_intro') E.S.scene = hub(); CR_MSG = ''; CR_EXP = []; CR_SHEET = null; CR_MAKE = null; CR_RES = null; CR_XSTEP = 0; CR_XRES = null; if (CR_ST === 'exp') CR_ST = null; save(); craftView(); }
  // You are at a place where "Cook and craft" is a choice in the story: the Recipe Book can take you there.
  const craftAtHand = () => !!(E.S.world && E.S.flags.craft_open && !E.S.fight && E.S.scene === hub() && E.VIEW !== 'craft');

  // ---------- recipe book ----------
  // One section per craft that opens and closes, with your level, how many you know and how many are ready.
  // A known recipe opens the same card as in the workshop.
  // The card of a rumour: a vague picture, what you heard and from where, and that there may be other ways.
  let CR_RUMOUR = null;
  const RUM_ICON = { taste: 'mug', story: 'talk', apart: 'hammer', experiment: 'flask', level: 'star', master: 'eye', blueprint: 'scroll' };
  function rumourSheet(r) {
    const R_ = CR().recipes[r], hard = (R_.level || 1) > craftLevel(R_.craft), lines = rumourLines(r);
    return `<div class="csheet" role="dialog" aria-label="${esc(recipeName(r))}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig rumpic">${madePic(R_, 30)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('rumourW') + ' · ' + ui('craft_' + R_.craft))}</span><span style="font-family:var(--fell);font-size:24px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</span><span style="font-size:13px;color:#6A5440">${esc(ui('rumourSub'))}</span></span></div>
      ${hard ? `<span class="rumhard">${esc(ui('rumHardLong', { n: R_.level }))}</span>` : ''}
      <span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui(lines.length > 1 ? 'rumHeardN' : 'rumHeardOne', { n: lines.length }))}</span>
      ${lines.map(l => `<div class="rumway"><span class="rumico">${ico(RUM_ICON[l.way] || 'help', 16, '#F2C46E')}</span><span style="display:flex;flex-direction:column;gap:3px"><span class="lab" style="font-size:11px;color:#5A4632">${esc(ui('rumWay_' + l.way))}</span><span style="font-size:14.5px;line-height:1.35;color:#231A12">${esc(l.text)}</span></span></div>`).join('')}
      <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('rumOther'))}</span>
      <button type="button" class="btn-dark" id="rmclose" style="min-height:46px">${ui('close')}</button></div></div>`;
  }
  // Your path in a craft (craften v3): how far to the next level, and what there is up to your level.
  function craftPath(cr, rs) {
    const l = craftLevel(cr), at = CR().levels.at, next = at[l], left = next == null ? 0 : next - craftXp(cr);
    const mine = rs.filter(r => !CR().recipes[r].cls && (CR().recipes[r].level || 1) <= l);
    const k = mine.filter(r => knows(E.S, r)).length, h = mine.filter(r => !knows(E.S, r) && heardOf(E.S, r)).length, u = mine.length - k - h;
    const bonus = craftBonusOf(cr), nextBonus = CR().levels.bonusAt.find(b => b > l);
    return `<div class="bpath"><span>${esc(next == null ? ui('pathTop', { n: l }) : ui(left === 1 ? 'pathNextOne' : 'pathNext', { n: left, l: l + 1 }))}</span>
    <span>${esc(ui('pathUpTo', { l, k, h, u }))}</span>${bonus || nextBonus ? `<span>${esc((bonus ? ui('pathBonus', { n: bonus }) : '') + (bonus && nextBonus ? ' · ' : '') + (nextBonus ? ui('pathBonusAt', { n: bonus + 1, l: nextBonus }) : ''))}</span>` : ''}</div>`;
  }
  function recipesView() {
    ensureCraft(E.S); hearTowns(E.S); E.SCREEN = 'recipes'; E.VIEW = 'recipes';
    const here = E.CR_FROM === 'craft' ? stationsHere() : [];
    if (!E.BOOK_OPEN) E.BOOK_OPEN = {};   // every craft closed at first, so you see them all; tap one to open it
    const all = Object.keys(CR().recipes).filter(r => !CR().recipes[r].cls || CR().recipes[r].cls === E.S.cls), learned = all.filter(r => knows(E.S, r)).length;
    const order = { ready: 0, missing: 1, fitted: 2, level: 3 };
    const groups = Object.keys(CR().crafts).map(cr => {
      const rs = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === cr), open = !!E.BOOK_OPEN[cr], sta = stationOf(cr);
      const known = rs.filter(r => knows(E.S, r)).map(r => [r, recipeState(r)]).sort((a, b) => order[a[1].key] - order[b[1].key]);
      const unheard = rs.filter(r => !knows(E.S, r) && !CR().recipes[r].cls && !heardOf(E.S, r)).length, rumours = rs.filter(r => !knows(E.S, r) && !CR().recipes[r].cls && heardOf(E.S, r)).length;
      const n = known.length, total = rs.filter(r => !CR().recipes[r].cls || CR().recipes[r].cls === E.S.cls).length, ready = known.filter(([, s]) => s.key === 'ready').length;
      const rows = known.map(([r, s]) => { const R_ = CR().recipes[r];
        return `<button type="button" class="brow" data-br="${r}"><span class="cslot sm">${madePic(R_, 20)}</span><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(recipeName(r))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.35;color:#5A4632">${esc(needsLine(R_))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${STATE_INK[s.key][1]}">${esc(s.text)}</span></span>${ico('chev', 16, '#8A7F72')}</button>`; })
        // Rumours: the name, a vague picture and what you heard. Recipes you never heard of are only counted below.
        .concat(rs.filter(r => !knows(E.S, r) && !CR().recipes[r].cls && heardOf(E.S, r)).map(r => { const R_ = CR().recipes[r], hard = (R_.level || 1) > craftLevel(cr), lines = rumourLines(r);
          return `<button type="button" class="brow rumour" data-rm="${r}"><span class="cslot sm rumpic">${madePic(R_, 20)}</span><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#5A4632">${esc(recipeName(r))}</span><span style="font-size:13px;line-height:1.3;color:#5A4632;font-style:italic">${esc((lines[0] || {}).text || '')}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${hard ? '#8E3524' : '#8A5A1A'}">${esc(hard ? ui('rumTooHard', { n: R_.level }) : lines.length > 1 ? ui('rumourWays', { n: lines.length }) : ui('rumourW'))}</span></span></button>`; }))
        .concat(rs.filter(r => !knows(E.S, r) && CR().recipes[r].cls).map(r => { const R_ = CR().recipes[r];
          return `<div class="brow unknown"><span class="cslot sm q">${ico('lock', 18, '#8A7F72')}</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-family:var(--fell);font-size:17px;color:#6A5440">${esc(recipeName(r))}</span><span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('classWork', { c: (L().classes[R_.cls] || {}).name || R_.cls }))}</span></span></div>`; }))
        .concat(unheard ? [`<div class="brow unknown"><span class="cslot sm q">${ico('help', 18, '#B9A47C')}</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;color:#6A5440;font-style:italic">${esc(ui(unheard > 1 ? 'unheardN' : 'unheardOne', { n: unheard }))}</span><span style="font-size:12.5px;color:#8A7F72">${esc(ui('unheardHow'))}</span></span></div>`] : []).join('');
      return `<div class="bsec ${open ? 'on' : ''}"><button type="button" class="bsechead" data-bk="${cr}" aria-expanded="${open}"><span class="bsecico">${ico(CR().stations[sta].icon, 20, '#F2C46E')}</span>
        <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:5px"><span style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><span style="font-family:var(--fell);font-size:19px;line-height:1.1;color:#F3EBDA">${ui('craft_' + cr)}</span><span class="lab" style="font-size:11px;color:${ready ? '#A9D6D2' : '#7D8C97'}">${esc(ready ? ui('bookReady', { n: ready }) : n ? ui('bookNoneReady') : ui('bookNothing'))}</span></span>
        <span style="display:flex;align-items:center;gap:8px"><span class="lab" style="font-size:11px;color:#C9A56A;white-space:nowrap">${esc(ui('levelN', { n: craftLevel(cr) }))}</span><span class="crbar" style="height:5px"><span style="width:${levelPct(cr)}%"></span></span><span style="font-size:12px;color:#9FB0BC;white-space:nowrap">${esc(ui('bookKnown', { a: n, b: total }) + (rumours ? ' · ' + ui(rumours > 1 ? 'rumoursN' : 'rumourOne', { n: rumours }) : ''))}</span></span></span>${ico(open ? 'up' : 'down', 18, '#9FB0BC')}</button>
      ${open ? `<div class="bsecbody"><span style="font-size:13px;line-height:1.35;color:#B9C6CF">${esc(ui('stationFor_' + cr) + ' · ' + ui('testsSkill', { s: sname(CR().crafts[cr].skill) }))}</span>${craftPath(cr, rs)}${parchment(`<div style="position:relative;display:flex;flex-direction:column">${rows}</div>`, 'padding:2px 12px')}</div>` : ''}</div>`;
    }).join('');
    const sheet = CR_RUMOUR ? rumourSheet(CR_RUMOUR) : CR_SHEET && knows(E.S, CR_SHEET) ? (() => { const cr = CR().recipes[CR_SHEET].craft, sta = stationOf(cr);
      return recipeSheet(CR_SHEET, here.includes(sta) ? 'cook' : craftAtHand() && stationsHere().includes(sta) ? 'go' : 'away'); })() : '';
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px"><div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('bookLearned', { a: learned, b: all.length }))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('recipeBook')}</h1></div><span class="crbar" style="max-width:110px;margin-bottom:8px"><span style="width:${Math.round(learned / Math.max(1, all.length) * 100)}%"></span></span></div>
      ${groups}<button class="btn-dark" id="bkback" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui(E.CR_FROM === 'craft' ? 'backToCraft' : E.S.world ? 'backToCaravan' : 'backToHero')}</button></main>${sheet}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
    document.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => { E.BOOK_OPEN[b.dataset.bk] = !E.BOOK_OPEN[b.dataset.bk]; recipesView(); });
    document.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { CR_SHEET = b.dataset.br; recipesView(); });
    document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { CR_RUMOUR = b.dataset.rm; recipesView(); });
    bindSheet(() => { CR_SHEET = null; CR_RUMOUR = null; recipesView(); });
    const rc = $('#rmclose'); if (rc) rc.onclick = () => { CR_RUMOUR = null; recipesView(); };
    const mk = $('#crmake'); if (mk) mk.onclick = () => { const r = CR_SHEET; CR_SHEET = null; CR_ST = stationOf(CR().recipes[r].craft); CR_MAKE = r; CR_RES = null; CR_MSG = ''; E.VIEW = 'craft'; craftView(); };
    const gt = $('#crgoto'); if (gt) gt.onclick = () => { const r = CR_SHEET; CR_SHEET = null; CR_ST = stationOf(CR().recipes[r].craft); openCraft(); };
    $('#bkback').onclick = () => { CR_SHEET = null; if (E.CR_FROM === 'craft') { E.VIEW = 'craft'; craftView(); } else { E.heroTab = E.S.world ? 'caravan' : 'mats'; openView('hero'); } };
    bindChrome();
  }

  // ---------- hero: materials bag ----------
  function matsTab() {
    ensureCraft(E.S);
    const cells = [];
    Object.keys(E.S.mats).forEach(m => { let left = E.S.mats[m]; while (left > 0) { const n = Math.min(left, CR().bag.stack); cells.push([m, n]); left -= n; } });
    const grid = Array.from({ length: Math.max(CR().bag.slots, cells.length) }, (_, i) => { const c = cells[i];
      if (!c) return `<span class="pcell empty" aria-hidden="true"></span>`;
      const [m, n] = c, key = 'mat:' + m, sel = E.SEL === key, col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
      const src = (window.IMAGES || {})[CR().mats[m].img];
      return `<button class="pcell" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(mname(m))} ×${n}" style="border:1.5px solid ${col};box-shadow:inset 0 0 12px ${col}40${sel ? ';outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${src ? `<img src="${esc(src)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(CR().mats[m].icon, 24, '#EDE3CC')}${n > 1 ? `<span class="pqty">${n}</span>` : ''}</button>`; }).join('');
    let tip = '';
    if (E.SEL && E.SEL.startsWith('mat:')) { const m = E.SEL.slice(4);
      tip = tipCard(infoText('mat:' + m), mname(m)); }
    const used = bagSlots(E.S);
    return `<div style="display:flex;align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:5px;font-family:var(--sc);font-weight:700;font-size:12px;color:#E0C48A">${ico('bag', 14, '#E0C48A')}${ui('bagCap', { a: used, b: CR().bag.slots })}</span><span class="bar" style="height:6px"><span style="width:${Math.min(100, used / CR().bag.slots * 100)}%;background:#A9894E"></span></span></div>
    <div style="position:relative"><div class="pgrid">${grid}</div>${tip}</div>
    ${Object.keys(E.S.mats).length ? '' : `<p class="empty-note">${ui('matsLater')}</p>`}
    <button class="btn-dark" id="openbook" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button>`;
  }

  return {
    openCraft, cooked, craftTest, craftView, recipesView, matsTab, bindSheet
  };
};

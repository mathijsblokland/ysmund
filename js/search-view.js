// Search parties v2, the screens (design "Ysmund: zoektochten en pakhuis", V2 · Zoektochten). The rules stand in
// js/caravan-rules.js, the numbers in data/expeditions.js.
//
// S1 · Plan the search: a sheet over the Search Parties page (story: go '@search'). How long, who goes, a party ledger
//      with what they bring, the odds in words, what they might find and the wage purse, and a gold button.
// S2 · Out searching: a card per party above your crew in Caravan → Crew, with a bar for the search and the waiting.
// S2b · Send wages: a sheet from that card. A courier takes the coin to them, from any town.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).searchView = function (E) {
  const { H, ui, esc, $, W, save, render, go } = E;
  const X = () => window.EXPED;
  const day = () => E.S.time ? E.S.time.day : 1;
  const town = p => W().places[p].name;
  const names = l => l.map(m => m.name).join(` ${ui('and')} `);
  const pic = m => (window.IMAGES || {})['portrait_' + m.id] || (m.face && (window.IMAGES || {})[m.face]);
  const face = (m, cls) => `<span class="${cls}">${pic(m) ? `<img src="${esc(pic(m))}" alt="">` : `<b>${esc(m.name.charAt(0))}</b>`}</span>`;
  const matName = k => ((window.LANG.en.mats || {})[k] || [k])[0];
  const uniq = l => l.filter((x, i) => l.indexOf(x) === i);

  // ---------- S1 · plan the search ----------
  let PLAN = null;
  function openSearch(id) {
    const here = H.present(E.S), site = X().sites[id];
    const fits = here.filter(m => site.roles.includes(m.role));
    PLAN = { id, len: 'long', wait: 2, pick: Object.fromEntries((fits.length ? fits : here.slice(0, 1)).map(m => [m.id, true])) };
    drawPlan();
  }
  const closePlan = () => { PLAN = null; const o = $('#explan'); if (o) o.remove(); };
  // What someone brings to this search: their role's help, if it suits the place, else a pair of hands.
  const brings = (m, site) => site.roles.includes(m.role) || ['guard', 'gatherer'].includes(m.role) ? ui('bring_' + m.role) : ui('bringHands');
  function odds(c, len) {
    const k = c >= 100 ? 'oddsSure' : c >= 75 ? 'oddsGood' : c >= 50 ? 'oddsFair' : c > 0 ? 'oddsPoor' : 'oddsNone';
    return ui(k) + (len === 'deep' && X().lengths.deep.hurt ? '. ' + ui('oddsHurt') : '');
  }
  function planBody() {
    const S = E.S, P = PLAN, site = X().sites[P.id], here = H.present(S), who = here.filter(m => P.pick[m.id]), ids = who.map(m => m.id);
    const Ls = X().lengths, L = Ls[P.len], back = day() + L.days, per = who.length ? H.partyCost(S, P.id, ids, P.len, 0) / L.days : 0;
    const search = who.length ? H.partyCost(S, P.id, ids, P.len, 0) : 0, total = who.length ? H.partyCost(S, P.id, ids, P.len, P.wait) : 0, waiting = total - search;
    const common = uniq(site.common).slice(0, 2).map(k => matName(k).toLowerCase()).join(` ${ui('and')} `);
    const finds = ui('mightFind_' + P.len, { c: common });
    const can = who.length && S.gold >= total;
    const open = H.lengthsOpen(), lens = open.map(k => `<button type="button" data-exlen="${k}" aria-pressed="${k === P.len}" class="${k === P.len ? 'on' : ''}"><b>${esc(ui('len_' + k))}</b><small>${esc(ui('nDays', { n: Ls[k].days }))}</small></button>`).join('');
    const crew = here.map(m => { const on = !!P.pick[m.id], good = site.roles.includes(m.role) || ['guard', 'gatherer'].includes(m.role);
      return `<button type="button" data-expick="${esc(m.id)}" aria-pressed="${on}" class="${on ? 'on' : ''}" aria-label="${esc(m.name)}, ${esc(H.roleName(m.role))}, ${esc(ui(on ? 'goingW' : 'stayingW'))}">
        <span class="exface">${face(m, 'exring')}${on ? `<span class="excheck" aria-hidden="true">${ico('check', 13, '#FFF8EA', 2.6)}</span>` : ''}</span>
        <span class="exname">${esc(m.name)}</span><span class="lab">${esc(H.roleName(m.role))}</span><span class="exgive ${on && good ? 'good' : ''}">${esc(brings(m, site))}</span></button>`; }).join('');
    const row = (k, v, extra) => `<div class="exrow"><span class="exk">${esc(ui(k))}</span><span class="exv">${v}</span>${extra || ''}</div>`;
    const stepper = `<span class="exstep"><button type="button" class="btn-paper" id="exless" aria-label="${esc(ui('fewerDays'))}" ${P.wait ? '' : 'disabled'}>${ico('minus', 13, '#2B2118', 2.2)}</button><button type="button" class="btn-paper" id="exmore" aria-label="${esc(ui('moreDays'))}" ${P.wait < X().maxWait ? '' : 'disabled'}>${ico('plus', 13, '#2B2118', 2.2)}</button></span>`;
    const bring = who.length ? uniq(who.map(m => brings(m, site))).concat(who.length > 1 ? [ui('bringHands')] : []).join(', ') : '—';
    return `<div><span class="lab" style="color:#8A5A1A">${esc(ui('planFrom', { p: town(site.from) }))}</span><h2 class="exh">${esc(H.siteName(P.id))}</h2></div>
      <div role="group" aria-label="${esc(ui('howLong'))}" class="exlens" style="grid-template-columns:repeat(${open.length},minmax(0,1fr))">${lens}</div>
      ${here.length ? `<div role="group" aria-label="${esc(ui('whoGoes'))}" class="excrew">${crew}</div>` : ''}
      <div class="exledger"><div class="exlhead">${ico('quill', 17, '#8A5A1A')}<span>${esc(ui('partyLedger'))}</span></div>
        ${row('ledParty', esc(who.length ? `${names(who)} · ${ui('nADay', { n: Math.ceil(per) })}` : ui('nobodyYet')))}
        ${row('ledBring', esc(bring))}
        ${row('ledSearch', esc(ui('searchLine', { n: L.days, d: back })))}
        ${row('ledWait', esc(P.wait ? ui('waitLine', { n: P.wait, d: back + P.wait }) : ui('waitNone', { d: back })), stepper)}
        ${row('ledOdds', esc(who.length ? odds(H.partyChance(S, P.id, ids), P.len) : '—'))}
        ${row('ledFind', esc(finds))}
        <div class="exrow extot"><span class="exk">${esc(ui('ledPurse'))}</span><span class="exv exsum">${esc(who.length ? ui('purseSum', { a: search, b: waiting }) : '')}</span><b class="exgold">${ico('coin', 18, '#8A5A1A', 1.8)}${total}</b></div></div>
      <button type="button" class="btn-gold" id="exsend" ${can ? '' : 'disabled style="opacity:0.55"'}>${ico('flag', 18, '#1B1208', 2)}${esc(!who.length ? ui('pickWhoGoes') : S.gold < total ? ui('exNoWages') : ui('sendThemOut'))}<span class="btnprice">${ico('coin', 16, '#1B1208', 2)}${total}</span></button>
      <p class="exfoot">${esc(ui('purseNote'))}</p>`;
  }
  function drawPlan() {
    if (!PLAN) return;
    let o = $('#explan');
    if (!o) { o = document.createElement('div'); o.id = 'explan'; (document.querySelector('#app .screen') || $('#app')).appendChild(o); }
    const at = (o.querySelector('.csheetin') || {}).scrollTop || 0;
    o.innerHTML = E.sheet({ label: ui('exPlan', { s: H.siteName(PLAN.id) }), cls: 'exsheet', body: planBody() });
    o.querySelector('.csheetin').scrollTop = at;
    E.bindSheet(closePlan);
    o.querySelectorAll('[data-exlen]').forEach(b => b.onclick = () => { PLAN.len = b.dataset.exlen; drawPlan(); });
    o.querySelectorAll('[data-expick]').forEach(b => b.onclick = () => { const k = b.dataset.expick; PLAN.pick[k] = !PLAN.pick[k]; drawPlan(); });
    $('#exless').onclick = () => { PLAN.wait = Math.max(0, PLAN.wait - 1); drawPlan(); };
    $('#exmore').onclick = () => { PLAN.wait = Math.min(X().maxWait, PLAN.wait + 1); drawPlan(); };
    $('#exsend').onclick = () => {
      const S = E.S, P = PLAN, who = H.present(S).filter(m => P.pick[m.id]);
      if (!H.sendParty(S, P.id, who.map(m => m.id), P.len, P.wait)) return;
      const p = H.partyOf(S, P.id);
      closePlan(); S.notes = S.notes || [];
      S.notes.push(`<p>${esc(ui('exGone', { n: names(who), s: H.siteName(P.id), p: town(p.from), d: p.back }))}</p>`);
      save(); render();
    };
  }

  // ---------- S2 · out searching, on Caravan → Crew ----------
  const bar = (P, d) => { const span = Math.max(1, P.until - P.out), a = (P.back - P.out) / span * 100, t = Math.max(0, Math.min(100, (d - P.out) / span * 100));
    return `<div class="exbar" aria-hidden="true"><span class="a" style="width:${a}%"></span><span class="b" style="left:calc(${a}% + 2px);width:calc(${100 - a}% - 2px)"></span><i style="left:calc(${t}% - 5px)"></i></div>`; };
  function partyCard(id) {
    const S = E.S, P = H.partyOf(S, id), who = H.partyAt(S, id), d = day(); if (!P || !who.length) return '';
    const searching = d < P.back, unpaid = d > P.until, low = !searching && P.until - d <= 1;
    const chip = searching ? ['chsearch', 'searchingW'] : unpaid ? ['chunpaid', 'unpaidW'] : ['chwait', 'waitingW'];
    const left = Math.max(0, Math.floor(P.per * Math.max(0, P.until - Math.max(d, P.back))));
    const line = searching ? [ui('searchingUntil', { d: P.back }), ui('thenWaiting', { d: P.until })] : unpaid ? [ui('backSince', { d: P.back }), ui('purseEmptySince', { d: P.until })] : [ui('backSince', { d: P.back }), low ? ui('purseEmptySoon') : ui('waitingUntil', { d: P.until })];
    const stat = (k, v) => `<div class="exstat"><span class="lab">${esc(k)}</span><span>${esc(v)}</span></div>`;
    return `<div class="cvcard expcard ${unpaid || low ? 'warn' : ''}">
      <div class="exptop"><span class="expfaces">${who.map(m => face(m, 'exring')).join('')}</span><span class="expwho"><span>${esc(names(who))}</span><small>${esc(H.siteName(id))} · ${esc(ui('fromTown', { p: town(P.from) }))}</small></span><span class="chip ${chip[0]}"><span class="ct">${esc(ui(chip[1]))}</span></span></div>
      ${bar(P, d)}
      <div class="expline"><span>${esc(line[0])}</span><span class="${unpaid || low ? 'hot' : ''}">${esc(line[1])}</span></div>
      <div class="expstats">${stat(ui('backInTown', { p: town(P.from) }), ui('dayN', { n: P.back }))}${stat(ui('ledPurse'), unpaid ? ui('purseEmpty') : ui('nCrownsLeft', { n: left }))}</div>
      ${searching ? '' : `<button type="button" class="btn-line expwage" data-sel="wages:${esc(id)}">${ico('coin', 16, '#F2C46E')}${esc(ui('sendWagesTo', { p: town(P.from) }))}</button>`}
    </div>`;
  }
  function partyCards() {
    const ids = Object.keys(E.S.parties || {}).filter(id => H.partyAt(E.S, id).length); if (!ids.length) return '';
    return E.section(ui('outSearching'), ids.map(partyCard).join(''), `<span style="font-size:12px;color:#9FB0BC">${esc(ui('paidFromPurse'))}</span>`);
  }

  // ---------- S2b · send wages ----------
  let WDAYS = 4;
  function wageSheet(id) {
    const S = E.S, P = H.partyOf(S, id), who = H.partyAt(S, id); if (!P) return '';
    const cost = H.wageCost(S, id, WDAYS), wages = cost - X().courier, from = Math.max(P.until, day());
    return E.sheet({ label: ui('sendWagesTo', { p: town(P.from) }), cls: 'exsheet', body: `
      <div class="exwhead">${who.slice(0, 2).map(m => face(m, 'exring')).join('')}<div><span class="lab" style="color:#8A5A1A">${esc(ui('courierTo', { p: town(P.from) }))}</span><h2 class="exh">${esc(ui('sendWagesW'))}</h2></div></div>
      <p class="exsoft">${esc(ui('courierText'))}</p>
      <div class="strent"><span class="strentl"><span>${esc(ui('moreDaysWait'))}</span><small>${esc(ui('theyWaitUntil', { d: from + WDAYS }))}</small></span>
        <button type="button" class="btn-paper" id="wgless" aria-label="${esc(ui('fewerDays'))}" ${WDAYS > 1 ? '' : 'disabled'}>${ico('minus', 14, '#2B2118', 2.2)}</button><span class="strentn">${WDAYS}</span><button type="button" class="btn-paper" id="wgmore" aria-label="${esc(ui('moreDays'))}" ${WDAYS < X().maxWait ? '' : 'disabled'}>${ico('plus', 14, '#2B2118', 2.2)}</button></div>
      <div class="stsum"><span><span>${esc(ui('daysOfWages', { n: WDAYS }))}</span><b>${wages}</b></span><span><span>${esc(ui('theCourier'))}</span><b>${X().courier}</b></span><span class="sttot"><span>${esc(ui('youPay'))}</span><b>${ico('coin', 15, '#8A5A1A', 1.8)}${cost}</b></span></div>
      <button type="button" class="btn-gold" id="wgsend" ${S.gold >= cost ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208', 2)}${esc(S.gold >= cost ? ui('sendTheWages') : ui('notEnoughGold', { n: cost }))}<span class="btnprice">${ico('coin', 16, '#1B1208', 2)}${cost}</span></button>
      <p class="exfoot">${esc(ui('courierNote'))}</p>` });
  }
  function bindWages(redraw) {
    if (!E.SEL || !E.SEL.startsWith('wages:')) { WDAYS = 4; return; }
    const id = E.SEL.slice(6);
    const l = $('#wgless'); if (l) l.onclick = () => { WDAYS = Math.max(1, WDAYS - 1); redraw(); };
    const m = $('#wgmore'); if (m) m.onclick = () => { WDAYS = Math.min(X().maxWait, WDAYS + 1); redraw(); };
    const s = $('#wgsend'); if (s) s.onclick = () => { const paid = H.sendWages(E.S, id, WDAYS); if (!paid) return; E.PACKMSG = ui('wagesSent', { n: paid, p: town(H.partyOf(E.S, id).from) }); E.SEL = null; WDAYS = 4; save(); redraw(); };
  }

  // The @search stop in a story choice: the Search Parties page stays, the plan comes over it.
  function searchStop() { go('w_exped'); if (E.S.exSite) openSearch(E.S.exSite); }

  return { openSearch, searchStop, partyCards, wageSheet, bindWages };
};

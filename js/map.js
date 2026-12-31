// The map of the open world: travelling, the threats you can fight on purpose, and moving the map with your fingers.
// The places and roads stand in data/world.js, the threats in data/threats.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).map = function (E) {
  const { ensureTrade, ensureCraft, save, go, W, passive, deadlyRoad, esc, ui, condLossAhead, renderInter, passTime,
    ensureCaravan, CV, crewWith, drawEvent, roadFinds, PHASES, crewTravel, rideCart, cartRoad, meetEvent, checkGoals, backToStep, T, gname, chapter,
    slot, goldBtn, $, screen, hud, coach, nav, openView, bindSel, bindChrome, today, mname, L, threat, ename } = E;

  // ---------- the open world: map and travel ----------
  // Between chapters you travel the Rimewild. Places and roads live in data/world.js.
  // Chapter 1 ends with "Set out for Greyhold", so that is where you arrive, two days later (WORLD.start), and the days go on. A hero whose
  // story has ended (S.passed) starts in Ysmund, where it happened.
  function enterWorld() {
    const S = E.S;
    const start = S.passed ? { place: 'ysmund', day: 1 } : window.WORLD.start;
    // The days of chapter 1 go on: start.day is the day you arrive, counted from the last day of chapter 1 (day 1 = that day).
    // So what still ailed you (condUntil) keeps its own day.
    S.world = true; S.act = 4; S.time = { day: (S.day || 1) + start.day - 1, phase: 0 }; S.place = start.place;
    S.known = Object.assign({}, window.WORLD.startKnown);
    window.CHAPTERS.world.init(S);
    ensureTrade(S); ensureCraft(S);
    if (start.text) S.arrival = `<p>${start.text}</p>`;
    E.RESUME = null; E.VIEW = 'story'; save();
    go(window.WORLD.places[S.place].hub);
  }
  function knownRoutes() { const S = E.S; return W().routes.concat(S.extraRoutes || []).filter(r => S.known[r.a] && S.known[r.b]); }
  // Shortest way by days over roads you know.
  function findRoute(from, to) {
    const S = E.S;
    const dist = { [from]: 0 }, prev = {}, todo = new Set(Object.keys(S.known));
    while (todo.size) {
      let u = null; todo.forEach(p => { if (dist[p] != null && (u === null || dist[p] < dist[u])) u = p; });
      if (u === null) break; todo.delete(u); if (u === to) break;
      knownRoutes().filter(r => r.a === u || r.b === u).forEach(r => { const v = r.a === u ? r.b : r.a; const d = dist[u] + r.days; if (dist[v] == null || d < dist[v]) { dist[v] = d; prev[v] = { from: u, r }; } });
    }
    if (dist[to] == null) return null;
    const legs = []; for (let p = to; p !== from; p = prev[p].from) legs.unshift(prev[p].r);
    // Pathfinder: a day less, never less than one. Secret Roads: one step safer.
    const coast = legs.some(l => l.days > 1 && [l.a, l.b].includes('ysmund') && [l.a, l.b].includes('saltmere'));   // Sea Legs: the road along the sea
    return { days: Math.max(1, dist[to] - (S.perks ? (passive(S, 'fastRoad') || 0) + (coast ? passive(S, 'coastRoad') || 0 : 0) : 0)), legs, danger: Math.max(0, Math.max(...legs.map(l => l.danger)) - (passive(S, 'safeRoad') || 0)) };
  }
  const DANGER = ['low', 'moderate', 'high'];
  function travel(to) {
    const S = E.S;
    const route = findRoute(S.place, to); if (!route) return;
    if (deadlyRoad(route.days)) { S.inter = `<p><b>${esc(ui('noTravelDeath'))}</b></p><p>${esc(ui('noTravelHow', { n: condLossAhead(route.days), h: S.hp }))}</p>`; S.interChanges = []; E.VIEW = 'story'; return renderInter(() => { E.VIEW = 'map'; mapView(); }); }
    const night = S.time.phase >= 2;
    const from = S.place;
    passTime(S, route.days * 4);
    S.place = to; S.pendingCity = true; S.known[to] = 1;
    S.stats = S.stats || {}; S.stats.journeys = (S.stats.journeys || 0) + 1; S.stats.roadDays = (S.stats.roadDays || 0) + route.days;
    ensureCaravan(S);
    const less = Object.keys(CV().eventLess).reduce((n, r) => n + (crewWith(S, r) ? CV().eventLess[r] : 0), 0);
    const chance = [0.35, 0.6, 0.85][route.danger] + (night && !crewWith(S, 'scout') && !passive(S, 'nightRoad') ? 0.25 : 0) - less - (passive(S, 'roadSafe') || 0);
    // At night the deck of the night comes first. Then the deck of this road or the one of every road: the one with more events has
    // more chance, so that you see both.
    const size = d => ((chapter().decks || {})[d] || []).length, own = [...new Set([...route.legs.map(l => l.deck).filter(Boolean), 'road'])].map(d => [Math.random() ** (1 / Math.max(1, size(d))), d]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    const decks = [...(night ? ['night'] : []), ...own];
    // The cart wears; a cart that breaks down is what happens on this road.
    const ride = rideCart(route, night);
    let ev = ride.broke ? meetEvent('wv_rd_breakdown', W().places[to].hub) : null;
    if (!ev && Math.random() < chance) for (const d of decks) { ev = drawEvent(d, W().places[to].hub); if (ev) break; }
    E.VIEW = 'story'; E.SEL = null;
    S.scene = 'w_travel'; S.lastCheck = null; S.interChanges = [];
    const found = S.flags.craft_open ? roadFinds(route.legs) : '';
    S.inter = ui(night ? 'travelNight' : 'travelDay', { a: W().places[from].name, b: W().places[to].name, n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord'), p: ui('ph_' + PHASES[S.time.phase]).toLowerCase() });
    if (found) S.inter += ' ' + ui('foundOnRoad', { g: found });
    if (ride.note) S.inter += ' ' + ride.note;
    const crewNews = crewTravel(route.days, to); if (crewNews) S.inter += ' ' + crewNews;
    checkGoals();
    // A road event happens on the road, so it comes first; the travel log waits until you arrive (render: S.arrival).
    if (ev) { S.arrival = `<p>${S.inter}</p>`; S.inter = null; save(); return go(ev); }
    S.step = { home: true }; save(); backToStep();
  }
  // What you know about a place's market: the prices you saw there last, and deliveries due there.
  function mapTrade(id, sp) {
    const S = E.S;
    const desc = `<p style="position:relative;margin:0;font-size:15px;line-height:1.5;color:#3A2C1E">${esc(sp.desc)}</p>`;
    const chipS = 'padding:5px 9px;border-radius:8px;background:rgba(214,196,158,0.5);border:1px solid rgba(140,105,55,0.28);font-size:14px;color:#2B2118';
    const lab = t => `<span class="lab" style="font-size:11px;color:#8A5A1A">${t}</span>`;
    const M = window.TRADE && T().markets[id];
    if (!M) return desc + (sp.goods && sp.goods.length ? `<div style="position:relative;display:flex;flex-direction:column;gap:6px">${lab(ui('knownFor'))}<div style="display:flex;gap:6px;flex-wrap:wrap">${sp.goods.map(g => `<span style="${chipS}">${esc(g)}</span>`).join('')}</div></div>` : '');
    ensureTrade(S);
    const seen = S.seen[id], jobs = S.cart.orders.filter(o => o.to === id);
    const line = (label, items) => `<div style="position:relative;display:flex;gap:8px;align-items:baseline"><span style="flex-shrink:0;width:92px;white-space:nowrap">${lab(label)}</span><span style="font-size:14.5px;line-height:1.35;color:#2B2118">${items}</span></div>`;
    const coin = n => `<span style="white-space:nowrap">${icoIn('coin', 13, '#8A5A1A')}<b>${n}</b></span>`;
    const jobsHtml = jobs.length ? line(ui('ordersHere'), jobs.map(o => `${esc(ui('jobShort', { n: o.qty, g: gname(o.good), d: o.due }))} · ${coin(o.pay)}`).join('<br>')) : '';
    // Before you have traded here: the description and what the place is known for. After: the prices you saw.
    if (!seen) return desc + line(ui('knownFor'), esc(Object.keys(M.makes).map(gname).join(' · '))) + jobsHtml;
    const pr = (g, v) => `<span style="white-space:nowrap">${esc(gname(g))} ${coin(v)}</span>`;
    const pays = Object.keys(seen.p).filter(g => M.makes[g] == null).sort((a, b) => seen.p[b].sell - seen.p[a].sell).slice(0, 3);
    return `<span class="lab" style="position:relative;font-size:11px;color:#6A5440">${icoIn('coin', 12, '#6A5440')}${ui('pricesFrom', { n: seen.day })}</span>`
      + line(ui('theySell'), Object.keys(M.makes).map(g => pr(g, seen.p[g].buy)).join(' · ')) + line(ui('theyPay'), pays.map(g => pr(g, seen.p[g].sell)).join(' · ')) + jobsHtml;
  }
  // A spot on the map in CSS: the place on the 390 × 520 sheet times the zoom (--s), and then dx, dy real pixels aside.
  const onMap = (x, y, dx, dy) => `left:calc(var(--s,1)*${Math.round(x * 10) / 10}px + ${dx || 0}px);top:calc(var(--s,1)*${Math.round(y * 10) / 10}px + ${dy || 0}px)`;
  function mapView() {
    const S = E.S;
    E.SCREEN = 'map';
    E.VIEW = 'map';
    const P = W().places;
    const ids = Object.keys(P).filter(id => S.known[id] || P[id].rumour && P[id].rumour(S));
    const TH = chapter().threats || {}, thIds = Object.keys(TH).filter(id => S.known[TH[id].near]);
    const thSel = E.SEL && E.SEL.startsWith('threat:') && thIds.includes(E.SEL.slice(7)) ? E.SEL.slice(7) : null;
    if (!thSel && (!E.SEL || !E.SEL.startsWith('place:'))) E.SEL = 'place:' + S.place;
    const selId = thSel ? '' : E.SEL.slice(6), sp = P[selId] || P[S.place];
    const days = [];
    const lines = knownRoutes().map(r => { const a = P[r.a], b = P[r.b], on = r.a === S.place || r.b === S.place;
      const mx = (a.x + b.x) / 2 + (a.y - b.y) * 0.12, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.12;
      days.push(`<span class="mday ${on ? 'on' : ''}" style="${onMap(0.25 * a.x + 0.5 * mx + 0.25 * b.x, 0.25 * a.y + 0.5 * my + 0.25 * b.y)}">${icoIn(r.sea ? 'compass' : 'clock', 11, on ? '#1B1208' : '#C9D6DE')}${r.days === 1 ? ui('oneDayW') : ui('daysN', { n: r.days })}</span>`);
      return `<path d="M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" stroke="${on ? '#E0A040' : '#C9D6DE'}" stroke-opacity="${on ? 1 : 0.45}" stroke-width="${on ? 4 : 3}" stroke-dasharray="1 9" stroke-linecap="round" fill="none"></path>`; }).join('');
    // Crew on a search party come back to the place they left from, and wait for you there.
    ensureCaravan(S);
    const out = S.crew.filter(m => m.away), partyHome = {};
    out.forEach(m => { partyHome[m.away.from] = true; });
    const pins = ids.map(id => { const p = P[id], sel = id === selId, here = id === S.place, known = !!S.known[id], left = p.x > 250;
      const vig = known ? `<span class="mvig">${slot('place_' + id, 'position:absolute;inset:0;border-radius:50%;padding:4px;font-size:8.5px;line-height:1.15', p.name)}</span>` : '';
      return `<button class="mpin" data-sel="place:${id}" aria-pressed="${sel}" aria-label="${esc(p.name)}" style="${onMap(p.x, p.y, left ? -138 : -22, -22)};flex-direction:${left ? 'row-reverse' : 'row'};transform-origin:${left ? 138 : 22}px 22px"><span class="mring" style="${sel ? 'background:radial-gradient(circle,rgba(242,196,110,0.55) 0%,rgba(242,196,110,0) 70%)' : ''}">${vig}${partyHome[id] ? `<span class="mparty" title="${esc(ui('partyPin'))}">${ico('party', 12, '#EAF6F5', 2)}</span>` : ''}<span class="mdot" style="width:${sel ? 24 : 20}px;height:${sel ? 24 : 20}px;background:${known ? p.colour : 'rgba(12,17,23,0.6)'};border:${known ? '3px solid #0E131A' : '2px dashed #E7ECEF'};box-shadow:${sel ? '0 0 0 2px #F3EBDA' : '0 0 0 1px rgba(201,154,74,0.6),0 2px 6px rgba(0,0,0,0.6)'}"></span></span><span class="mlabel" style="${sel ? 'color:#1B1208;background:#F2C46E' : ''}">${esc(p.name)}${here ? `<span class="mherepin" title="${esc(ui('youAreHere'))}">${ico('pin', 14, '#1B1208', 2.2)}</span>` : ''}</span></button>`; }).join('');
    const allPins = pins + threatPins(thIds, thSel);
    const route = selId !== S.place && S.known[selId] ? findRoute(S.place, selId) : null;
    const travelTxt = selId === S.place ? ui('youAreHere') : route ? (route.days === 1 ? ui('oneDayW') : ui('daysN', { n: route.days })) : ui('unknownW');
    const dangerTxt = selId === S.place ? '—' : route ? ui('danger_' + DANGER[route.danger]) : '?';
    let via = '';
    if (route && route.legs.length > 1) { let cur = S.place; const stops = []; route.legs.slice(0, -1).forEach(l => { cur = l.a === cur ? l.b : l.a; stops.push(P[cur].name); }); via = `<span style="position:relative;font-size:13px;color:#6A5440;font-style:italic">${ui('via', { p: stops.join(', ') })}</span>`; }
    const deadly = route && deadlyRoad(route.days);
    const cta = selId === S.place ? goldBtn(ui('enterX', { p: sp.name }), 'mapgo', 'arrow') : deadly ? `<span class="deathnote">${icoIn('drop', 14, '#8E3524')}${esc(ui('noTravelHow', { n: condLossAhead(route.days), h: S.hp }))}</span><button class="btn-gold" id="mapgo" disabled style="opacity:0.55">${esc(ui('noTravelShort'))}</button>` : route ? goldBtn(ui('travelN', { n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord') }), 'mapgo', 'map') : `<button class="btn-gold" disabled style="opacity:0.55">${ui('askAround')}</button>`;
    const back = Math.min(...out.map(m => m.away.back));
    const partyNote = !out.length ? '' : `<span class="partynote" style="position:relative;display:flex;gap:7px;align-items:flex-start;padding:8px 10px;border-radius:8px;background:rgba(127,192,193,0.18);border:1px solid rgba(46,101,102,0.35);font-size:13.5px;line-height:1.4;color:#1F4A4D">${icoIn('party', 15, '#2E6566')}<span>${ui(out.length > 1 ? 'partyAwayN' : 'partyAway1', { n: out.map(m => m.name).join(` ${ui('and')} `), p: P[out[0].away.from].name, d: back })}${route && selId !== out[0].away.from ? ' ' + ui('partyLeave', { p: P[out[0].away.from].name }) : ''}</span></span>`;
    const nightNote = route && S.time.phase >= 2 && !passive(S, 'nightRoad') && !crewWith(S, 'scout') ? `<span style="position:relative;font-size:13px;color:#8E3524">${icoIn('moon', 13, '#8E3524')}${ui('nightRoad')}</span>` : '';
    // What this road does to your cart, before you go.
    const wear = route && !deadly ? cartRoad(S, route, S.time.phase >= 2) : null, risky = wear && (wear.risk || wear.dmg);
    const cartNote = !wear || (!wear.cost && !wear.dmg) ? '' : `<span class="cartnote" style="position:relative;font-size:13px;color:${risky ? '#8E3524' : '#6A5440'}">${icoIn('cart', 13, risky ? '#8E3524' : '#6A5440')}${esc(wear.dmg ? ui('roadDamaged') : ui('roadWear', { a: wear.hp, b: wear.left, m: wear.tough }) + (wear.heavy ? ' ' + ui('roadHeavy') : '') + (wear.risk >= 1 ? ' ' + ui('roadBreaks') : wear.risk ? ' ' + ui('roadRisk', { n: Math.round(wear.risk * 100) }) : ''))}</span>`;
    const placeSheet = thSel ? '' : `<div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:12px"><div style="display:flex;flex-direction:column;gap:3px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(sp.kind)}</span><h1 class="h1" style="font-size:26px;color:#231A12">${esc(sp.name)}</h1></div>
            <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:var(--sc);font-weight:700;font-size:12px;color:#5A4632"><span style="display:flex;align-items:center;gap:4px">${ico('clock', 14, '#8A5A1A')}${travelTxt}</span><span style="display:flex;align-items:center;gap:4px">${ico('swords', 14, '#8A5A1A')}${dangerTxt}</span></div></div>
          ${mapTrade(selId, sp)}${via}${nightNote}${cartNote}${partyNote}
          <div style="position:relative">${cta}</div>`;
    const th = thSel ? threatSheet(thSel) : null;
    $('#app').innerHTML = screen(`${hud('solid')}${coach('map') ? `<div style="padding:8px 16px 0">${coach('map')}</div>` : ''}<div class="mapwrap">
        <div class="mlayer" id="mlayer"><div id="mterrain" class="mterrain"></div>${window.MAP_ART ? MAP_ART.overlay(S.known) : ''}
          <svg class="mover" viewBox="0 0 390 520" aria-hidden="true">${lines.replace(/stroke-width="(\d)"/g, 'stroke-width="$1" vector-effect="non-scaling-stroke"')}</svg>
          <div class="mpins">${days.join('')}${allPins}</div></div>
        <div style="position:absolute;inset:0;box-shadow:inset 0 0 120px rgba(8,11,15,0.75);pointer-events:none"></div>
        <div class="mzoom"><button id="mzin" class="mzbtn" aria-label="${ui('zoomIn')}">${ico('plus', 20, '#F3EBDA')}</button>
          <div class="mzlvls" role="group" aria-label="${ui('zoomLevel')}">${['detail', 'roads', 'world'].map(l => `<button class="mzlvl" data-zl="${l}" aria-pressed="false">${ui('zoom_' + l)}</button>`).join('')}</div>
          <button id="mzout" class="mzbtn" aria-label="${ui('zoomOut')}">${ico('minus', 20, '#F3EBDA')}</button>
          <button id="mzhome" class="mzbtn mzhome" aria-label="${ui('zoomHome')}">${ico('pin', 20, '#F2C46E')}</button></div></div>
      <section class="mapsheet"><div style="filter:drop-shadow(0 -10px 18px rgba(0,0,0,0.5))">${TORN}</div>
        <div style="position:relative;background:#EFE6D2;color:#2B2118;padding:4px 20px 16px;box-shadow:inset 0 0 50px rgba(150,110,50,0.25);display:flex;flex-direction:column;gap:9px">${grain()}
          ${thSel ? th.html : placeSheet}</div></section>${nav()}`);
    const g = $('#mapgo'); if (g) g.onclick = () => { if (S.fight) return openView('story');   /* no walking out of a fight */ if (selId === S.place) { E.VIEW = 'story'; E.SEL = null; go(sp.hub); } else travel(selId); };
    if (window.MAP_ART) MAP_ART.mount($('#mterrain'));
    if (th) th.bind();
    bindSel(mapView); bindChrome(); bindMapGestures(thSel ? chapter().threats[thSel] : W().places[selId]);
  }

  // ---------- threats on the map: dens and camps to fight on purpose (data/threats.js) ----------
  const threatState = id => (E.S.threats || {})[id] || { n: 0, until: 0 };
  const threatQuiet = id => today(E.S) < threatState(id).until;
  function threatPins(ids, selTh) {
    return ids.map(id => { const t = chapter().threats[id], quiet = threatQuiet(id), sel = id === selTh, left = t.x > 250;
      return `<button class="mpin mthreat ${quiet ? 'quiet' : ''}" data-sel="threat:${id}" aria-pressed="${sel}" aria-label="${esc(t.name)}" style="${left ? onMap(t.x, t.y, 0, -18).replace(/^left:[^;]*/, `right:calc(var(--s,1)*${390 - t.x}px - 18px)`) : onMap(t.x, t.y, -18, -18)};flex-direction:${left ? 'row-reverse' : 'row'};transform-origin:${left ? 'calc(100% - 18px)' : '18px'} 18px"><span class="mthring ${sel ? 'on' : ''}">${ico(quiet ? 'check' : 'swords', 15, quiet ? '#9FB0BC' : '#FFE1D6', 2)}</span>${sel ? `<span class="mlabel" style="color:#1B1208;background:#F0A592">${esc(t.name)}</span>` : ''}</button>`; }).join('');
  }
  function threatSheet(id) {
    const S = E.S;
    const P = W().places, C = chapter(), t = C.threats[id], st = threatState(id), quiet = threatQuiet(id), here = S.place === t.near;
    const night = S.time.phase >= 2, wrongTime = t.night && !night;
    const foes = {}; t.enemies.forEach(e => foes[e] = (foes[e] || 0) + 1);
    const r = t.reward, rew = [r.gold ? `${r.gold} ${ui('crownsW').toLowerCase()}` : '', ...Object.keys(r.mats || {}).map(m => `${r.mats[m]} ${mname(m)}`), ...Object.keys(r.rep || {}).map(f => `+${r.rep[f]} ${L().ui.factions[f]}`)].filter(Boolean).join(' · ');
    const line = (label, v) => `<div style="position:relative;display:flex;gap:8px;align-items:baseline"><span class="lab" style="flex-shrink:0;width:92px;font-size:11px;color:#8A5A1A">${label}</span><span style="font-size:14.5px;line-height:1.35;color:#2B2118">${v}</span></div>`;
    const lvl = threat('th_' + id, t.near);      // the level you will really meet there
    const route = !here && S.known[t.near] ? findRoute(S.place, t.near) : null;
    const cta = quiet ? `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('threatQuiet', { d: st.until }))}</button>`
      : !here ? (route ? goldBtn(ui('threatTravel', { p: P[t.near].name, n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord') }), 'thgo', 'map') : `<button class="btn-gold" disabled style="opacity:0.55">${ui('askAround')}</button>`)
      : wrongTime ? `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('threatNight'))}</button>`
      : goldBtn(ui(t.time === 1 ? 'threatGo1' : 'threatGo', { n: t.time }), 'thgo', 'swords');
    const sheet = `<div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:12px"><div style="display:flex;flex-direction:column;gap:3px;min-width:0"><span class="lab" style="font-size:11px;color:#8E3524">${esc(t.kind)} · ${esc(ui('nearX', { p: P[t.near].name }))}</span><h1 class="h1" style="font-size:24px;color:#231A12">${esc(t.name)}</h1></div>
        <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:var(--sc);font-weight:700;font-size:12px;color:#5A4632"><span style="display:flex;align-items:center;gap:4px">${ico('swords', 14, '#8E3524')}${esc(ui('lvW'))} ${lvl}</span>${st.n ? `<span style="display:flex;align-items:center;gap:4px">${ico('check', 14, '#2E6566')}${esc(ui('threatWins', { n: st.n }))}</span>` : ''}</div></div>
      <p style="position:relative;margin:0;font-size:15px;line-height:1.5;color:#3A2C1E">${esc(t.desc)}</p>
      ${line(ui('threatFoes'), esc(Object.keys(foes).map(e => `${foes[e] > 1 ? foes[e] + ' × ' : ''}${ename(e)}`).join(', ')))}
      ${line(ui('threatReward'), esc(rew))}
      ${t.night ? `<span style="position:relative;font-size:13px;color:#8E3524">${icoIn('moon', 13, '#8E3524')}${esc(ui('threatOnlyNight'))}</span>` : ''}
      <div style="position:relative">${cta}</div>`;
    return { html: sheet, bind: () => { const g = $('#thgo'); if (g) g.onclick = () => { if (here) { E.VIEW = 'story'; E.SEL = null; go('w_th_' + id); } else travel(t.near); }; } };
  }

  // ---------- map: move with your fingers ----------
  // The map is a 390 × 520 sheet you can drag and pinch (1× to 3.5×, see data/mapterrain.js). Double-tap to put it back.
  // Names and pins keep their size while you zoom. From 'roads' the town pictures and travel days show, from 'detail' the drawings on the land.
  // The part under the place card counts as hidden, so you can always pull a place into view.
  let MAPT = { x: 0, y: 0, s: 1 }, MAP_DRAGGED = false, MAP_HOME = false;
  const ZM = () => (window.MAPART || {}).zoom || { min: 1, max: 2.5, roads: 1.5, detail: 2.2 };
  const mapLevel = () => MAPT.s >= ZM().detail ? 'detail' : MAPT.s >= ZM().roads ? 'roads' : 'world';
  function mapBox() {
    const wrap = $('.mapwrap'), sheet = $('.mapsheet'), r = wrap.getBoundingClientRect();
    const top = sheet ? sheet.getBoundingClientRect().top - r.top + 14 : r.height;
    return { r, w: r.width, vis: Math.max(120, Math.min(r.height, top || r.height)), base: r.width / 2 - 195 };
  }
  function clampMap(b) {
    const w = 390 * MAPT.s, h = 520 * MAPT.s, m = 40;
    const L = Math.max(Math.min(0, b.w - w) - m, Math.min(Math.max(0, b.w - w) + m, b.base + MAPT.x));
    MAPT.x = L - b.base;
    MAPT.y = Math.max(Math.min(0, b.vis - h) - m, Math.min(Math.max(0, b.vis - h) + m, MAPT.y));
  }
  function bindMapGestures(selId) {
    const S = E.S;
    const wrap = $('.mapwrap'), layer = $('#mlayer'); if (!wrap || !layer) return;
    // At rest the map has its real size (--s), so it is drawn sharp. While your fingers move it, that would be slow: then the
    // drawn map is scaled (live) and drawn again when you let go.
    let drawn = 1; const dot = n => { const r = window.devicePixelRatio || 1; return Math.round(n * r) / r; };
    const apply = live => { clampMap(mapBox());
      if (live) { const k = MAPT.s / drawn; layer.style.transform = `translate(${MAPT.x}px,${MAPT.y}px) scale(${k})`; layer.style.setProperty('--inv', String(1 / k)); }
      else { drawn = MAPT.s; layer.style.setProperty('--s', String(drawn)); layer.style.transform = `translate(${dot(MAPT.x)}px,${dot(MAPT.y)}px)`; }
      layer.classList.toggle('live', !!live);
      const lv = mapLevel(); wrap.classList.toggle('z-roads', lv !== 'world'); wrap.classList.toggle('z-detail', lv === 'detail');
      document.querySelectorAll('.mzlvl').forEach(b => { const on = b.dataset.zl === lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); };
    const zbtn = (id, f) => { const b = $(id); if (b) b.onclick = e => { e.stopPropagation(); const bx = mapBox(); start = { c: { x: bx.r.left + bx.w / 2, y: bx.r.top + bx.vis / 2 }, t: Object.assign({}, MAPT) }; zoomTo(Math.max(ZM().min, Math.min(ZM().max, MAPT.s * f)), start.c.x, start.c.y, start.c); apply(); }; };
    // Bring the chosen place into view when it is under the place card or off the edge.
    const p = typeof selId === 'string' ? W().places[selId] : selId, b = mapBox();
    if (p && b.w) {
      const py = p.y * MAPT.s + MAPT.y, px = b.base + p.x * MAPT.s + MAPT.x;
      if (py > b.vis - 50 || py < 40) MAPT.y = Math.round(b.vis / 2 - p.y * MAPT.s);
      if (px > b.w - 60 || px < 30) MAPT.x = Math.round(b.w / 2 - b.base - p.x * MAPT.s);
    }
    apply();
    const pts = new Map(); let start = null, moved = 0;
    const centre = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } : { x: a[0].x, y: a[0].y, d: 0 }; };
    const begin = () => { start = { c: centre(), t: Object.assign({}, MAPT) }; };
    const zoomTo = (s, fx, fy, from, c) => {           // keep the spot under the fingers under the fingers
      const bx = mapBox(); const ox = from.x - bx.r.left - bx.base, oy = from.y - bx.r.top;
      const cx = (ox - start.t.x) / start.t.s, cy = (oy - start.t.y) / start.t.s;
      MAPT.s = s; MAPT.x = fx - bx.r.left - bx.base - cx * s; MAPT.y = fy - bx.r.top - cy * s;
    };
    zbtn('#mzin', 1.5); zbtn('#mzout', 1 / 1.5);
    // Tap a level to jump to it; the pin takes you back to where you are, at the 'roads' level.
    const zoomCentre = (s, x, y) => { const bx = mapBox(); MAPT.s = s; MAPT.x = bx.w / 2 - bx.base - x * s; MAPT.y = bx.vis / 2 - y * s; apply(); };
    document.querySelectorAll('.mzlvl').forEach(b => { b.onclick = e => { e.stopPropagation(); const bx = mapBox(); const cx = (bx.w / 2 - bx.base - MAPT.x) / MAPT.s, cy = (bx.vis / 2 - MAPT.y) / MAPT.s;
      zoomCentre({ world: ZM().min, roads: ZM().roads, detail: ZM().detail }[b.dataset.zl], cx, cy); }; });
    const home = $('#mzhome'); if (home) home.onclick = e => { e.stopPropagation(); const p = W().places[S.place]; MAPT = { x: 0, y: 0, s: ZM().roads };
      if (E.SEL !== 'place:' + S.place) { E.SEL = 'place:' + S.place; MAP_HOME = true; return mapView(); } zoomCentre(MAPT.s, p.x, p.y); };
    if (MAP_HOME) { MAP_HOME = false; const p = W().places[S.place]; zoomCentre(MAPT.s, p.x, p.y); }
    wrap.onpointerdown = e => { if (e.target.closest('.mzoom')) return; MAP_DRAGGED = false; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; begin(); };
    wrap.onpointermove = e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = centre();
      const s = pts.size > 1 && start.c.d ? Math.max(ZM().min, Math.min(ZM().max, start.t.s * now.d / start.c.d)) : start.t.s;
      zoomTo(s, now.x, now.y, start.c);
      moved = Math.max(moved, Math.hypot(now.x - start.c.x, now.y - start.c.y));
      if (moved > 6 && !wrap.hasPointerCapture(e.pointerId)) try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
      apply(true);
    };
    const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (moved > 6) MAP_DRAGGED = true; if (pts.size) begin(); else apply(); };
    wrap.onpointerup = up; wrap.onpointercancel = up;
    if (wrap.__click) { wrap.removeEventListener('click', wrap.__click, true); wrap.removeEventListener('wheel', wrap.__wheel); }   // the page is reused
    wrap.__click = e => { if (MAP_DRAGGED) { MAP_DRAGGED = false; e.stopPropagation(); e.preventDefault(); } };
    wrap.addEventListener('click', wrap.__click, true);
    let rest = null;
    wrap.__wheel = e => { e.preventDefault(); clearTimeout(rest); rest = setTimeout(() => apply(), 150); start = { c: { x: e.clientX, y: e.clientY }, t: Object.assign({}, MAPT) };
      zoomTo(Math.max(ZM().min, Math.min(ZM().max, MAPT.s * Math.exp(-e.deltaY * 0.002))), e.clientX, e.clientY, start.c); apply(true); };
    wrap.addEventListener('wheel', wrap.__wheel, { passive: false });
    wrap.ondblclick = e => { if (e.target.closest('.mzoom')) return; MAPT = { x: 0, y: 0, s: 1 }; apply(); };
  }

  return { travel, mapView, enterWorld, findRoute };
};

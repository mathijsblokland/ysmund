// Your crew, the screens: looking someone over before you take them along, their tile on the Caravan tab, and the card
// behind that tile. The design: "Ysmund crew", 1 and 2. The rules stand in js/caravan-rules.js, the people in data/caravan.js.
//
// A choice with `meet` (a story choice with effect: { join: 'rurik' }, or someone at an inn) does not happen at once: it
// opens lookOver first. "Not now" changes nothing, so you can come back and ask again.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).crewView = function (E) {
  const { CV, H, L, ui, esc, $, W, sname, section, crewSkill, goalProgress, moodKey, roleName, siteName, wages, passive, render } = E;

  const MOOD = { content: ['#A9D6D2', '#3F7778', '#27615F'], restless: ['#F2C46E', '#B9791F', '#7A4E14'], unhappy: ['#F0A592', '#B04A34', '#8E3524'] };   // on dark, on paper, as text on paper
  // Their own portrait, or for someone from an inn the face that goes with their name. Without a picture their initial stands in its place.
  const pic = m => (window.IMAGES || {})['portrait_' + m.id] || (m.face && (window.IMAGES || {})[m.face]);
  // The pictures of people from inns have a wide empty edge; `inn` zooms in on them. Rurik, Lies and Aslak fill
  // their picture to the edge, so `story` gives them room instead (both in index.html).
  const face = (m, cls) => `<span class="crpic ${cls}${(window.IMAGES || {})['portrait_' + m.id] ? ' story' : ' inn'}">${pic(m) ? `<img src="${esc(pic(m))}" alt="">` : `<b>${esc(m.name.charAt(0))}</b>`}</span>`;
  const roleLine = m => `${esc(roleName(m.role))} · ${esc(ui('lvW'))} ${m.lv}`;
  const whoLine = m => (m.folk ? esc(L().races[m.folk].name) + ' · ' : '') + roleLine(m);   // where there is room: their folk too
  const seats = () => (CV().carts[E.S.cart.kind] || CV().carts.handcart).seats;
  const day = () => E.S.time ? E.S.time.day : 1;
  const count = (n, one, many) => ui(n === 1 ? one : many, { n });
  // What someone asks for a day; some talents make a crew cheaper.
  const perDay = n => Math.ceil(n * (1 - (passive(E.S, 'cheapCrew') || 0)));
  const bar = (part, cls) => `<span class="crbar ${cls || ''}"><span style="width:${Math.max(0, Math.min(100, part * 100))}%"></span></span>`;
  const moodBar = (m, paper) => { const max = CV().mood.max, c = MOOD[moodKey(m.mood)][paper ? 1 : 0];
    return `<span class="crmood" role="img" aria-label="${esc(ui('moodW'))}: ${m.mood} / ${max}">${Array.from({ length: max }, (_, i) => `<i style="${i < m.mood ? `background:${c}` : ''}"></i>`).join('')}</span>`; };

  // What each role brings: [icon, in bold, the rest, short for the tile]. The numbers come from the rules.
  function gives(m) {
    const t = (icon, k, x) => [icon, ui(`give_${k}B`), ui(`give_${k}`, x), ui(`give_${k}S`, x)], cut = Math.round(CV().traderBonus * 100);
    const safer = t('shield', 'road');
    return { guard: () => [t('swords', 'first', { n: m.lv }), safer], scout: () => [safer, t('moon', 'night')], trader: () => [t('cart', 'price', { n: cut })],
      gatherer: () => [t('leaf', 'find')], cook: () => [t('flame', 'meal'), t('flask', 'pot', { n: crewSkill(m, 'survival') })] }[m.role]();
  }
  const skillsOf = m => m.skills ? Object.keys(m.skills).map(k => `${sname(k)} ${m.skills[k]}`) : [`${sname(CV().roles[m.role].skill)} ${m.lv + 1}`];
  const line = (icon, bold, rest) => `<p class="crline"><span>${ico(icon, 19, '#6A4210')}</span><span><b>${esc(bold)}</b> ${esc(rest)}</span></p>`;
  const head = t => `<h2 class="lab mklab">${esc(t)}</h2>`;

  // ---------- before someone comes along ----------
  // who: an id from data/caravan.js (named), or the person at the inn. take() carries the choice out.
  const personOf = who => typeof who === 'string' ? Object.assign({ id: who, named: true }, CV().named[who]) : who;
  function lookOver(who, take) {
    const m = personOf(who), S = E.S, free = H.seatFree(S), had = S.crew.length, n = seats(), all = perDay(wages() + m.wage), days = Math.floor(S.gold / all), back = E.SCREEN, at = ($('#scroll') || {}).scrollTop || 0;
    const cart = ui('cart_' + S.cart.kind).toLowerCase(), purse = ui(had ? 'purseAll' : 'purseOne', { w: all, g: S.gold, d: count(days, 'dayOne', 'dayMany') });
    E.SCREEN = 'lookover:' + m.id;
    $('#app').innerHTML = `<div class="screen mk crlook">
      <div class="crstage">${face(m, 'crbig')}<div class="crwho"><span class="lab">${whoLine(m)}</span><h1 class="h1">${esc(m.name)}</h1><p>${esc(m.motto)}</p></div></div>
      <div class="mkpaper"><div class="mktorn">${TORN}</div><main class="main">
        <section class="crgives">${head(ui('doesForYou', { n: m.name }))}${gives(m).map(g => line(g[0], g[1], g[2])).join('')}${line('flag', ui('give_searchB'), ui('give_search', { n: m.name }))}
          <div class="chiprow">${skillsOf(m).map(t => `<span class="chip mkchip"><span class="ct">${esc(t)}</span></span>`).join('')}</div></section>
        <section class="mksofar">${head(ui('costsYou'))}<div class="crcosts"><span>${ico('coin', 22, '#8A5A1A')}<span><b>${esc(count(m.wage, 'crownOne', 'crownMany'))}</b><br>${esc(ui('everyDay'))}</span></span><span>${ico('leaf', 22, '#8A5A1A')}<span><b>${esc(ui('foodADay'))}</b><br>${esc(ui(had ? 'foodShared' : 'onTheRoadLow'))}</span></span></div>
          <p class="crpurse ${days < 5 ? 'low' : ''}">${esc(purse)}</p></section>
        <section>${head(ui('wantsW', { n: m.name }))}<p><b>${esc(m.goalTxt)}.</b></p><p class="crsoft">${esc(ui('friendsAfter', { n: m.name, d: CV().minDays }))}</p></section></main></div>
      <div class="crfoot"><span>${esc(free ? ui(n === 1 ? 'seatOnly' : 'seatNth', { n: m.name, a: had + 1, b: n, c: cart }) : ui('seatNone', { c: cart }))}</span>
        <div><button class="crno" id="hireno">${esc(ui('notNow'))}</button><button class="btn-gold" id="hiretake" ${free ? '' : 'disabled style="opacity:0.55"'}>${esc(ui('takeAlong', { n: m.name }))}</button></div></div></div>`;
    $('#hireno').onclick = () => { E.SCREEN = back; render(); const s = $('#scroll'); if (s) s.scrollTop = at; };
    $('#hiretake').onclick = () => { if (H.seatFree(E.S)) take(); };
  }
  // Someone who came over to your table at an inn, as a choice in the story.
  const innCard = (m, i) => `<button class="choice crinn" data-c="${i}"><span class="crtop">${face(m, 'crround')}<span class="crname"><span>${esc(m.name)}</span><small>${whoLine(m)}</small></span><span class="crwage"><b>${ico('coin', 17, '#8A5A1A')}${m.wage}</b>${esc(ui('aDay'))}</span></span>
    ${gives(m).slice(0, 1).map(g => `<span class="crrow">${ico(g[0], 17, '#8A5A1A')}<span><b>${esc(g[1])}</b> ${esc(g[2])}</span></span>`).join('')}<span class="crrow soft">${ico('star', 17, '#8A5A1A')}<span>${esc(m.goalTxt)}</span></span>
    <span class="crtalk">${esc(ui('talkTo', { n: m.name }))}${ico('arrow', 15, '#7A4E14')}</span></button>`;

  // ---------- on the Caravan tab ----------
  // How far along the goal is. Once it is reached, the days you still have to travel together count.
  function goalNow(m) { const [a, b] = goalProgress(m), d = day() - (m.since || 0), least = CV().minDays; return a >= b && d < least ? { t: ui('goalReached'), a: d, b: least } : { t: m.goalTxt, a: Math.min(a, b), b }; }
  function tile(m) {
    const mk = moodKey(m.mood), g = goalNow(m), row = (icon, t, c) => `<span class="crrow">${ico(icon, 15, c || '#F2C46E')}<span>${esc(t)}</span></span>`;
    return `<button class="crtile" data-sel="crew:${esc(m.id)}" aria-haspopup="dialog">${face(m, 'crside')}<span class="crin">
      <span class="crhead"><span>${esc(m.name)}</span><small>${roleLine(m)}</small></span>
      <span class="crfeel">${moodBar(m)}<small style="color:${MOOD[mk][0]}">${esc(ui('mood_' + mk))}</small></span>
      <span class="crrows">${gives(m).map(x => row(x[0], x[3])).join('')}${row('coin', ui('costsN', { c: count(m.wage, 'crownOne', 'crownMany') }))}${m.away ? row('compass', ui('awayAt', { s: siteName(m.away.site), d: m.away.back, p: W().places[m.away.from].name }), '#A9D6D2') : ''}</span>
      <span class="crgoal"><span><span>${esc(g.t)}</span><b>${g.a} / ${g.b}</b></span>${bar(g.a / g.b)}</span></span></button>`;
  }
  function crewSection() {
    const S = E.S, n = S.crew.length, free = seats() - n, due = perDay(wages()), food = CV().rations.food.reduce((a, k) => a + H.mat(S, k), 0);
    const stat = (icon, v, l) => `<div class="cvstat crstat"><span>${ico(icon, 16, '#C99A4A')}${esc(v)}</span><small>${esc(l)}</small></div>`;
    const top = n ? `<div class="crstats">${stat('party', `${n} / ${seats()}`, ui('seatsTaken'))}${stat('coin', ui('nADay', { n: due }), ui('wagesFor', { d: count(Math.floor(S.gold / Math.max(1, due)), 'dayOne', 'dayMany') }))}${stat('leaf', ui('nFood', { n: food }), ui('foodFor', { d: count(food, 'dayOne', 'dayMany') }))}</div>` : '';
    const empty = free > 0 ? `<div class="crempty">${ico('party', 22, '#8FA3B0')}<span>${esc(n ? count(free, 'seatFreeOne', 'seatFreeMany') : ui('noCrew'))}</span></div>` : '';
    return section(ui('crewW') + (n ? '' : ` · 0/${seats()}`), `${top}${S.crew.map(tile).join('')}${empty}${n ? `<p class="crnote">${esc(ui('crewNote'))}</p>` : ''}`);
  }
  // The card behind a tile. sure: you tapped Part ways once already.
  function crewSheet(m, sure) {
    const mk = moodKey(m.mood), M = CV().mood, soft = passive(E.S, 'cheapCrew') ? 1 : 0, [a, b] = goalProgress(m), least = CV().minDays, d = Math.max(0, day() - (m.since || 0)), sg = n => n > 0 ? '+' + n : '−' + Math.abs(n);
    const eff = (k, n) => `<span><span>${esc(ui(k))}</span><b style="color:${n > 0 ? '#27615F' : '#8E3524'}">${sg(n)}</b></span>`, row = (t, v) => `<span class="crtwo"><span>${esc(t)}</span><b>${esc(v)}</b></span>`;
    return E.sheet({ label: m.name, cls: 'crsheet', body: `
      <div class="crtop">${face(m, 'crcard')}<span class="crname"><span>${esc(m.name)}</span><small>${whoLine(m)}</small><em>${esc(ui('withYouFor', { d: count(d, 'dayOne', 'dayMany') }))}</em></span></div>
      <section><div class="crtwo">${head(ui('moodW'))}<small style="color:${MOOD[mk][2]}">${esc(ui('mood_' + mk))} · ${m.mood} / ${M.max}</small></div>${moodBar(m, true)}
        <div class="creff">${eff('effMeal', M.meal)}${eff('effHungry', CV().rations.hungry)}${eff('effLost', M.lostFight)}${eff('effUnpaid', M.unpaid + soft)}</div><p class="crsoft">${esc(ui('leavesAt', { n: m.name, m: M.leaves }))}</p></section>
      <section>${head(ui('doesForYou', { n: m.name }))}${gives(m).map(g => `<span class="crrow">${ico(g[0], 18, '#8A5A1A')}<span><b>${esc(g[1])}</b> ${esc(g[2])}</span></span>`).join('')}<span class="crrow">${ico('flag', 18, '#8A5A1A')}<span><b>${esc(ui('give_searchB'))}</b> ${esc(skillsOf(m).join(', '))}</span></span></section>
      <section>${head(ui('costsYou'))}<span class="crrow">${ico('coin', 18, '#8A5A1A')}<span><b>${esc(ui('nCrownsADay', { c: count(m.wage, 'crownOne', 'crownMany') }))}</b> ${esc(ui('paidSoFar', { n: (m.prog || {}).earned || 0 }))}</span></span></section>
      <section class="mksofar">${head(ui('wantsW', { n: m.name }))}<p class="crquote">${esc(m.motto)}</p>${row(m.goalTxt, `${Math.min(a, b)} / ${b}`)}${bar(a / b, 'paper')}${row(ui('travelTogether'), `${Math.min(d, least)} / ${ui('dayMany', { n: least })}`)}${bar(d / least, 'paper')}<p class="crsoft">${esc(ui('friendsBoth', { n: m.name }))}</p></section>
      ${m.away ? `<p class="crsoft" style="text-align:center">${esc(ui('awayAt', { s: siteName(m.away.site), d: m.away.back, p: W().places[m.away.from].name }))}</p>` : `<button class="crpart ${sure ? 'sure' : ''}" id="cvdismiss">${esc(ui(sure ? 'partSure' : 'partWays'))}</button>`}` });
  }

  return { lookOver, innCard, crewSection, crewSheet };
};

// The logbook: numbers about players and heroes, for the makers of the game (Dutch). The database gives them only to an
// admin, and never with a name or an address (supabase/migrations/*_dashboard.sql). Without a database: made-up numbers.
(function () {
  const $ = q => document.querySelector(q), NET = window.ONLINE_API, LIVE = window.ONLINE_USE === 'live';
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = (n, d = 0) => Number(n || 0).toLocaleString('nl-NL', { maximumFractionDigits: d }), pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
  const total = (l, f) => l.reduce((t, x) => t + f(x), 0), middle = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length ? s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 : 0; };
  const time = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + ' min' : m < 6000 ? nl(m / 60, 1) + ' uur' : nl(m / 60) + ' uur'; };
  const date = t => new Date(t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }), ago = t => { const d = Math.floor((Date.now() - new Date(t)) / 864e5); return d < 1 ? 'vandaag' : d === 1 ? 'gisteren' : d < 30 ? d + ' dagen geleden' : date(t); };
  const LANG = window.LANG.en, name = (set, k) => (LANG[set] && Object.prototype.hasOwnProperty.call(LANG[set], k) ? LANG[set][k].name : 'Onbekend');
  const PLACES = { ysmund: 'Ysmund', camp: 'Hvitmark', greyhold: 'Greyhold', saltmere: 'Saltmere', ruin: 'The Drowned Spire' };
  const where = h => !h.world ? 'Hoofdstuk 1' : Object.prototype.hasOwnProperty.call(PLACES, h.place) ? PLACES[h.place] : 'Onderweg';
  const STEPS = ['Held gemaakt', 'Hoofdstuk 1 uitgespeeld', 'Begonnen aan hoofdstuk 2', 'Hoofdstuk 2 uitgespeeld', 'Begonnen aan hoofdstuk 3', 'Hoofdstuk 3 uitgespeeld'];
  const ERR = { offline: 'Geen verbinding. Controleer je internet en probeer het opnieuw.', wait: 'Te veel pogingen. Wacht een paar minuten.', email: 'Dit e-mailadres klopt niet.', code: 'Deze code werkt niet. Vraag een nieuwe aan.', human: 'We konden niet nagaan of je een mens bent. Zet je adblocker uit voor deze pagina en probeer het opnieuw.', ended: 'Log opnieuw in.', other: 'Er ging iets mis. Probeer het later opnieuw.' };
  const SCHEMA = 9;   // what this page needs from the database (public.dashboard)
  // What you chose stays in this browser: whether your own heroes count (off at first), and the heroes you follow.
  const KEEP = 'ysmund-logboek', kept = (() => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } })();
  const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify({ mine: view.mine, pins: PINS, seen: SEEN })); } catch (e) {} };
  let PINS = Array.isArray(kept.pins) ? kept.pins.filter(c => /^[0-9a-f]{8}$/.test(c)) : [], SEEN = kept.seen && typeof kept.seen === 'object' ? kept.seen : {}, WAS = SEEN;   // WAS: how the heroes you follow stood when you last looked
  const view = { mine: kept.mine === true, since: 0, who: '' }; let DATA = null, DEMO = false, FIND = { code: '', err: '', list: null }, FAULTS = null;   // FAULTS: a list, or 'behind' when the database does not know it yet

  const head = more => `<header><span class="lab">Voor de makers</span><h1>Het logboek van Ysmund</h1><div class="rule"></div>${more || ''}</header>`;
  const card = (title, sub, body, wide) => `<section class="card ${wide ? 'wide' : ''}"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${body}</section>`;
  const tile = (label, value, sub) => `<div class="tile"><span class="lab">${label}</span><b>${value}</b><span>${sub}</span></div>`;
  // Bars from the left, one colour: the length is the number. of: what 100% is.
  function rows(list, of) { const top = of || Math.max(1, ...list.map(x => x[1])); return list.length ? `<div class="rows">${list.map(([l, n]) => `<div class="row"><span>${esc(l)}</span><span class="v">${nl(n)}${of ? `<small>${pct(n, of)}</small>` : ''}</span><i><u style="width:${n / top * 100}%"></u></i></div>`).join('')}</div>` : '<p class="sub">Nog niets te zien.</p>'; }
  const tally = (list, f) => { const m = new Map(); for (const x of list) { const k = f(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
  // Adds up a list of counts over the heroes (numbers from the save: testsBy, lostTo, made, ...), the biggest first.
  const sums = (list, f) => { const m = new Map(); for (const h of list) { const o = f(h); if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v === 'number' && v > 0) m.set(k, (m.get(k) || 0) + v); } return [...m].sort((a, b) => b[1] - a[1]); };
  const plain = k => { const t = String(k).replace(/^(w_|wv_|ev_)/, '').replace(/_/g, ' '); return t.charAt(0).toUpperCase() + t.slice(1); };
  const word = (set, k) => { const v = LANG[set] && Object.prototype.hasOwnProperty.call(LANG[set], k) ? LANG[set][k] : null; return v ? (Array.isArray(v) ? v[0] : typeof v === 'string' ? v : v.name || plain(k)) : plain(k); };
  const version = v => { const p = String(v || '').split('.').map(Number); return p.length === 3 && p.every(n => n >= 0) ? p[0] * 1e6 + p[1] * 1e3 + p[2] : -1; };
  const facts = list => `<div class="facts">${list.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;

  function days() {
    const by = new Map(DATA.days.map(d => [d.day, d])), end = new Date(DATA.today + 'T12:00:00'), all = Array.from({ length: 30 }, (_, i) => { const d = new Date(end); d.setDate(d.getDate() - 29 + i); const k = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); const o = { players: 0, guests: 0, accounts: 0, heroes: 0, ...by.get(k), day: k }; return { ...o, all: o.players + o.guests }; });
    const top = Math.max(1, ...all.map(d => d.all)), tell = d => `<b>${date(d.day + 'T12:00:00')}</b><br>${nl(d.all)} ${d.all === 1 ? 'speler' : 'spelers'}, ${nl(d.guests)} zonder account<br>${nl(d.accounts)} ${d.accounts === 1 ? 'nieuw account' : 'nieuwe accounts'}<br>${nl(d.heroes)} ${d.heroes === 1 ? 'nieuwe held' : 'nieuwe helden'}`;
    return `<div><div class="cols"><span class="max"><em>${nl(top)}</em></span>${all.map(d => `<div class="col" tabindex="0" data-tip="${esc(tell(d))}" aria-label="${esc(tell(d).replace(/<br>/g, ', ').replace(/<[^>]+>/g, ''))}"><u style="height:${d.all / top * 88}%"></u></div>`).join('')}</div>
      <div class="axis"><span>${date(all[0].day + 'T12:00:00')}</span><span>${date(all[14].day + 'T12:00:00')}</span><span>vandaag</span></div></div>
      <details><summary>Bekijk als tabel</summary><div class="scroll"><table><tr><th>Dag</th><th class="n">Met account</th><th class="n">Zonder account</th><th class="n">Nieuwe accounts</th><th class="n">Nieuwe helden</th></tr>${all.slice().reverse().map(d => `<tr><td>${date(d.day + 'T12:00:00')}</td><td class="n">${nl(d.players)}</td><td class="n">${nl(d.guests)}</td><td class="n">${nl(d.accounts)}</td><td class="n">${nl(d.heroes)}</td></tr>`).join('')}</table></div></details>`;
  }
  function show() {
    const a = DATA.accounts, H = DATA.heroes.filter(h => (view.mine || !h.mine) && (!view.who || (view.who === 'guest') === !!h.guest) && (!view.since || Date.now() - new Date(h.made) < view.since * 864e5)), n = H.length, st = k => total(H, h => h.stats[k] || 0), chip = (id, on, label) => `<button class="chip" data-set="${id}" aria-pressed="${on}">${label}</button>`;
    const levels = []; for (let i = 1; i <= Math.max(5, ...H.map(h => h.level)); i += 3) levels.push([`Level ${i} t/m ${i + 2}`, H.filter(h => h.level >= i && h.level < i + 3).length]);
    const times = H.filter(h => h.times), dev = !LIVE, ALL = DATA.count + (DATA.guests || 0) + (DATA.left || 0), LOST = H.filter(h => h.gone === 'hero');
    $('#page').innerHTML = head(`<p class="sub">Stand van ${new Date(DATA.at).toLocaleString('nl-NL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · ${LIVE ? 'het echte spel' : 'de testversie'}</p>`) + (DEMO ? '<p class="note">Dit zijn verzonnen voorbeeldcijfers. De echte verschijnen zodra de database is gekoppeld.</p>' : '')
      + (!DEMO && (DATA.schema || 0) < SCHEMA ? '<p class="note">De database loopt achter op het spel, dus een deel van de cijfers komt niet binnen. Haal de nieuwste versie op en draai in de map van het spel: <b>npx supabase db push --remote</b></p>' : '')
      + `<div class="tiles">${tile('Accounts', nl(a.all), `${nl(a.week)} nieuw deze week`)}${tile('Actief', nl(a.active7), `accounts in 7 dagen, ${nl(a.active1)} in 24 uur`)}${tile('Terug na een dag', pct(a.back1, a.of1), `van ${nl(a.of1)} accounts`)}${tile('Terug na een week', pct(a.back7, a.of7), `van ${nl(a.of7)} accounts`)}${tile('Helden', nl(ALL), `${nl(DATA.guests)} zonder account, ${nl(DATA.left)} losgemaakt`)}${tile('Speeltijd', time(total(DATA.heroes, h => h.played)), 'alle helden samen')}</div>`
      + card('Spelers per dag', 'Met en zonder account, de laatste 30 dagen', days())
      + `<div class="bar" role="group" aria-label="Welke spelers tellen mee">${chip('who', !view.who, 'Iedereen')}${chip('whoaccount', view.who === 'account', 'Met account')}${chip('whoguest', view.who === 'guest', 'Zonder account')}</div><div class="bar" role="group" aria-label="Welke helden tellen mee">${chip('since0', !view.since, 'Alle helden')}${chip('since30', view.since === 30, 'Gemaakt in 30 dagen')}${chip('since7', view.since === 7, 'In 7 dagen')}${chip('mine', view.mine, 'Met mijn eigen helden')}</div>`
      + `<p class="sub" style="text-align:center">Hieronder: ${nl(n)} ${n === 1 ? 'held' : 'helden'}${ALL > DATA.heroes.length ? ` (van de nieuwste ${nl(DATA.heroes.length)})` : ''}</p>`
      + `<div class="grid">${card('Hoe ver komen ze?', 'Waar het zakt, haken spelers af', rows(STEPS.map((s, i) => [s, H.filter(h => h.step >= i).length]), Math.max(1, n)))}
        ${card('Waar zijn ze nu?', 'De plek waar de helden voor het laatst waren', rows(tally(H, where)))}
        ${card('Een held in cijfers', 'Gemiddeld per held', facts([[time(n ? total(H, h => h.played) / n : 0), 'speeltijd'], [times.length ? nl(total(times, h => h.times) / times.length, 1) : '–', 'keer gespeeld'], [nl(n ? total(H, h => h.level) / n : 0, 1), 'level'], [nl(n ? total(H, h => h.day) / n : 0), 'dagen in het verhaal'], [pct(st('passed'), st('tests')), 'van de tests gehaald'], [nl(n ? st('fights') / n : 0, 1), 'gevechten gewonnen'], [nl(n ? st('journeys') / n : 0, 1), 'reizen'], [nl(n ? st('crafted') / n : 0, 1), 'dingen gemaakt']]), true)}
        ${card('Geld', 'In kronen', facts([[nl(total(H, h => h.earned)), 'verdiend, alle helden samen'], [nl(middle(H.map(h => h.earned))), 'verdiend door de middelste held'], [nl(middle(H.map(h => h.gold))), 'nu in de beurs van de middelste held'], [nl(Math.max(0, ...H.map(h => h.gold))), 'de volste beurs'], [nl(st('tradeProfit')), 'winst uit handel'], [nl(st('deals')), 'keer gehandeld'], [nl(st('tavernGames')), 'spellen in de herberg'], [nl(st('deaths')), 'keer neergegaan']]), true)}
        ${card('Levels', '', rows(levels))}${card('Klassen', '', rows(tally(H, h => name('classes', h.cls))))}${card('Volken', '', rows(tally(H, h => name('races', h.race))))}${card('Achtergronden', '', rows(tally(H, h => name('backgrounds', h.bg))))}
        ${[1, 2, 3].map(c => card(`Einde van hoofdstuk ${c}`, '', rows(tally(H, h => h['end' + c])))).join('')}${card('Hoe staat het verhaal ervoor?', '', rows([['Nog onderweg', H.filter(h => !h.ended).length], ['Verhaal voorgoed voorbij', H.filter(h => h.ended).length]]))}
        ${card('Weggegooide helden', 'Hoe ver ze waren toen de speler ze verwijderde', rows(STEPS.map((s, i) => [s, LOST.filter(h => h.step === i).length]).filter(x => x[1])))}${card('Populaire namen', 'Vanaf 5 verschillende spelers, van iedereen met een account', rows((DATA.names || []).map(x => [x.name, x.players])))}
        ${card('Welke versie spelen ze?', 'De versie van het spel bij de laatste keer opslaan', rows(tally(H, h => h.version ? 'Versie ' + h.version : 'Onbekend').sort((a, b) => version(b[0].slice(7)) - version(a[0].slice(7)))))}
        ${card('Waar haken ze af?', 'De scène waar helden stonden die al een week niet speelden en nog niet klaar zijn', rows(tally(H.filter(h => !h.ended && h.scene && Date.now() - new Date(h.last) > 7 * 864e5), h => plain(h.scene)).slice(0, 12)))}
        ${card('Welke gevechten verliezen ze?', 'Hoe vaak, alle helden samen', rows(sums(H, h => h.lostTo).slice(0, 12).map(([k, n]) => [plain(k), n])))}
        ${card('Welke toetsen lukken niet?', 'Per vaardigheid: hoe vaak geprobeerd, en het deel dat mislukte', (() => { const t = sums(H, h => h.testsBy), p = new Map(sums(H, h => h.passedBy)); return t.length ? `<div class="rows">${t.map(([k, n]) => { const fail = n - Math.min(n, p.get(k) || 0); return `<div class="row"><span>${esc(word('skills', k))}</span><span class="v">${nl(n)}<small>${pct(fail, n)} mislukt</small></span><i><u style="width:${fail / n * 100}%"></u></i></div>`; }).join('')}</div>` : '<p class="sub">Nog niets te zien.</p>'; })())}
        ${card('Wat maken ze het meest?', 'Recepten, alle helden samen', rows(sums(H, h => h.crafts).slice(0, 12).map(([k, n]) => [word('items', k), n])))}
        ${card('Waar levert handel op?', 'Winst in kronen: per handelswaar en per stad waar het verkocht werd', rows(sums(H, h => h.profitBy).slice(0, 8).map(([k, n]) => [word('goods', k), n])) + '<div style="height:14px"></div>' + rows(sums(H, h => h.soldAt).map(([k, n]) => [Object.prototype.hasOwnProperty.call(PLACES, k) ? PLACES[k] : plain(k), n])))}
        ${card('Fouten in het spel', 'Wat er stukging bij spelers, zonder wie het was. Dezelfde fout staat er één keer.', '<div id="faults"></div>', true)}
        ${card('Een held opzoeken', 'Met de heldcode die een speler je stuurt. Die staat onderaan in het menu van het spel.', '<div id="find"></div>', true)}
        ${card('Laatst gespeeld', 'De 25 nieuwste, zonder naam', `<div class="scroll"><table><tr><th>Held</th><th class="n">Level</th><th>Waar</th><th>Verhaal</th><th class="n">Kronen</th><th class="n">Speeltijd</th><th class="n">Keren</th><th>Laatst</th><th><span class="sr">Volgen</span></th></tr>${H.slice(0, 25).map(h => `<tr><td>${esc(name('races', h.race))} ${esc(name('classes', h.cls))}${h.mine ? ' (jij)' : h.gone ? ' (losgemaakt)' : h.guest ? ' (zonder account)' : ''}</td><td class="n">${nl(h.level)}</td><td>${esc(where(h))}</td><td>${h.ended ? 'Voorbij' : STEPS[h.step]}</td><td class="n">${nl(h.gold)}</td><td class="n">${time(h.played)}</td><td class="n">${h.times ? nl(h.times) : '–'}</td><td>${ago(h.last)}</td><td>${h.code ? pinBtn(h.code) : ''}</td></tr>`).join('')}</table></div>`, true)}
        ${card('Helden die je volgt', 'Zet een held vast met de ster, in de lijst hierboven of bij Een held opzoeken. Hier zie je wat er veranderde sinds je vorige bezoek.', '<div id="pins"></div>', true)}</div>`
      + `<div class="bar"><button class="chip" id="again">Ververs</button>${((window.ONLINE || {}).live || {}).url ? `<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none" href="${dev ? '?db=live' : './'}">${dev ? 'Naar het echte spel' : 'Naar de testversie'}</a>` : ''}${DEMO ? '' : '<button class="chip" id="out">Uitloggen</button>'}</div><p class="sub" style="text-align:center">Spelers met een account tellen mee, en spelers zonder account die het niet uitzetten. E-mailadressen komen hier nooit in beeld, en een naam alleen als vijf spelers hem kozen of als je een held opzoekt met zijn code.</p>`;
    document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; if (k === 'mine') { view.mine = !view.mine; keep(); } else if (k.startsWith('who')) view.who = k.slice(3); else view.since = +k.slice(5); const y = scrollY; show(); scrollTo(0, y); });
    finder(); faults(); pins(); pinButtons(); $('#again').onclick = load; if ($('#out')) $('#out').onclick = async () => { await NET.signOut(); login(); };
    document.querySelectorAll('[data-tip]').forEach(c => { const t = $('#tip'), on = () => { const r = c.getBoundingClientRect(); t.innerHTML = c.dataset.tip; t.style.display = 'block'; t.style.left = Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2)) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight + 24) + 'px'; }, off = () => { t.style.display = 'none'; }; c.onmouseenter = on; c.onfocus = on; c.onclick = on; c.onmouseleave = off; c.onblur = off; });
  }
  // One hero, by the code a player sends along with a question. With an account the whole save comes too, to play it yourself.
  function finder() {
    const box = $('#find'), F = FIND; if (!box) return;
    box.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="code" aria-label="Heldcode" placeholder="3FA9-07C2" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" style="flex:1 1 180px;width:auto;text-transform:uppercase;letter-spacing:.08em" value="${esc(F.code)}"><button class="gold" id="seek" style="padding:0 22px">Zoek</button></div>${F.err ? `<p class="err" role="alert" style="margin-top:10px">${F.err}</p>` : ''}
      ${(F.list || []).map((h, i) => `<div style="margin-top:18px"><p style="font-size:18px;margin-bottom:12px"><b>${h.name ? esc(h.name) : 'Zonder account'}</b> · ${esc(name('races', h.race))} ${esc(name('classes', h.cls))}</p>${facts([[nl(h.level), 'level'], [esc(where(h)), 'plek'], [STEPS[h.step], 'verhaal'], [nl(h.day), 'dag in het verhaal'], [nl(h.gold), 'kronen'], [time(h.played), 'speeltijd'], [esc(h.version || '–'), 'versie van het spel'], [ago(h.last), 'laatst gespeeld']])}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${h.save ? `<button class="chip" data-get="${i}">Download deze held</button>` : ''}${F.code.replace(/[^0-9a-f]/gi, '').length === 8 ? pinBtn(F.code.replace(/[^0-9a-f]/gi, '').toLowerCase(), true) : ''}</div></div>`).join('')}`;
    const seek = async () => {
      F.code = $('#code').value.trim(); F.list = null; F.err = ''; if (F.code.replace(/[^0-9a-f]/gi, '').length !== 8) { F.err = 'Een heldcode heeft 8 tekens, zoals 3FA9-07C2.'; return finder(); }
      if (DEMO) { F.list = [{ ...DATA.heroes[0], name: 'Voorbeeld', version: window.VERSION }]; return finder(); }
      $('#seek').disabled = true; try { F.list = await NET.run('find_hero', { p_code: F.code }); if (!F.list.length) F.err = 'Geen held gevonden met deze code.'; } catch (e) { if (e.kind === 'ended') return login('email', NET.email, 'ended'); F.err = ERR[e.kind] || ERR.other; } finder();
    };
    $('#seek').onclick = seek; $('#code').onkeydown = e => { if (e.key === 'Enter') seek(); };
    pinButtons();
    document.querySelectorAll('[data-get]').forEach(b => b.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'ysmund', format: 1, hero: F.list[+b.dataset.get].save })], { type: 'application/json' })); a.download = 'ysmund-' + F.code.replace(/[^0-9a-f]/gi, '') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  }
  // ---------- heroes you follow: a star anywhere pins a hero by its code; the list at the bottom shows how they are doing ----------
  const pinBtn = (code, words) => { const on = PINS.includes(code); return `<button class="${words ? 'chip' : 'pin'}" data-pin="${code}" aria-pressed="${on}" aria-label="${on ? 'Niet meer volgen' : 'Volg deze held'}" title="${on ? 'Niet meer volgen' : 'Volg deze held'}">${on ? '★' : '☆'}${words ? (on ? ' Volg je' : ' Volg deze held') : ''}</button>`; };
  function pinButtons() {
    document.querySelectorAll('[data-pin]').forEach(b => b.onclick = () => { const c = b.dataset.pin, h = DATA.heroes.find(x => x.code === c); PINS = PINS.includes(c) ? PINS.filter(x => x !== c) : [...PINS, c]; if (PINS.includes(c) && h) SEEN[c] = shows(h); keep(); const y = scrollY; show(); scrollTo(0, y); });
  }
  const shows = h => ({ level: h.level, step: h.step, played: h.played, gold: h.gold, last: h.last });
  function pins() {
    const box = $('#pins'); if (!box) return;
    if (!PINS.length) { box.innerHTML = '<p class="sub">Je volgt nog geen helden.</p>'; return; }
    const byCode = new Map(DATA.heroes.filter(h => h.code).map(h => [h.code, h]));
    box.innerHTML = PINS.map(c => {
      const h = byCode.get(c), was = WAS[c], code = c.toUpperCase().replace(/^(.{4})/, '$1-');
      if (!h) return `<div class="pinned"><p><b>${esc(code)}</b> · niet in de lijst van de nieuwste helden. Zoek hem op met zijn code.</p>${pinBtn(c, true)}</div>`;
      const moved = was ? [h.level > was.level && `level ${nl(was.level)} → ${nl(h.level)}`, h.step > was.step && STEPS[h.step].toLowerCase(), h.played > was.played && `${time(h.played - was.played)} gespeeld`, h.gold !== was.gold && `kronen ${nl(was.gold)} → ${nl(h.gold)}`].filter(Boolean) : null;
      return `<div class="pinned"><p style="margin-bottom:10px"><b>${esc(code)}</b> · ${esc(name('races', h.race))} ${esc(name('classes', h.cls))}${h.mine ? ' (jij)' : h.guest ? ' (zonder account)' : ''}</p>
        ${facts([[nl(h.level), 'level'], [esc(where(h)), 'plek'], [h.ended ? 'Voorbij' : STEPS[h.step], 'verhaal'], [nl(h.gold), 'kronen'], [time(h.played), 'speeltijd'], [h.times ? nl(h.times) : '–', 'keer gespeeld'], [ago(h.last), 'laatst gespeeld']])}
        <p class="sub" style="margin-top:10px">${!was ? 'Nieuw gevolgd: de volgende keer zie je hier wat er veranderde.' : moved.length ? 'Sinds je vorige bezoek: ' + esc(moved.join(', ')) + '.' : 'Niets veranderd sinds je vorige bezoek.'}</p>${pinBtn(c, true)}</div>`;
    }).join('');
    pinButtons();
  }
  // After a fresh load the heroes you follow are 'seen': next time the page tells what changed since now.
  function looked() { if (!DATA) return; WAS = SEEN; SEEN = {}; for (const h of DATA.heroes) if (h.code && PINS.includes(h.code)) SEEN[h.code] = shows(h); for (const c of PINS) if (!SEEN[c] && WAS[c]) SEEN[c] = WAS[c]; keep(); }
  // What broke in the game (js/faults.js), the newest first.
  function faults() {
    const box = $('#faults'); if (!box) return; const L = Array.isArray(FAULTS) ? FAULTS : [];
    if (FAULTS === 'behind') { box.innerHTML = '<p class="sub">De database kent dit nog niet. Haal de nieuwste versie op en draai in de map van het spel: <b>npx supabase db push --remote</b></p>'; return; }
    if (!Array.isArray(FAULTS)) { box.innerHTML = '<p class="sub">De fouten konden niet worden opgehaald. Klik op Ververs.</p>'; return; }
    box.innerHTML = L.length ? L.map((f, i) => `<details class="fault"><summary><span><b>${esc(f.message)}</b><small>${esc(f.place)} · ${nl(f.times)}× · ${ago(f.last_at)} · versie ${esc(f.version)}</small></span></summary>
      <div class="sub"><p>Scène of scherm: ${esc((f.scenes || []).join(', ') || 'onbekend')}</p><p>Op: ${esc((f.browsers || []).join(', ') || 'onbekend')}</p><p>Voor het eerst: ${date(f.first_at)}</p>${f.trail ? `<code>${esc(f.trail)}</code>` : ''}<button class="chip" data-solved="${i}" style="margin-top:10px">Opgelost, haal weg</button></div></details>`).join('') : '<p class="sub">Geen fouten in de laatste 30 dagen.</p>';
    box.querySelectorAll('[data-solved]').forEach(b => b.onclick = async () => { const f = L[+b.dataset.solved]; b.disabled = true; try { if (!DEMO) await NET.run('fault_solved', { p_key: f.key }); FAULTS = L.filter(x => x !== f); faults(); } catch (e) { b.disabled = false; b.textContent = 'Lukte niet, probeer opnieuw'; } });
  }
  // ---------- signing in: the same account as in the game ----------
  function login(step = 'email', email = NET.email, err = '', busy = false) {
    $('#page').innerHTML = head() + `<section class="card login"><div><h2>${step === 'email' ? 'Inloggen' : 'Code invullen'}</h2><p>${step === 'email' ? 'Met het account dat je ook in het spel gebruikt.' : 'We stuurden een code naar ' + esc(email) + '.'}</p></div>
      <label for="f" class="lab">${step === 'email' ? 'E-mailadres' : 'Code'}</label><input class="field" id="f" ${step === 'email' ? `type="email" autocomplete="email" value="${esc(email)}"` : 'inputmode="numeric" autocomplete="one-time-code" maxlength="12"'}>${err ? `<p class="err" role="alert">${ERR[err] || ERR.other}</p>` : ''}
      <button class="gold" id="go" ${busy ? 'disabled' : ''}>${busy ? 'Even geduld…' : step === 'email' ? 'Stuur een code' : 'Log in'}</button>${step === 'code' ? '<button class="chip" id="other">Ander adres</button>' : ''}</section>`;
    const go = async () => { const v = $('#f').value.trim(); login(step, step === 'email' ? v : email, '', true); try { if (step === 'email') { await NET.sendCode(v, { title: 'Een moment. Ben je een mens?', stop: 'Annuleren' }); login('code', v); } else { await NET.enter(email, v, true); load(); } } catch (e) { login(step, step === 'email' ? v : email, e.kind === 'stopped' ? '' : e.kind || 'other'); } };
    $('#go').onclick = go; $('#f').onkeydown = e => { if (e.key === 'Enter') go(); }; if ($('#other')) $('#other').onclick = () => login('email', email);
  }
  function stuck(text, more) { $('#page').innerHTML = head() + `<section class="card login"><p>${text}</p>${more || ''}<button class="gold" id="go">Probeer opnieuw</button><button class="chip" id="out">Uitloggen</button></section>`; $('#go').onclick = load; $('#out').onclick = async () => { await NET.signOut(); login(); }; }
  async function load() {
    if (DEMO) { DATA = demo(); FAULTS = [{ key: 'a', message: 'Cannot read properties of null (reading price)', place: 'js/trade.js:88', version: '0.1.5', times: 4, last_at: new Date(), first_at: new Date(Date.now() - 2 * 864e5), scenes: ['market:sell in w_ysmund'], browsers: ['iPhone Safari 26'], trail: 'sellAll js/trade.js:88' }]; looked(); return show(); } if (!NET.user) return login();
    if (!DATA) $('#page').innerHTML = head('<p class="sub">Even tellen…</p>');
    try { DATA = await NET.run('dashboard'); FAULTS = await NET.run('faults').catch(e => e.status === 404 ? 'behind' : null); looked(); show(); } catch (e) {
      if (e.kind === 'ended') return login('email', NET.email, 'ended');
      if (e.message === 'not_allowed') return stuck('Je bent ingelogd, maar dit account mag het logboek nog niet zien. Voer dit één keer uit in de SQL Editor van Supabase:', `<code>insert into private.admins\nselect id from auth.users where email = '${esc(NET.email.replace(/'/g, "''"))}';</code>`);
      stuck(ERR[e.kind] || ERR.other);
    }
  }
  // Made-up numbers, always the same, to see what the page looks like.
  function demo() {
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(r() ** 1.4 * l.length)], now = Date.now(), H = [], keys = k => Object.keys(LANG[k]);
    for (let i = 0; i < 64; i++) { const step = Math.min(5, Math.floor(r() * r() * 9)), hours = 0.3 + step * 2.2 + r() * 2, made = now - r() * 40 * 864e5, tests = Math.round(hours * 14), earned = Math.round(hours * 60 + r() * 200 * step);
      H.push({ code: (0x3fa907c2 + i * 7919).toString(16).slice(-8).padStart(8, '0'), guest: i % 3 === 1, gone: i % 9 === 2 ? 'hero' : undefined, mine: i % 21 === 0, made: new Date(made), last: new Date(made + (now - made) * r() ** 0.5), race: pick(keys('races')), cls: pick(keys('classes')), bg: pick(keys('backgrounds')), level: 1 + step * 3 + Math.floor(r() * 3), day: 2 + Math.round(hours * 5), gold: Math.round(earned * r() * 0.6), earned, played: hours * 36e5, times: 1 + Math.round(hours * 1.6), world: step > 0, place: pick(['ysmund', 'greyhold', 'saltmere', 'camp', 'ruin']), ended: r() < 0.09, step,
        end1: step > 0 ? pick(['The True Light', 'Light Without Answers', 'A Bitter Flame']) : null, end2: step > 2 ? pick(['The Light Returned', 'The Sealed Deep', 'The Blue Rush']) : null, end3: step > 4 ? pick(["The Watch's Light", 'The Dark Tower']) : null,
        version: pick(['0.1.5', '0.1.5', '0.1.4', '0.1.3']), scene: pick(['town', 'lantern1', 'w_ysmund', 'w_ys_harbour', 'w_greyhold', 'w_gh_forge', 'w_saltmere']), lostTo: r() < 0.5 ? { [pick(['wolves', 'road_reavers', 'ice_bear', 'hollowed'])]: 1 + Math.floor(r() * 3) } : {},
        testsBy: { arms: 6 + Math.round(hours * 2), survival: 4 + Math.round(hours), persuasion: 3 + Math.round(hours), lore: 2 + Math.round(hours / 2) }, passedBy: { arms: 4 + Math.round(hours), survival: 3 + Math.round(hours / 2), persuasion: 1 + Math.round(hours / 2), lore: 1 },
        crafts: step > 0 ? { [pick(['fish_stew', 'healing_draught', 'firepot', 'trail_bread'])]: 1 + Math.floor(r() * 4) } : {}, profitBy: step > 0 ? { [pick(['salt', 'furs', 'wine', 'whale_oil'])]: Math.round(step * 40 * r()) } : {}, soldAt: step > 0 ? { [pick(['ysmund', 'saltmere', 'greyhold'])]: Math.round(step * 40 * r()) } : {},
        stats: { tests, passed: Math.round(tests * (0.5 + r() * 0.2)), fights: Math.round(hours * 1.5), deaths: Math.round(r() * 2), journeys: Math.round(hours * 2 * (step > 0)), deals: Math.round(step * 4 * r()), tradeProfit: Math.round(step * 60 * r()), crafted: Math.round(step * 3 * r()), tavernGames: Math.round(step * 2 * r()) } }); }
    H.sort((a, b) => b.last - a.last); const p = x => String(x).padStart(2, '0'), day = d => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    return { at: new Date(), today: day(new Date()), count: 36, guests: 21, left: 7, names: [{ name: 'Rowan', players: 9 }, { name: 'Freya', players: 7 }, { name: 'Shadow', players: 5 }], heroes: H, accounts: { all: 41, week: 9, active1: 7, active7: 19, active30: 34, of1: 39, back1: 24, of7: 32, back7: 13 }, days: Array.from({ length: 30 }, (_, i) => ({ day: day(new Date(now - (29 - i) * 864e5)), players: Math.round(1 + i / 6 + r() * 3), guests: Math.round(i / 9 + r() * 2), accounts: Math.round(r() * 2.6), heroes: Math.round(r() * 3.4) })) };
  }
  DEMO = !NET.on() || /[?&]demo\b/.test(location.search); load();
})();

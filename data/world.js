// The Rimewild: how the open world between the chapters works. What happens in it stands in the story files (data/story).
// You travel between places on the map. Travel takes days; things you do in a place take parts of the day
// (time: 1 = one part). A day has a morning, afternoon, evening and night. Choices with day: true are
// closed at night. Each place has its own city events, drawn after you arrive.
(function () {
  const has = (S, item) => (S.items[item] || 0) > 0;
  // Gathering: at its own place (the harbour, the hunters' fire, the mine, the salt flats), up to `perWeek` tries a week
  // at each place (weeks run from day 1, 8, 15...), and a failed try finds nothing.
  const GATHER = { perWeek: 3 };
  const week = S => Math.floor(((S.time ? S.time.day : 1) - 1) / 7);
  const triedThisWeek = (S, k) => { const g = S.gathered || {}; return g.week === week(S) ? (g[k] || 0) : 0; };
  const tryOnce = (S, k) => { if ((S.gathered || {}).week !== week(S)) S.gathered = { week: week(S) }; S.gathered[k] = (S.gathered[k] || 0) + 1; };
  const nextWeek = S => week(S) * 7 + 8;
  // Gathering, the hire of hands, search parties and the pool: choices that the rules make. A story file puts them in a scene
  // with { gather: { place, skill }, title, found, nothing, closed } or { service: 'hire' } (js/story.js).
  const gather = (back, x, say) => { const { place, skill } = x.gather; return { id: 'gather_' + place, t: S => `${x.title} (${GATHER.perWeek - triedThisWeek(S, place)} of ${GATHER.perWeek} left this week)`, show: S => !!S.flags.craft_open, day: true, time: 2, repeat: true, check: [skill, 3], ...(say.bonus ? { bonus: say.bonus } : {}),
    need: S => triedThisWeek(S, place) < GATHER.perWeek, needTxt: S => `${say.closed}. Again on day ${nextWeek(S)}`,
    ok: { txt: S => `${say.found} <b>Found: ${S.lastFind}.</b>`, fx: S => { tryOnce(S, place); S.lastFind = H.gather(S, place, true); }, go: back },
    fail: { txt: `${say.nothing} <b>You come back empty-handed.</b>`, fx: S => tryOnce(S, place), go: back } }; };
  window.WORLD = {
    startKnown: { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 },
    // Where the open world begins after chapter 1: you set out for Greyhold, so you arrive there, two days later.
    // day: 1 is the last day of chapter 1, so day 3 is two days after it; the count of chapter 1 goes on (js/engine.js enterWorld).
    start: { place: 'greyhold', day: 3, text: 'Two days over the pass. The beacon of Ysmund stays behind you for a long time: a gold spark, then a glow, then only a feeling between your shoulders. On the second evening you sleep in a shepherd\'s hut that smells of sheep. On the third morning you see smoke, a great deal of it, and under the smoke lies <b>Greyhold</b>.' },
    // x, y: position on the map (390 × 400 area). colour: the pin.
    places: {
      ysmund: { name: 'Ysmund', kind: 'Harbour town', hub: 'w_ysmund', x: 92, y: 222, colour: '#E0A040',
        desc: 'Frozen quays, crooked houses and the beacon on its cliff. Home, for now.', goods: ['Whale oil', 'Salted fish'] },
      camp: { name: 'Hvitmark Camp', kind: 'Rimeborn winter camp', hub: 'w_camp', x: 236, y: 96, colour: '#5E9A9B',
        desc: 'Tents of whalebone and hide on the white plain. The clans trade, and watch.', goods: ['Furs', 'Frost crystals', 'Whalebone'] },
      greyhold: { name: 'Greyhold', kind: 'Mining town', hub: 'w_greyhold', x: 318, y: 312, colour: '#B04A34',
        desc: 'Stone houses stacked up a grey mountainside, forges burning day and night.', goods: ['Iron ore', 'Tools'] },
      saltmere: { name: 'Saltmere', kind: 'Southern harbour', hub: 'w_saltmere', x: 128, y: 404, colour: '#8C7BB8',
        desc: 'Colourful merchant houses, striped sails and an abbey full of old star-charts.', goods: ['Wine', 'Spices', 'Cloth'] },
      ruin: { name: 'The Drowned Spire', kind: 'Old ruin', hub: 'w_ruin', x: 54, y: 90, colour: '#5B6E7C',
        desc: 'A half-sunken stone tower on a sea stack, reached only at low tide. Built by the same hands as the beacon?', goods: [],
        rumour: S => ['q_ruin', 'q_letter'].some(id => (S.quests || {})[id] === 'active') }
    },
    cityEvent: 0.2,   // the chance that a town has something for you after you arrive (see arrive below)
    // The chance of a road event on a journey, by the danger of the road (low, moderate, high), and how much more at night.
    roadEvent: { danger: [0.15, 0.25, 0.4], night: 0.1 },
    // days: travel time. danger: 0 low, 1 moderate, 2 high.
    routes: [
      { a: 'ysmund', b: 'camp', days: 1, danger: 1, deck: 'snow' },
      { a: 'ysmund', b: 'greyhold', days: 2, danger: 2, deck: 'pass' },
      { a: 'ysmund', b: 'saltmere', days: 3, danger: 0, deck: 'coast' },
      { a: 'camp', b: 'greyhold', days: 2, danger: 1, deck: 'snow' },
      { a: 'greyhold', b: 'saltmere', days: 3, danger: 1, deck: 'pass' },
      { a: 'ysmund', b: 'ruin', days: 1, danger: 2 }
    ]
  };


  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // A city event does not wait at the gate: you arrive in peace (perhaps just after a road event), and it
  // finds you while you go about the town, after one or two visits to an inn, a shop or the harbour.
  const arrive = place => S => {
    if (S.pendingCity) { S.pendingCity = false; S.cityIn = 1 + Math.floor(Math.random() * 2); return; }
    if (S.cityIn > 0 && --S.cityIn === 0 && Math.random() < window.WORLD.cityEvent) { const e = H.drawEvent(S, 'city_' + place, window.WORLD.places[place].hub); if (e) return e; }
  };
  const hubArt = S => (scenes[window.WORLD.places[S.place || 'ysmund'].hub] || {}).art || 'scene_frozen_kettle';
  const partyChoice = ids => ({ repeat: true, t: S => { const p = ids(S); if (!p.length) return ''; const id = S.exSite; return `Send ${p.map(m => m.name).join(' and ')} (${H.partyChance(S, id, p.map(m => m.id))}% chance, ${H.partyCost(S, id, p.map(m => m.id))} crowns wages)`; },
    show: S => ids(S).length > 0, need: S => S.gold >= H.partyCost(S, S.exSite, ids(S).map(m => m.id)), needTxt: 'Not enough crowns for their wages',
    txt: S => `${S.lastParty} shoulder their packs and set off for ${H.siteName(S.exSite)}. They will be back in ${window.WORLD.places[S.place].name} on day ${S.time.day + window.EXPED.sites[S.exSite].days}.`,
    fx: S => { const p = ids(S); S.lastParty = p.map(m => m.name).join(' and '); H.sendParty(S, S.exSite, p.map(m => m.id)); }, go: 'w_exped' });
  // The inn of each place: its scene, its picture, and how the story names it.
  const INN = { ysmund: ['w_ys_kettle', 'scene_frozen_kettle', 'the Frozen Kettle'], camp: ['w_camp_fire', 'scene_hvitmark', "the hunters' fire at Hvitmark"], greyhold: ['w_gh_inn', 'scene_greyhold_inn', 'the Lamp and Pick'], saltmere: ['w_sm_tavern', 'scene_saltmere_tavern', 'the Striped Sail'] };

  // The scenes that are rules more than story: waking up after a fight you lost, hiring, search parties, the Still Pool.
  const scenes = {
    w_travel: { art: 'scene_road_coast', title: 'On the Road', text: () => '', choices: [] },
    // You fell. Someone carries you to the inn of the place (from the Drowned Spire: back to Ysmund).
    ko: { art: S => INN[S.place === 'ruin' ? 'ysmund' : S.place][1], title: 'Carried to Safety',
      enter: S => { if (S.place === 'ruin') S.place = 'ysmund'; H.knockedOut(S); H.untilMorning(S); },
      text: S => `<p>Someone finds you in the snow and carries you to ${INN[S.place][2]}. They clean your wounds and sit you by the fire, and by morning you can stand again. Nobody asks for money, but everybody talks about it. <b>Full health, and what the fight did to you is gone. −${-window.RULES.death.rep} ${window.LANG.en.ui.factions[S.lastPatched]}. And a Brush with Death:</b> −4 maximum health and −1 on every check for ${window.RULES.death.days} days. Nothing cures it but time.</p>${H.tradeClosed(S, S.place) ? '<p>The people here have had enough of your trouble. <b>Their market is closed to you</b>, until you make your peace with them.</p>' : ''}`,
      choices: [{ t: 'Get up', go: S => INN[S.place][0] }] },
    w_hire: { art: S => (scenes[S.hireBack] || {}).art || 'scene_frozen_kettle', title: 'Looking for Hands',
      text: S => { const h = H.hires(S, S.place); return `<p>${h.length ? 'Word gets round that you are hiring. ' + (h.length === 1 ? 'Someone comes over to your table.' : 'Two people come over to your table.') : 'Nobody here is looking for work right now. Try again in a few days.'}</p>${h.map(m => `<p><b>${m.name}</b>, ${H.roleName(m.role)}, level ${m.lv}. ${m.motto}</p>`).join('')}`; },
      choices: [0, 1].map(i => ({ t: S => { const m = H.hires(S, S.place)[i]; return m ? `Hire ${m.name} (${H.roleName(m.role)}, ${m.wage} crowns a day)` : ''; }, show: S => !!H.hires(S, S.place)[i], repeat: true,
        need: S => H.seatFree(S), needTxt: 'No seat left on your cart', txt: S => `${S.lastHire} throws a bag on your cart. <b>${S.lastHire} joins your crew.</b> Wages are paid at the end of every journey.`,
        fx: S => { S.lastHire = H.hires(S, S.place)[i].name; H.hire(S, i); }, go: 'w_hire' })).concat([{ t: 'Back', go: S => S.hireBack || 'w_ysmund' }]) },
    w_exped: { art: hubArt, title: 'Search Parties',
      text: S => { const ids = H.sitesFrom(S, S.place), away = H.awayFrom(S, S.place);
        return `<p>Your crew gathers round. There are places near ${window.WORLD.places[S.place].name} where nobody goes any more, and that is exactly why there may be something left to find.</p>${ids.map(id => `<p><b>${H.siteName(id)}</b> (${window.EXPED.sites[id].days} ${window.EXPED.sites[id].days === 1 ? 'day' : 'days'}). ${H.siteDesc(id)}${H.partyAt(S, id).length ? ` <i>${H.partyAt(S, id).map(m => m.name).join(' and ')} ${H.partyAt(S, id).length > 1 ? 'are' : 'is'} out there now.</i>` : H.pickedClean(S, id) ? ` <i>Picked clean until day ${H.cleanUntil(S, id)}.</i>` : ''}</p>`).join('')}${away.length ? '' : H.present(S).length ? '' : '<p>Everyone in your crew is already out searching.</p>'}`; },
      choices: [0, 1, 2, 3].map(i => ({ repeat: true, t: S => { const id = H.sitesFrom(S, S.place)[i]; return id ? `Plan a search of ${H.siteName(id)}` : ''; },
        show: S => { const id = H.sitesFrom(S, S.place)[i]; return !!id && !H.partyAt(S, id).length && !H.pickedClean(S, id); }, need: S => H.present(S).length > 0, needTxt: 'Everyone is away',
        fx: S => { S.exSite = H.sitesFrom(S, S.place)[i]; }, go: 'w_exped_site' })).concat([
        { t: S => `Wait in town until the search party is back (day ${Math.min(...H.awayFrom(S, S.place).map(m => m.away.back))})`, show: S => H.awayFrom(S, S.place).length > 0, repeat: true,
          txt: 'You rest, mend your gear and watch the road.', fx: S => { H.waitForParty(S, S.place); }, go: S => window.WORLD.places[S.place].hub },
        { t: 'Back', go: S => window.WORLD.places[S.place].hub }]) },
    w_exped_site: { art: S => (window.IMAGES || {})['scene_' + S.exSite] ? 'scene_' + S.exSite : hubArt(S), title: 'Planning the Search',
      text: S => { const X = window.EXPED, site = X.sites[S.exSite];
        // The place itself was described one page back (Search Parties): here only what the search asks of your crew.
        return `<p>A search of <b>${H.siteName(S.exSite)}</b> takes ${site.days} ${site.days === 1 ? 'day' : 'days'} there and back. It needs ${({ survival: 'Survival', arms: 'Arms', lore: 'Lore' })[site.skill] || site.skill}. A ${site.roles.map(r => H.roleName(r).toLowerCase()).join(' or ')} helps, and so does every extra pair of hands. While they are gone, they do not help you on the road.</p>`; },
      choices: [0, 1, 2].map(i => partyChoice(S => { const p = H.present(S)[i]; return p ? [p] : []; }))
        .concat([partyChoice(S => H.present(S).length > 1 ? H.present(S) : []), { t: 'Back', go: 'w_exped' }]) }
  };

  // Choosing your skills again: one place on the coast, the Still Pool under Saltmere Abbey. First the story, then
  // a page that names every skill you would lose, and only then does it happen.
  const mine = S => H.classTalentsOf(S).map(id => (window.LANG.en.perks[id] || [id])[0]);
  scenes.w_pool = { art: 'scene_saltmere_abbey', title: 'The Still Pool',
    text: S => `<p>Sister Ada takes a lamp and leads you down, further than you thought the abbey went. At the bottom of the stairs lies a round pool, so still that the lamp seems to burn twice.</p><p>"Sailors come here," she says. "Widows. Once, a king. The water shows you the road you did not take. Step in, and you may take it after all. But it keeps the one you walked." She holds up the lamp and looks at you. "Most people look, and go home. That is allowed."</p><p><i>The pool gives back the points of all your class skills, to choose again. The abbey asks ${H.rethinkPrice(S)} crowns for the lamp oil.</i></p>`,
    choices: [{ t: 'Look into the water', show: S => H.canRethink(S), go: 'w_pool_sure' }, { t: 'Climb back up', go: 'w_sm_abbey' }] };
  scenes.w_pool_sure = { art: 'scene_saltmere_abbey', title: 'The Road You Did Not Take',
    text: S => { const m = mine(S); return `<p>Your own face looks up at you, and behind it somebody who chose differently at every turn. One step, and it is done.</p><p><b>You will forget ${m.length === 1 ? 'this skill' : `these ${m.length} skills`}: ${m.join(', ')}.</b> You get the points back to spend again. The skills of your folk and your origin stay.</p>`; },
    choices: [
      { t: S => `Yes, step in and forget them all (${H.rethinkPrice(S)} crowns)`, show: S => H.canRethink(S), repeat: true, need: S => S.gold >= H.rethinkPrice(S), needTxt: S => `Needs ${H.rethinkPrice(S)} crowns`,
        txt: 'The water is not cold. It is not anything. When you climb out, your hands feel new, as if they are waiting to hear what they are good at. <b>Your skill points are back. Spend them on the Skills page.</b>',
        fx: S => { S.gold -= H.rethinkPrice(S); H.rethink(S); }, go: 'w_sm_abbey' },
      { t: 'No, step back from the edge', go: 'w_sm_abbey' }] };

  // Choices that the rules make, for the story files.
  window.SERVICES = {
    gather,
    hire: here => ({ t: 'Look for people to hire', fx: S => { S.hireBack = here; }, go: 'w_hire' }),
    // From a town with a known site nearby, once you have crew.
    search: () => ({ t: 'Send out a search party', show: S => !!(S.crew || []).length && H.sitesFrom(S, S.place).length > 0, go: 'w_exped' }),
    pool: () => ({ t: 'Ask about the pool under the abbey', show: S => H.canRethink(S), go: 'w_pool' })
  };
  // The middle of a town (town: 'ysmund' in a story file): you have been there now, and later something may happen in the streets.
  // open: also when you open your journal here (resume in js/engine.js). Never gives anything twice.
  window.asTown = (scene, id) => { scene.enter = scene.open = S => { S.visited = S.visited || {}; S.visited[id] = 1; }; if (id !== 'ruin') scene.redirect = arrive(id); };

  // The order in which the decks are shuffled. The events come from the story files (deck: 'road').
  const decks = { city_ysmund: [], city_camp: [], city_greyhold: [], city_saltmere: [], road: [], snow: [], pass: [], night: [], coast: [] };
  // Events that were added later (late: true in a story file). Old heroes get them in their decks, once.
  const late = {};
  // Events of chapter 1 that come here too (openWorld in a story file), per deck. What you met in chapter 1 goes to the bottom of
  // the deck: first you see what is new. S.decks.city and S.decks.road are what was left of chapter 1's own decks.
  const shared = {};
  const metBefore = (S, id) => { const D = (window.CHAPTERS[1] || {}).deal || {}; return Object.keys(S.mem || {}).some(k => k.startsWith(id + '#')) || (D.city || []).includes(id) && !!S.decks.city && !S.decks.city.includes(id); };
  const metLast = (S, deck, met) => { const d = S.decks[deck], old = d.filter(id => met.includes(id)); S.decks[deck] = [...old, ...d.filter(id => !met.includes(id))]; };
  window.CHAPTERS.world = {
    id: 'world', title: 'The Rimewild', place: 'the Rimewild', start: 'w_ysmund',
    hub: S => window.WORLD.places[S.place || 'ysmund'].hub,
    scenes, encounters: {}, quests: {}, decks, late, shared,
    // The main quest card in the journal. Between two chapters it points the way to the next one (each chapter
    // file adds a stage to mainStages: when it applies, and the card, or null while the chapter's own quest runs).
    // When no stage applies, this card shows: you have played all there is, and the Rimewild is yours.
    main: { title: 'The Rimewild', type: 'Between the chapters', glyph: 'R', colour: '#5E9A9B', where: 'The Rimewild coast',
      text: S => S.flags.ch3_done ? 'The coast is quiet again, one way or another. Chapter 4 is still being written; until then, the Rimewild is yours.' : 'The roads are open.',
      steps: [], reward: 'The next chapter is still being written' },
    mainStages: [],
    clues: [], clueQuest: {},      // which quest a clue belongs to in the journal (the rest go with the main quest)
    echoes: [],
    init: S => { S.decks = S.decks || {}; const road = S.decks.road, all = Object.values(shared).flat(), met = all.filter(id => metBefore(S, id) || ((window.CHAPTERS[1].deal || {}).road || []).includes(id) && !!road && !road.includes(id));
      for (const k in decks) { S.decks[k] = shuffle(decks[k].slice()); metLast(S, k, met); } S.sharedEv = 1; S.visited = { ysmund: 1 }; S.lateIn = S.lateIn || {}; for (const k in late) late[k].forEach(id => { S.lateIn[id] = 1; }); },
    migrate: [S => {
      S.lateIn = S.lateIn || {}; S.decks = S.decks || {};
      for (const k in late) late[k].forEach(id => { if (S.lateIn[id]) return; S.lateIn[id] = 1; S.decks[k] = S.decks[k] || []; if (!S.decks[k].includes(id)) S.decks[k].splice(Math.floor(Math.random() * (S.decks[k].length + 1)), 0, id); });
      // The events of chapter 1 came here later (openWorld). A hero who was already on his way gets them once: new ones anywhere, old ones last.
      if (S.world && !S.sharedEv) { S.sharedEv = 1; for (const k in shared) shared[k].forEach(id => { const d = S.decks[k] = S.decks[k] || []; if (!d.includes(id)) d.splice(metBefore(S, id) ? 0 : Math.floor(Math.random() * (d.length + 1)), 0, id); }); }
      // Saves from before chapter 3: the task of chapter 2 stayed open then. Now it is done.
      if (S.flags && S.flags.outcome2 && (S.quests || {}).q_hollow === 'active') S.quests.q_hollow = 'done';
    }]
  };
})();

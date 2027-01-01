// The Rimewild: how the open world works. The map itself, with its names and numbers, stands in data/world.js; what happens
// there stands in the story files (data/story). Here: arriving in a town, gathering, hiring, search parties, the decks of
// events, and the words with which the stories ask about falling and the Still Pool. The sentences stand in data/lang-en.js.
(function () {
  const W = window.WORLD, U = window.LANG.en.ui;
  const fill = (k, o) => U[k].replace(/\{(\w+)\}/g, (m, n) => o[n]), days = n => fill(n === 1 ? 'oneDayLong' : 'moreDaysLong', { n });
  // A hire's face when it exists (data/images.js), next to their name.
  const face = m => { const src = m.face && (window.IMAGES || {})[m.face]; return src ? `<img src="${src}" alt="" style="float:left;width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:50% 15%;margin:2px 10px 4px 0;box-shadow:0 0 0 2px #C99A4A">` : ''; };
  const hub = S => W.places[S.place || 'ysmund'].hub, names = l => l.map(m => m.name).join(U.andWord);

  // ---------- gathering: at its own place, up to W.gather.perWeek tries a week, and a failed try finds nothing ----------
  const week = S => Math.floor(((S.time ? S.time.day : 1) - 1) / 7);
  const triedThisWeek = (S, k) => { const g = S.gathered || {}; return g.week === week(S) ? (g[k] || 0) : 0; };
  const tryOnce = (S, k) => { if ((S.gathered || {}).week !== week(S)) S.gathered = { week: week(S) }; S.gathered[k] = (S.gathered[k] || 0) + 1; };
  const nextWeek = S => week(S) * 7 + 8;
  // A story file puts it in a scene with { gather: { place, skill }, title, found, nothing, closed } (js/story.js).
  const gather = (back, x, say) => { const { place, skill } = x.gather, most = W.gather.perWeek; return { id: 'gather_' + place, t: S => fill('gatherLeft', { t: x.title, n: most - triedThisWeek(S, place), m: most }), show: S => !!S.flags.craft_open, day: true, time: 2, repeat: true, check: [skill, 3], ...(say.bonus ? { bonus: say.bonus } : {}),
    need: S => triedThisWeek(S, place) < most && H.roomFor(S, window.CRAFT.gather[place].common), needTxt: S => triedThisWeek(S, place) < most ? window.LANG.en.ui.suppliesFull : fill('gatherAgain', { t: say.closed, d: nextWeek(S) }),
    ok: { txt: S => fill('gatherFound', { t: say.found, f: S.lastFind }), fx: S => { tryOnce(S, place); S.lastFind = H.gather(S, place, true); }, go: back },
    fail: { txt: fill('gatherNothing', { t: say.nothing }), fx: S => tryOnce(S, place), go: back } }; };

  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // A city event does not wait at the gate: you arrive in peace (perhaps just after a road event), and it
  // finds you while you go about the town, after one or two visits to an inn, a shop or the harbour.
  const arrive = place => S => {
    if (S.pendingCity) { S.pendingCity = false; S.cityIn = 1 + Math.floor(Math.random() * 2); return; }
    if (S.cityIn > 0 && --S.cityIn === 0 && Math.random() < W.cityEvent) { const e = H.drawEvent(S, 'city_' + place, W.places[place].hub); if (e) return e; }
  };

  // ---------- hiring and search parties: scenes that the rules fill in ----------
  const hubArt = S => (scenes[hub(S)] || {}).art || 'scene_frozen_kettle';
  const partyChoice = ids => ({ repeat: true, t: S => { const p = ids(S); if (!p.length) return ''; const l = p.map(m => m.id); return fill('exSend', { n: names(p), c: H.partyChance(S, S.exSite, l), w: H.partyCost(S, S.exSite, l) }); },
    show: S => ids(S).length > 0, need: S => S.gold >= H.partyCost(S, S.exSite, ids(S).map(m => m.id)), needTxt: U.exNoWages,
    txt: S => fill('exGone', { n: S.lastParty, s: H.siteName(S.exSite), p: W.places[S.place].name, d: S.time.day + window.EXPED.sites[S.exSite].days }),
    fx: S => { const p = ids(S); S.lastParty = names(p); H.sendParty(S, S.exSite, p.map(m => m.id)); }, go: 'w_exped' });
  const site = (S, i) => H.sitesFrom(S, S.place)[i], hand = (S, i) => H.hires(S, S.place)[i];
  const siteText = (S, id) => { const out = H.partyAt(S, id); return `<p><b>${H.siteName(id)}</b> (${days(window.EXPED.sites[id].days)}). ${H.siteDesc(id)}${out.length ? ` <i>${fill(out.length > 1 ? 'exOutMany' : 'exOutOne', { n: names(out) })}</i>` : H.pickedClean(S, id) ? ` <i>${fill('exClean', { d: H.cleanUntil(S, id) })}</i>` : ''}</p>`; };

  const scenes = {
    w_travel: { art: 'scene_road_coast', title: U.onTheRoad, text: () => '', choices: [] },
    w_hire: { art: S => (scenes[S.hireBack] || {}).art || 'scene_frozen_kettle', title: U.hireTitle,
      text: S => { const h = H.hires(S, S.place); return `<p>${U[h.length ? h.length === 1 ? 'hireOne' : 'hireTwo' : 'hireNobody']}</p>${h.map(m => `<p>${face(m)}<b>${m.name}</b>, ${fill('hireWho', { r: H.roleName(m.role), f: m.folk ? window.LANG.en.races[m.folk].name : '', l: m.lv, m: m.motto }).replace(/^, /, '')}</p>`).join('')}`; },
      choices: [0, 1].map(i => ({ t: S => { const m = hand(S, i); return m ? fill('hireHim', { n: m.name, r: H.roleName(m.role), w: m.wage }) : ''; }, show: S => !!hand(S, i), repeat: true,
        need: S => H.seatFree(S), needTxt: U.hireNoSeat, txt: S => fill('hireDone', { n: S.lastHire }),
        fx: S => { S.lastHire = hand(S, i).name; H.hire(S, i); }, go: 'w_hire' })).concat([{ t: U.goBack, go: S => S.hireBack || 'w_ysmund' }]) },
    w_exped: { art: hubArt, title: U.exTitle,
      text: S => `<p>${fill('exIntro', { p: W.places[S.place].name })}</p>${H.sitesFrom(S, S.place).map(id => siteText(S, id)).join('')}${H.awayFrom(S, S.place).length || H.present(S).length ? '' : `<p>${U.exAllOut}</p>`}`,
      choices: [0, 1, 2, 3].map(i => ({ repeat: true, t: S => { const id = site(S, i); return id ? fill('exPlan', { s: H.siteName(id) }) : ''; },
        show: S => { const id = site(S, i); return !!id && !H.partyAt(S, id).length && !H.pickedClean(S, id); }, need: S => H.present(S).length > 0, needTxt: U.exAway,
        fx: S => { S.exSite = site(S, i); }, go: 'w_exped_site' })).concat([
        { t: S => fill('exWait', { d: Math.min(...H.awayFrom(S, S.place).map(m => m.away.back)) }), show: S => H.awayFrom(S, S.place).length > 0, repeat: true,
          txt: U.exWaited, fx: S => { H.waitForParty(S, S.place); }, go: S => W.places[S.place].hub },
        { t: U.goBack, go: S => W.places[S.place].hub }]) },
    w_exped_site: { art: S => (window.IMAGES || {})['scene_' + S.exSite] ? 'scene_' + S.exSite : hubArt(S), title: U.exSiteTitle,
      // The place itself was described one page back (Search Parties): here only what the search asks of your crew.
      text: S => { const x = window.EXPED.sites[S.exSite]; return `<p>${fill('exNeeds', { s: H.siteName(S.exSite), d: days(x.days), k: window.LANG.en.skills[x.skill] || x.skill, r: x.roles.map(r => H.roleName(r).toLowerCase()).join(U.orWord) })}</p>`; },
      choices: [0, 1, 2].map(i => partyChoice(S => { const p = H.present(S)[i]; return p ? [p] : []; }))
        .concat([partyChoice(S => H.present(S).length > 1 ? H.present(S) : []), { t: U.goBack, go: 'w_exped' }]) }
  };

  // Choices that the rules make, for the story files: { service: 'hire' }.
  window.SERVICES = {
    gather,
    hire: here => ({ t: U.hireLook, fx: S => { S.hireBack = here; }, go: 'w_hire' }),
    // From a town with a known site nearby, once you have crew.
    search: () => ({ t: U.exLook, show: S => !!(S.crew || []).length && H.sitesFrom(S, S.place).length > 0, go: 'w_exped' })
  };

  // ---------- words for the stories (show: 'pool.open', {fall.days}): after a fight you lost, and the Still Pool ----------
  const forget = S => H.classTalentsOf(S).map(id => (window.LANG.en.perks[id] || [id])[0]);
  Object.assign(window.STORY_RULES = window.STORY_RULES || {}, {
    fall: { days: () => window.RULES.death.days, rep: () => -window.RULES.death.rep, market_closed: S => H.tradeClosed(S, S.place) },
    pool: { open: S => H.canRethink(S), price: S => H.rethinkPrice(S), skills: S => forget(S).join(', '), count: S => forget(S).length }
  });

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
    hub,
    scenes, encounters: {}, quests: {}, decks, late, shared,
    // The main quest card in the journal. Between two chapters it points the way to the next one (each chapter
    // file adds a stage to mainStages: when it applies, and the card, or null while the chapter's own quest runs).
    // When no stage applies, this card shows: you have played all there is, and the Rimewild is yours.
    main: Object.assign({}, W.main, { text: S => S.flags.ch3_done ? W.main.textDone : W.main.text, steps: [] }),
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

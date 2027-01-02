// Heroes from older versions: what has to be put right before you can play on. Runs every time a hero is opened (from the
// phone, from a file or from online), so every repair looks for itself whether it is still needed.
//
// Something changed that old heroes know differently? Add a repair at the END of REPAIRS, and a test in
// tests/old-saves.test.js. Never change or remove a repair: somebody may open a hero from long ago.
// New events for worlds that are already being played: only a line in NEW_EVENTS.
//
// E is what the engine lends. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).oldSaves = function (E) {
  const { R, blessings, reshuffle, classTalents, forgetTalents, reconcile } = E;
  const SAVE_V = window.SAVEFILE.SAVE_V;

  // Events that came later: [deck, scene]. They go on top of the decks a world already has, once. s.evV counts how many
  // of these groups a hero has had; a new hero starts with all of them.
  const NEW_EVENTS = [
    // 1. what you find when you take things apart
    [['city_ysmund', 'wv_ct_strongbox'], ['city_greyhold', 'wv_ct_strongbox'], ['city_saltmere', 'wv_ct_strongbox'], ['road', 'wv_rd_sledge']],
    // 2. Craften v3: somebody shares a dish with you (a rumour you tasted)
    [['city_ysmund', 'wv_ct_cookstall'], ['city_greyhold', 'wv_ct_cookstall'], ['city_saltmere', 'wv_ct_cookstall'], ['city_camp', 'wv_cp_supper'], ['road', 'wv_rd_shared']],
    // 3. Craften v3: stories that teach a recipe or bring a thing to take apart
    [['city_ysmund', 'wv_ct_spilled'], ['city_ysmund', 'wv_ct_widow'], ['city_greyhold', 'wv_gh_assayer'],
     ['city_greyhold', 'wv_gh_belt'], ['city_saltmere', 'wv_sm_kitchen'], ['city_saltmere', 'wv_sm_vellum'],
     ['city_saltmere', 'wv_sm_pawn'], ['city_camp', 'wv_cp_bowyer'], ['city_camp', 'wv_cp_tales'],
     ['road', 'wv_rd_peddler'], ['road', 'wv_rd_milestone'], ['snow', 'wv_sn_trapper'], ['snow', 'wv_sn_crampons'],
     ['pass', 'wv_ps_forge'], ['coast', 'wv_cs_saltpans'], ['coast', 'wv_cs_driftwood'], ['night', 'wv_nt_boglights']]
  ];

  // In this order. A name, and what it does with the hero (s).
  const REPAIRS = [
    // Heroes from before 0.1.3 had no number of their own.
    ['number', s => { if (!window.SAVEFILE.isId(s.uid)) s.uid = window.SAVEFILE.newId(); }],

    // Sleeping used to add a Blessing every night, without end. Decks from then go back to the limit.
    ['blessings', s => { if (blessings(s) > R.maxBlessings) { let n = 0; s.extra = s.extra.filter(c => c !== 'blessing' || ++n <= R.maxBlessings); reshuffle(s); } }],

    // Chapters can bring their own repairs (chapter.migrate: functions of the hero).
    ['chapter', s => ((window.CHAPTERS[s.world ? 'world' : s.chapter] || {}).migrate || []).forEach(f => f(s))],

    ['ability points', s => { if (s.abilityPts == null) s.abilityPts = s.skillPts || 0; }],

    // Heroes already in the open world get the end page of chapter 1 for the journal (as far as it is known).
    ['chapter 1 in the journal', s => {
      if (!s.world || s.chapters || !s.flags || !s.flags.outcome) return;
      const C = window.CHAPTERS[1] || {}, st = s.stats || {};
      s.chapters = [{ n: 1, title: C.title || 'The Dark Beacon', outcome: s.flags.outcome,
        stars: { 'The True Light': 4, 'Light Without Answers': 3, 'A Bitter Flame': 2 }[s.flags.outcome] || 2,
        level: s.level, day: s.day || 1, tests: st.tests || 0, passed: st.passed || 0,
        clues: (C.clues || []).filter(k => s.flags[k]).length, quests: 0, rep: Object.assign({}, s.rep) }];
    }],

    // Players who already travelled know the map: no 'New' mark for them.
    ['map seen', s => { if (s.flags && Object.keys(s.visited || {}).length > 1) s.flags.map_seen = true; }],

    // A class can get more health in an update (2 January: Mage +1, Alchemist +2). Nobody has less than a new hero of that level.
    ['health of the class', s => {
      const c = R.classes[s.cls], least = c ? c.hp + ((R.races[s.race] || {}).hp || 0) + 2 * ((s.level || 1) - 1) : 0, more = least - s.baseHp;
      if (more > 0) { s.baseHp += more; if (s.hp > 0) s.hp += more; }
    }],

    ['cured', s => { s.cured = s.cured || []; }],

    // From before every choice had a name of its own (data/choice-names.js).
    ['choice names', s => { if (s.memV !== 3) nameChoices(s); }],

    ['version', s => { s.v = SAVE_V; }],

    ['new events', s => {
      if (!s.world || !s.decks) return;
      const D = window.CHAPTERS.world.decks;
      for (let v = s.evV || 0; v < NEW_EVENTS.length; v++) {
        for (const [d, id] of NEW_EVENTS[v]) if (s.decks[d] && D[d].includes(id) && !s.decks[d].includes(id)) s.decks[d].push(id);
        s.evV = v + 1;
      }
    }],

    // Talents from before the tree of choices: back to points, once, to spend again.
    ['skill tree', s => { if (s.treeV !== 2) { if (s.perks.some(id => classTalents(s.cls).includes(id))) { forgetTalents(s); s.treeNews = true; } s.treeV = 2; } }],

    // Adaptable used to give back only what it cost.
    ['adaptable', s => { if (s.perks.includes('adaptable') && s.adapted !== 2) { s.talentPts = (s.talentPts || 0) + 1; s.adapted = 2; } }],

    // Skills that cure something do so once, when learned. Heroes from before a cure existed get it now, once.
    ['cures', s => s.perks.forEach(id => { const fx = (R.perks[id] || {}).fx || {}; if (fx.cures && !s.cured.includes(id)) { fx.cures.forEach(c => delete s.conditions[c]); s.cured.push(id); } })]
  ];

  // A choice used to be remembered by its place in the scene, and later by its text. What the hero remembered before is
  // kept in s.memOld for a few versions.
  function nameChoices(s) {
    const old = window.OLD_CHOICES, name = k => { const i = String(k).indexOf('#'), n = i > 0 && (old[k.slice(0, i)] || {})[k.slice(i + 1)]; return n ? k.slice(0, i + 1) + n : k; };
    const all = o => { const m = {}; for (const k in o) m[name(k)] = o[k]; return m; };
    if (Object.keys(s.mem || {}).length) s.memOld = s.mem;
    s.mem = all(s.mem || {}); if (s.tried) s.tried = all(s.tried);
    if (s.lastTry) s.lastTry = name(s.lastTry);
    // A test or an outcome that was still on the screen.
    for (const at of [s.step && s.step.at, ...(s.tests || []).map(t => t && t.p && t.p.at)]) if (at && at.key) at.key = name(at.key);
    s.memV = 3;
  }

  function fixup(s) { REPAIRS.forEach(([, repair]) => repair(s)); return reconcile(s); }

  // What a new hero starts with, so that no repair touches it.
  const freshMarks = () => ({ memV: 3, treeV: 2, evV: NEW_EVENTS.length });

  return { fixup, freshMarks };
};

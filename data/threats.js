// Threats on the map: dens, camps and beasts you can go and fight on purpose, between the chapters.
// Each one sits near a place (near). From that place a hunt takes part of the day (time); you fight
// (enemies, scaled like every fight by the place and by you), and win a reward. Then it is quiet for
// a few days (respawn) before something moves in again. A threat shows on the map once you know its place.
//   x, y    where on the map (the map is 390 × 520)
//   night   only at night (true) or any time
//   edge    how many levels above the place this one fights (rules: scale.threatEdge if not set)
(function () {
  window.THREATS = {
    wolf_den: { name: 'The Wolf Den', kind: 'Wolf den', near: 'camp', x: 196, y: 186, art: 'scene_icewood',
      enemies: ['frost_wolf', 'frost_wolf', 'frost_wolf'], time: 2, respawn: 5, edge: 3,
      desc: 'A hollow under the roots of a fallen pine, littered with bones. The pack hunts the Hvitmark herds.',
      text: 'The tracks lead to a hollow under the roots of a fallen pine. Bones lie in the snow. Three pairs of yellow eyes open in the dark.',
      won: 'The pack is broken. The Rimeborn will hear that their herds can graze again.',
      reward: { gold: 6, mats: { hide: 2 }, rep: { rimeborn: 1 } } },
    reaver_camp: { name: 'Reaver Camp', kind: 'Bandit camp', near: 'greyhold', x: 252, y: 250, art: 'scene_road_pass',
      enemies: ['road_reaver', 'road_reaver', 'road_reaver'], time: 2, respawn: 7, edge: 1,
      desc: 'Smoke rises from a gully above the pass. The road reavers who rob the ore carts sleep there.',
      text: 'In a gully above the pass, a fire burns low between stolen ore carts. Three reavers look up from their dice.',
      won: 'Among the stolen goods you find a purse and a lump of good ore. The pass is safer, for a while.',
      reward: { gold: 15, mats: { iron_ore: 1, coal: 1 }, rep: { guild: 1 } } },
    bear_farm: { name: "A Bear at Kelda's Farm", kind: 'Beast', near: 'saltmere', x: 214, y: 446, art: 'scene_road_coast',
      enemies: ['ice_bear'], time: 2, respawn: 8, edge: 3,
      desc: "A great white bear has come down from the ice and is breaking into Kelda's sheepfold every night.",
      text: "Kelda's sheepfold is a ruin of splinters. The bear stands in the middle of it, as big as a boat, and turns its head towards you.",
      won: 'Kelda presses a pot of honey and some coins into your hands. Her children want to touch the bear.',
      reward: { gold: 10, mats: { whale_fat: 1 }, rep: { merchants: 1 } } },
    barrow: { name: 'The Restless Barrow', kind: 'Haunted barrow', near: 'ysmund', x: 50, y: 292, art: 'scene_pale_silence',
      enemies: ['barrow_shade', 'barrow_shade'], time: 1, respawn: 6, night: true, edge: 0,
      desc: 'An old grave mound south of Ysmund. On dark nights, frost-white figures walk around it.',
      text: 'The barrow is white with frost, though no snow fell tonight. Two figures stand at its foot, perfectly still, waiting.',
      won: 'The figures fall to frost and drift away. In the grass where they stood lies a shard of blue ice.',
      reward: { gold: 8, mats: { frost_crystal: 1 } } }
  };

  const C = window.CHAPTERS.world; if (!C) return;
  const T = window.THREATS;
  const state = (S, id) => (S.threats = S.threats || {})[id] = (S.threats || {})[id] || { n: 0, until: 0 };
  const day = S => S.time ? S.time.day : 1;
  const hub = S => window.WORLD.places[S.place || 'ysmund'].hub;
  C.threats = T;
  for (const id in T) {
    const t = T[id];
    C.encounters['th_' + id] = { enemies: t.enemies, title: t.name, win: 'w_th_won', edge: t.edge,
      winFx: S => { const st = state(S, id); st.n++; st.until = day(S) + t.respawn; S.lastThreat = id;
        const r = t.reward; S.gold += r.gold || 0; for (const m in r.mats || {}) H.giveMat(S, m, r.mats[m]);
        // Through the reputation rules, like every other change: slower near the top, and a rival that notices. What it really gave is what you read.
        const had = Object.assign({}, S.rep); for (const f in r.rep || {}) H.repChange(S, f, r.rep[f], { k: 'story', w: `a hunt: ${t.name}` });
        S.lastThreatRep = {}; for (const f in S.rep) { const d = S.rep[f] - (had[f] || 0); if (d) S.lastThreatRep[f] = d; } } };
    C.scenes['w_th_' + id] = { art: t.art, title: t.name,
      enter: S => { H.passTime(S, t.time); },
      text: () => `<p>${t.text}</p>`,
      choices: [{ t: 'Attack', fight: 'th_' + id, repeat: true },   // repeat: it comes back after some days, so an old win must not close the fight
        { t: S => `Back to ${window.WORLD.places[t.near].name}`, go: hub }] };
  }
  const words = S => { const t = T[S.lastThreat], r = t.reward, bits = [];
    if (r.gold) bits.push(`+${r.gold} crowns`);
    for (const m in r.mats || {}) bits.push(`+${r.mats[m]} ${(window.LANG.en.mats[m] || [m])[0]}`);
    const rep = S.lastThreatRep || r.rep || {}; for (const f in rep) bits.push(`${rep[f] > 0 ? '+' : '−'}${Math.abs(rep[f])} ${window.LANG.en.ui.factions[f]}`);
    return bits.join(', '); };
  C.scenes.w_th_won = { art: S => T[S.lastThreat].art, title: 'The Way Is Clear',
    text: S => `<p>${T[S.lastThreat].won} <b>${words(S)}.</b></p><p><i>It will be quiet here until day ${state(S, S.lastThreat).until}.</i></p>`,
    choices: [{ t: S => `Back to ${window.WORLD.places[T[S.lastThreat].near].name}`, go: hub }] };
})();

// Fights: who is there, the turns, what each action does, the battle report, and the screen of a fight.
// The numbers stand in data/rules.js (combat, actions) and data/enemies.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).fights = function (E) {
  const { R, addXp, chapter, ui, passive, crewWith, foeName, save, levelGate, render, skill, iname, pname, L, sname, maxhp,
    passiveFrom, edge, H, clamp, showCheck, isClassCard, checkGoals, val, W, parchment, esc, chip, goldBtn, $, go,
    screen, hud, nav, bindChrome, moodAll, CV, tryAgain, backToStep, ename, darkChip, slot, itemIcon, refPic, coach,
    buzz } = E;

  // ---------- fights ----------
  // What a test in a fight teaches you: 2 xp when it works, 1 when it does not, as everywhere. But the same lesson pays once,
  // as it does outside a fight (t.practice), so standing still or running in circles is no way to grow (tests/fight-xp.test.js).
  //   - An attack always counts: it brings the end of the fight closer. Any other move (guard, rally, scare, mend, run)
  //     counts the first time in this fight.
  //   - Did you run from this meeting, or fall in it? Then what you learned is kept (S.lessons), and the next try pays only for
  //     what goes beyond it. Winning closes the meeting, and an event that comes round again is a new one (drawEvent).
  const lessonKey = () => (E.S.fight.scene || E.S.scene) + '|' + E.S.fight.key;
  function learnInFight(id, ok) {
    const S = E.S;
    const F = S.fight, a = R.actions[id] || {};
    if (!a.dmg && !a.execute) { F.taught = F.taught || {}; if (F.taught[id]) return; F.taught[id] = 1; }
    const was = F.learned || 0, known = (S.lessons || {})[lessonKey()] || 0;
    F.learned = was + (ok ? 2 : 1); addXp(S, Math.max(0, F.learned - Math.max(was, known)));
  }
  function keepLessons() { const S = E.S; const k = lessonKey(), n = S.fight.learned || 0; if (n > ((S.lessons || {})[k] || 0)) (S.lessons = S.lessons || {})[k] = n; }
  function startFight(key) {
    const S = E.S;
    const enc = chapter().encounters[key];
    const lv = threat(key), seen = {};
    S.fight = { key, lv, scene: S.scene, enemies: enc.enemies.map((id, i) => { const E = R.enemies[id], hp = Math.round(E.hp * (1 + R.scale.hp * (lv - 1)) * (1 + R.scale.gearHp * gearExtra()));   // and a little tougher for every point of your gear
        // A crowd (rules: combat.crowd): three or more at once are each a little weaker, so a pack is hard, not hopeless.
        const crowd = enc.enemies.length >= R.combat.crowd.from && !E.boss ? R.combat.crowd : null;
        const hpC = crowd ? Math.max(2, Math.round(hp * crowd.hp)) : hp;
        const e = { id, n: i, hp: hpC, max: hpC, dmg: Math.max(1, E.dmg + Math.floor((lv - 1) / R.scale.dmgEvery) + (!E.boss && lv >= R.scale.tough.from ? R.scale.tough.dmg : 0) + (crowd ? crowd.dmg : 0)), dc: E.dc + Math.floor((lv - 1) / R.scale.dcEvery), stun: false, cond: {} };
        return withVariant(e, enc.enemies.slice(0, i), seen); }), log: [{ r: 1, t: ui('fightStart'), k: '' }], round: 1, uses: {}, guard: !!passive(S, 'shieldWall'), lastStand: false, hp0: S.hp, perks: {} };
    if (enc.start) { const r = enc.start(S); const b = S.fight.enemies[0]; b.hp -= Math.min(r.dmg, Math.floor(b.max * R.scale.allyCap)); /* allies weaken a boss, never most of it */ S.fight.log = r.log.map(t => ({ r: 1, t, k: 'good' })).concat(S.fight.log); }
    if (lv > 1) S.fight.log.unshift({ r: 1, t: ui('foesLevel', { n: lv }), k: 'bad' });
    const g = window.CARAVAN && S.crew && crewWith(S, 'guard'); if (g) { const b = S.fight.enemies[0]; b.hp -= g.lv; S.fight.log.unshift({ r: 1, t: ui('guardStrikes', { n: g.name, d: g.lv }), k: 'good' }); }
    const F = S.fight; rollInitiative(F);
    F.log.unshift({ r: 1, t: ui('initLine', { n: F.init, l: byInit(F.enemies).map(e => `${foeName(e)} ${e.init}`).join(', ') }), k: '' });
    enemyTurns(living().filter(quicker)); if (S.hp < 1) S.hp = 1;      // a first strike can hurt, not fell you
    S.inter = null; S.step = null; save(); levelGate(render);
  }
  const living = () => E.S.fight.enemies.filter(e => e.hp > 0);
  // Gives an ordinary enemy a random variant of its type (rules: variants), different from the others of its kind.
  function withVariant(e, _before, seen) {
    const E = R.enemies[e.id]; if (E.boss || (R.unique || []).includes(e.id)) return e;
    const all = (R.variants || {})[E.type]; if (!all || Math.random() >= (R.variantChance || 0)) return e;
    const taken = seen[e.id] = seen[e.id] || [];
    const pool = Object.keys(all).filter(v => !taken.includes(v) && !(all[v].rare && Math.random() < 0.6));
    if (!pool.length) return e;
    const v = pool[Math.floor(Math.random() * pool.length)], V = all[v]; taken.push(v);
    e.v = v; e.hp = e.max = Math.max(2, Math.round(e.max * (1 + (V.hp || 0))));
    e.dmg = Math.max(1, e.dmg + (V.dmg || 0)); e.dc = Math.max(1, e.dc + (V.dc || 0));
    return e;
  }
  // How strong the enemies of a fight are: the place you are in (data/rules.js, scale.places; chapter 1 is 1,
  // chapter 2 under Greyhold is 4), or your level when that is higher. Gear better than your start adds a
  // level for every few points (gearEdge): it makes you stronger, and your enemies a little too.
  function threat(key, place) {
    const S = E.S;
    const T_ = R.scale, area = (/^c3_/.test(key) ? T_.chapter3 : /^c2_/.test(key) ? T_.chapter2 : S.world ? (T_.places[place || S.place] || 1) : 1) + (/^th_/.test(key) ? ((chapter().encounters[key] || {}).edge ?? T_.threatEdge) : 0);
    return Math.max(area, S.level + gearEdge());
  }
  // How much better your gear is than what your class starts with: weapon damage, armour and skill damage added
  // up. Enemies grow with a part of it (rules: scale.gearEvery), so better gear still pays, but never makes it easy.
  // Only what helps you counts: armour, and the damage of the attack your class fights with. A mage with a sword does not
  // make enemies stronger.
  function gearScore(gear) {
    const S = E.S;
    const sk = (R.classes[S.cls] || {}).strike || 'arms', own = R.actions['attack_' + S.cls] || R.actions.attack; let n = 0;
    for (const slot in gear || {}) { const it = R.items[gear[slot]] || {}; n += (own.weapon ? it.weaponDmg || 0 : 0) + (it.armour || 0) + ((it.skillDmg || {})[sk] || 0); }
    return n;
  }
  const gearExtra = () => Math.max(0, gearScore(E.S.gear) - gearScore((R.classes[E.S.cls] || {}).gear));
  function gearEdge() { return Math.floor(gearExtra() / R.scale.gearEvery); }
  const eDmg = e => e.dmg != null ? e.dmg : R.enemies[e.id].dmg;
  const eDc = e => e.dc != null ? e.dc : R.enemies[e.id].dc;
  function isBoss() { const S = E.S; return !!chapter().encounters[S.fight.key].boss; }
  function fightActions() {
    const S = E.S;
    const F = S.fight, acts = [];
    const add = (id, extra) => acts.push(Object.assign({ id }, R.actions[id] || {}, extra || {}));
    // Your basic attack: with Arms, or with the skill your class fights with (rules: classes.strike) when that is
    // better. A Rogue cuts from the shadows with Stealth, a Mage casts with Arcana, an Alchemist throws a vial.
    const own = (R.classes[S.cls] || {}).strike;
    add(own && R.actions['attack_' + S.cls] && skill(S, own, true) > skill(S, 'arms', true) ? 'attack_' + S.cls : 'attack');
    S.perks.forEach(p => { const a = ((R.perks[p] || {}).fx || {}).action; if (a && R.actions[a]) add(a, { perk: p }); });
    if (isBoss()) { const best = R.actions.climb.best.reduce((a, b) => skill(S, b, true) > skill(S, a, true) ? b : a); add('climb', { skill: best }); }
    const allSilence = living().every(e => R.enemies[e.id].type === 'silence');
    if (!isBoss() && !allSilence) add('intimidate');
    if (!isBoss()) add('flee', { auto: !!passive(S, 'fleeAuto'), skill: fleeSkill() });
    // Anything in your Pack that heals, hurts or gets you out, but not food.
    Object.keys(S.items).filter(k => S.items[k] > 0).forEach(k => { const it = R.items[k] || {};
      if (it.kind !== 'use' || it.food || !(it.heal || it.dmg || it.escape || it.stun || it.cond || it.cures || it.causes) || (it.escape && isBoss())) return;
      acts.push({ id: 'item_' + k, item: k, auto: true }); });
    return acts.filter(a => {
      if (a.needs === 'bow' && !(R.items[S.gear.main] || {}).bow) return false;
      if (a.uses && (F.uses[a.id] || 0) >= a.uses) return false;
      if (a.firstRound && F.round > 1) return false;
      if ((a.escape) && isBoss()) return false;
      if (a.crew && !(S.crew || []).some(m => !m.away)) return false;
      if (a.pay && S.gold < a.pay) return false;
      if (a.leaves) { const t = aimed(); if (!t || R.enemies[t.id].type !== 'human' || R.enemies[t.id].boss) return false; }
      return true;
    });
  }
  function actionLabel(a) {
    const S = E.S;
    if (a.item) return iname(a.item);
    if (a.perk) return pname(a.perk);
    // Each boss has its own way past: "climb" is worded per encounter (actions.climb_<encounter>).
    if (a.id === 'climb' && S.fight) return L().actions['climb_' + S.fight.key] || L().actions.climb_any;
    return L().actions[a.id] || a.id;
  }
  function actionSub(a) {
    const S = E.S;
    const F = S.fight;
    if (a.item) return `${ui('item')} ×${S.items[a.item]}`;
    if (a.id === 'flee' && a.auto) return ui('always');
    const d = a.item ? 0 : attackDmg(a, aimed());
    if (a.auto) return [a.pay ? ui('payN', { n: a.pay }) : '', a.uses ? ui('usesLeft', { n: a.uses - (F.uses[a.id] || 0) }) : '', d ? ui('atkDmg', { n: d }) : ''].filter(Boolean).join(' · ');
    let s = `${sname(a.skill)} ${skill(S, a.skill, true)} vs ${actionDc(a)}`;
    if (d) s += ` · ${ui(a.aoe ? 'atkDmgEach' : 'atkDmg', { n: d })}`;
    const hc = hpCostOf(a); if (hc) s += ` · −${hc}♥`;
    if (a.uses) s += ` · ${a.uses - (F.uses[a.id] || 0)}×`;
    return s;
  }
  // The damage an attack does before the card: its own, the weapon's, gear that sharpens its skill, and against the
  // Silence fire and silver. A good card adds up to 2 on top (see act).
  function attackDmg(a, t) {
    const S = E.S;
    if (a.execute || a.heal || a.guard || a.inspire || a.flee || a.escape || a.leaves || !a.dmg) return 0;
    let d = a.dmg || 0;
    if (a.weapon) d += ((R.items[(S.gear || {}).main] || {}).weaponDmg || 0) + (passive(S, 'weaponDmg') || 0);
    if (a.skill) for (const sl in S.gear || {}) d += ((R.items[S.gear[sl]] || {}).skillDmg || {})[a.skill] || 0;
    if (t && R.enemies[t.id].type === 'silence') { if (a.fire) d += 2; if (a.weapon) d += (R.items[S.gear.main] || {}).silenceDmg || 0; }
    if (t && a.weapon) d += ((R.items[(S.gear || {}).main] || {}).vs || {})[R.enemies[t.id].type] || 0;   // vs: { beast: 1 } (craften v3)
    return d + talentDmg(a, t).reduce((n, x) => n + x[1], 0);
  }
  const isSpell = a => a.skill === 'arcana' && !!a.dmg;             // Fuel the Fire, Wildfire and the like
  const isVial = a => a.skill === 'craft' && !!a.dmg;               // vials and bombs
  const hpCostOf = a => (a.hpCost || 0) + (isSpell(a) && passive(E.S, 'fuelFire') ? 1 : 0);
  // What your talents add to an attack right now: [passive, damage] for each that counts. Without a fight (the
  // Gear page) only what always counts.
  function talentDmg(a, t) {
    const S = E.S;
    const F = S.fight, out = [], add = (k, on) => { const v = passive(S, k); if (v && on) out.push([k, v]); };
    const silence = t && R.enemies[t.id].type === 'silence';
    add('firstRoundDmg', F && F.round === 1); add('duelist', F && living().length === 1); add('killRage', F && F.rage);
    if (isSpell(a)) { add('fuelFire', true); add('spellDmg', true); add('spellSilence', silence); }
    if (isVial(a)) { add('vialDmg', true); add('shortFuse', F && F.round === 1); add('vialSilence', silence); }
    if (a.id === 'shatter' && t && t.stun) out.push(['', 2]);
    return out;
  }
  // Running uses your best of Stealth and Survival, as initiative does.
  const fleeSkill = () => R.combat.you.reduce((b, k) => skill(E.S, k, true) > skill(E.S, b, true) ? k : b, R.combat.you[0]);
  // No test in a fight is out of reach: the best card gives your skill +2, so the difficulty never goes above that,
  // and hitting an ordinary enemy is never harder than your skill +1 (rules: combat.hitReach).
  // (rules: combat.reach, which story tests use too: storyDc). Running is easier still: never above your skill +1, and every try that fails makes the next one 1 easier.
  function actionDc(a) {
    const S = E.S;
    const F = S.fight, t = aimed(), sk = a.skill ? skill(S, a.skill, true) : 0;
    let dc = t ? eDc(t) : 3;
    if (a.id === 'intimidate') dc = Math.max(...living().map(eDc)) + 2 + living().length - 1;   // the more there are, the braver they feel
    else if (a.id === 'flee') return Math.max(0, Math.min(Math.max(...living().map(eDc)) - 1, sk + R.combat.fleeReach) - (F.fleeTries || 0));
    else if (a.guard || a.inspire || a.heal) dc = a.dc != null && a.dc > 0 ? a.dc : 2;
    if ((a.dmg || a.execute) && a.id !== 'intimidate' && passive(S, 'sureHit')) dc = Math.max(0, dc - passive(S, 'sureHit'));   // a True weapon (trait)
    return a.skill ? Math.min(dc, sk + ((a.dmg || a.execute) && !isBoss() ? R.combat.hitReach : R.combat.reach)) : dc;
  }
  function log(t, k) { const S = E.S; S.fight.log.unshift({ r: S.fight.round, t, k: k || '' }); }
  function damage(e, d, raw) {
    const S = E.S, FC = R.foe, c = e.cond || {};
    if (passive(S, 'mark') && e === aimed()) d += passive(S, 'mark');      // Hunter's Mark
    // Its conditions (rules: foe): a wound makes every blow count more, a sundered hide the next one double. Not a tick of poison.
    if (!raw && c.wounded) d += FC.wounded.hurt;
    if (!raw && c.sundered) { d *= 2; delete c.sundered; }
    e.hp -= d; const fx = S.fight.fx = S.fight.fx || { foes: {} }; fx.foes[e.n] = (fx.foes[e.n] || 0) + d;
    log(ui('youHit', { e: foeName(e), n: d }), 'good');
    if (e.hp <= 0) { log(ui('defeated', { e: foeName(e) }), 'good'); if (passive(S, 'killRage')) S.fight.rage = true; const ph = passive(S, 'healOnKill'); if (ph) { S.hp = Math.min(maxhp(S), S.hp + ph); log(ui('healed', { n: ph }), 'good'); passiveFrom(S, 'healOnKill').forEach(edge); } }
    bossPhase(e);
  }
  // A boss with a second phase (rules: phase) gathers itself once, at a part of its health: it heals and hits harder.
  function bossPhase(e) {
    const P = R.enemies[e.id].phase; if (!P || e.phased || e.hp <= 0 || e.hp > e.max * P.at) return;
    e.phased = true; e.hp += P.heal; e.dmg = eDmg(e) + P.dmg; log(ui('phase_' + e.id), 'bad');
  }
  // ---------- turns ----------
  // Everybody rolls once for initiative at the start, as in Gloomhaven: the LOWEST number goes first. You roll a die
  // and take off your best of Stealth and Survival; an enemy takes off what its kind brings (rules: combat).
  // Never below 1. Every round everybody gets one turn, lowest first; on a tie you go first. So enemies that are
  // quicker than you strike before your first move; after that every living enemy acts between your moves.
  const die = () => 1 + Math.floor(Math.random() * R.combat.die);
  function rollInitiative(F) {
    const S = E.S;
    F.init = passive(S, 'actFirst') ? 1 : Math.max(1, die() - Math.max(...R.combat.you.map(k => skill(S, k, true))) - (passive(S, 'quick') || 0));
    F.enemies.forEach(e => { const E = R.enemies[e.id]; e.init = Math.max(1, die() - (R.combat.quick[E.type] || 0) - (E.boss ? R.combat.bossQuick : 0)); });
  }
  const byInit = l => l.slice().sort((a, b) => a.init - b.init || a.n - b.n);
  const quicker = e => e.init < E.S.fight.init;
  // Who you attack: the enemy you picked, as long as it stands, or else the first one.
  function aimed() { const S = E.S; const l = living(); return l.find(e => e.n === S.fight.target) || l[0]; }
  // A stunned enemy loses its next turn. Right after that it is on its guard, so nobody can be held for ever.
  function stunFoe(e) { const S = E.S; if (e.wary) { log(ui('shakesOff', { e: foeName(e) })); return; } e.stun = true; log(ui('stunned', { e: foeName(e) }));
    const dc = passive(S, 'deepCold'); if (dc) { passiveFrom(S, 'deepCold').forEach(edge); damage(e, dc); } }
  // Conditions on an enemy (rules: foe), the same names as yours. e.cond[c]: true until the fight ends, or the turns a boss
  // has left. What it does happens in damage (wounded, sundered) and on its turn (poisoned, marked, frostbitten, blinded, disarmed).
  function afflict(e, c) {
    if (!e || e.hp <= 0) return;
    if (c === 'stunned') return stunFoe(e);
    const FC = R.foe, En = R.enemies[e.id], cond = e.cond = e.cond || {};
    if (!FC[c]) return;
    if (((FC.immune || {})[En.type] || []).includes(c)) { log(ui('foeImmune', { e: foeName(e), c: cname(c) })); return; }
    const fresh = !cond[c];
    cond[c] = FC[c].after ? FC[c].after : En.boss ? FC.bossTurns : true;
    if (c === 'frostbitten' && fresh) e.init += FC.frostbitten.slow;
    if (fresh) log(ui('foeNow', { e: foeName(e), c: cname(c) }), 'good');
  }
  const cname = c => (L().conditions[c] || [c])[0];
  // What a thing gives an enemy: causes 'poisoned', ['a', 'b'], or { wounded: 'good' | 'hit' | 'sometimes' | 'often' }.
  // good: on a good hit (beat the difficulty by foe.good, or a ×2); hit: every hit; sometimes/often: a chance.
  function causes(spec, e, good) {
    if (!spec) return;
    const FC = R.foe, list = typeof spec === 'string' ? { [spec]: 'hit' } : Array.isArray(spec) ? Object.fromEntries(spec.map(c => [c, 'hit'])) : spec;
    for (const c in list) { const w = list[c]; if (w === 'hit' || (w === 'good' && good && (FC[c] || {}).onGood == null) || (w === 'good' && good && Math.random() < FC[c].onGood) || (FC.chance[w] && Math.random() < FC.chance[w])) afflict(e, c); }
  }
  // At the start of an enemy's own turn: poison bites, a mark counts down. Returns false when it fell.
  function foeTurnStarts(e) {
    const FC = R.foe, c = e.cond = e.cond || {};
    if (c.poisoned) { log(ui('foePoison', { e: foeName(e) })); damage(e, FC.poisoned.tick, true); }
    if (c.marked && e.hp > 0 && --c.marked <= 0) { delete c.marked; log(ui('foeMarkFalls', { e: foeName(e) }), 'good'); damage(e, FC.marked.dmg, true); }
    return e.hp > 0;
  }
  // At the end of its turn a boss shakes a condition off, bit by bit.
  function foeTurnEnds(e) {
    const c = e.cond || {}; if (!R.enemies[e.id].boss) return;
    for (const k in c) if (k !== 'marked' && typeof c[k] === 'number' && --c[k] <= 0) { delete c[k]; if (k === 'frostbitten') e.init -= R.foe.frostbitten.slow; log(ui('foeShakes', { e: foeName(e), c: cname(k) })); }
  }
  function enemyTurns(list, safe) {
    const S = E.S;
    const F = S.fight;
    byInit(list).forEach(e => {
      if (e.hp <= 0 || S.hp <= 0) return;
      if (!foeTurnStarts(e)) return;
      const C_ = e.cond || {}, FC = R.foe;
      if (e.stun) { e.stun = false; e.wary = true; log(ui('losesTurn', { e: foeName(e) })); return foeTurnEnds(e); }
      e.wary = false;
      // Talents of the first round: Snow Ghost (nobody finds you), Calm the Wild (beasts hold back).
      const hush = F.round === 1 && (passive(S, 'snowGhost') ? 'snowGhost' : passive(S, 'calmBeasts') && R.enemies[e.id].type === 'beast' ? 'calmBeasts' : '');
      if (hush) { passiveFrom(S, hush).forEach(edge); log(ui('missesYou', { e: foeName(e) })); return foeTurnEnds(e); }
      const roll = die(), hard = roll === R.combat.die;   // the highest roll is a hard blow (rules: combat.hardBlow)
      if (roll <= R.combat.defence + (passive(S, 'evasion') || 0) + (safe ? R.combat.safe : 0) + (C_.blinded ? FC.blinded.miss : 0)) { log(ui(C_.blinded ? 'missesBlind' : 'missesYou', { e: foeName(e) })); if (C_.disarmed) delete C_.disarmed; return foeTurnEnds(e); }
      if (passive(S, 'leapClear') && !F.leapt) { F.leapt = true; passiveFrom(S, 'leapClear').forEach(edge); log(ui('leapt', { e: foeName(e) }), 'good'); return; }
      if (passive(S, 'ward') && !F.warded) { F.warded = true; passiveFrom(S, 'ward').forEach(edge); log(ui('warded', { e: foeName(e) }), 'good'); return; }
      let d = eDmg(e) * (hard ? R.combat.hardBlow : 1) - (C_.frostbitten ? FC.frostbitten.weak : 0), red = passive(S, 'dmgReduce') || 0; if (red) passiveFrom(S, 'dmgReduce').forEach(edge);
      if (C_.disarmed) { d = Math.ceil(d / 2); delete C_.disarmed; }
      for (const slot in S.gear) { const ar = (R.items[S.gear[slot]] || {}).armour || 0; if (ar) { red += ar; edge(iname(S.gear[slot])); } }
      if (passive(S, 'stubborn') && S.hp < maxhp(S) / 2) { red += 1; passiveFrom(S, 'stubborn').forEach(edge); }
      if (passive(S, 'lowReduce') && S.hp < maxhp(S) / 2) { red += passive(S, 'lowReduce'); passiveFrom(S, 'lowReduce').forEach(edge); }
      if (passive(S, 'silenceReduce') && R.enemies[e.id].type === 'silence') { red += passive(S, 'silenceReduce'); passiveFrom(S, 'silenceReduce').forEach(edge); }
      if (F.shell) { red += passive(S, 'rimeShell') || 0; F.shell = false; passiveFrom(S, 'rimeShell').forEach(edge); }
      // Armour takes off its points, but never more than half a blow (rules: combat.armourCap): it pays, it does not make you untouchable.
      d = Math.max(1, Math.ceil(d * (1 - R.combat.armourCap)), d - red); if (F.guard) d = Math.max(1, Math.floor(d / 2));
      if (S.conditions.wounded) d += R.conditions.wounded.hurt || 0;   // your wound: every blow hurts more
      S.hp -= d; log(ui(hard ? 'hitsHard' : 'hitsYou', { e: foeName(e), n: d }), 'bad');
      const fx = F.fx = F.fx || { foes: {} }; fx.hit = (fx.hit || 0) + d; (fx.by = fx.by || []).push(e.n);
      // What its blow can give you (data/enemies.js: causes), a chance, never every time.
      const hit = R.enemies[e.id].hit; if (hit) for (const c in hit) if (!S.conditions[c] && Math.random() < (FC.chance[hit[c]] || 0)) { H.addCondition(S, c); if (S.conditions[c]) log(ui('youNow', { c: cname(c) }), 'bad'); }
      const rip = passive(S, 'riposte'); if (rip && !F.riposted) { F.riposted = true; passiveFrom(S, 'riposte').forEach(edge); damage(e, rip); }
      foeTurnEnds(e);
    });
  }
  const beastBite = () => { const d = passive(E.S, 'companion'); if (d && aimed()) damage(aimed(), d); };   // your beast bites whenever you hit
  // The one that Intimidate scares off: the one with the least health left. The Silence fears nothing.
  const weakest = () => living().filter(e => R.enemies[e.id].type !== 'silence').reduce((a, b) => b.hp < a.hp ? b : a);
  const leaves = t => { log(ui('flees', { e: foeName(t) }), 'good'); t.hp = 0; };   // an enemy walks away
  function fightAct(i) {
    const S = E.S;
    const a = fightActions()[i]; if (!a) return; const F = S.fight;
    if (!living().length) return;
    const end = () => endMove(a);
    if (a.uses) F.uses[a.id] = (F.uses[a.id] || 0) + 1;
    (a.cures || []).forEach(c => { if (S.conditions[c]) { delete S.conditions[c]; log(ui('cured', { c: (L().conditions[c] || [c])[0] }), 'good'); } });
    if (a.item) {
      H.take(S, a.item); const it = R.items[a.item];
      if (it.heal) { log(ui('healed', { n: drinkUp(a.item) }), 'good'); if (passive(S, 'quickSip') && !F.sip) { F.sip = true; passiveFrom(S, 'quickSip').forEach(edge); clamp(); save(); return render(); } }
      if (it.cures) [].concat(it.cures).forEach(c => { if (S.conditions[c]) { delete S.conditions[c]; log(ui('curedOf', { c: (L().conditions[c] || [c])[0] }), 'good'); } });
      if (it.cond) { if (it.days) H.addTimed(S, it.cond, it.days); else H.addCondition(S, it.cond); log(ui('nowCond', { c: (L().conditions[it.cond] || [it.cond])[0] }), 'good'); }   // a draught in the fight (craften v3)
      if (it.escape) return flee();
      if (it.dmg) living().forEach(e => damage(e, it.dmg + (it.fire && R.enemies[e.id].type === 'silence' ? 2 : 0)));
      if (it.stun) living().forEach(e => { if (!R.enemies[e.id].boss && e.hp > 0) stunFoe(e); });   // a flash: every ordinary enemy loses a turn
      if (it.causes) living().forEach(e => causes(it.causes, e, true));   // a bomb or a flask always does what it says
      return end();
    }
    if (a.id === 'flee' && a.auto) return flee();
    if (a.escape) return flee();
    if (a.pay) S.gold -= a.pay;
    if (a.auto) { const t = aimed(); if (a.leaves && t) leaves(t); else if (a.dmg && t) {
        damage(t, a.weapon ? attackDmg(a, t) : a.dmg);
        if (a.weapon) { talentDmg(a, t).forEach(x => passiveFrom(S, x[0]).forEach(edge)); beastBite(); }     // Heartseeker is an attack like any other: bow, talents and beast count
      }
      return end(); }
    swing(a);
  }
  // One swing: the test, and what your attack, the card and your talents do (landed). `free` is an extra blow from a ×2.
  function swing(a, free) {
    const S = E.S;
    const F = S.fight;
    if (a.hpCost) S.hp -= a.hpCost;
    if (hpCostOf(a) > (a.hpCost || 0) && S.hp > 1) { S.hp -= 1; }
    const dc = actionDc(a), attack = !!(a.dmg || a.execute), sure = attack && !F.struck && !!passive(S, 'unseen');
    if (attack) F.struck = true;
    showCheck({ k: a.skill, dc, bonus: 0, inFight: true, sure, what: 'move', p: { a, free: !!free } });
  }
  function landed(a, free, ok, r, dc) {
    const S = E.S;
    const F = S.fight, attack = !!(a.dmg || a.execute), end = () => endMove(a);
    if (r.card === 'c_refresh') { const h = Math.min(2, maxhp(S) - S.hp); S.hp += h; log(ui('healed', { n: h }), 'good'); }
    if (r.card === 'c_drums') { S.conditions.inspired = true; log(ui('inspiredMsg'), 'good'); }
    if (a.id === 'flee') { if (ok) return flee(); F.fleeTries = (F.fleeTries || 0) + 1; log(ui('stumbled'), 'bad'); return end(); }
    if (a.id === 'intimidate') { if (ok) { leaves(weakest()); return end(); } log(ui('laughed'), 'bad'); return end(); }
    if (!ok) { log(ui('youMiss'), 'bad'); (F.fx = F.fx || { foes: {} }).miss = aimed().n; return end(); }
    if (a.guard) { F.guard = true; log(ui('guard'), 'good'); return end(); }
    if (a.inspire) { S.conditions.inspired = true; log(ui('inspiredMsg'), 'good'); return end(); }
    if (a.heal) { S.hp = Math.min(maxhp(S), S.hp + a.heal); log(ui('healed', { n: a.heal }), 'good'); return end(); }
    if (a.leaves) { leaves(aimed()); return end(); }
    const first = aimed(), twice = r.card === 'x2' || r.card === 'blessing';   // a Blessing is a ×2 too
    const extra = Math.min(2, Math.max(0, (r.total || 0) - dc)) + (twice && passive(S, 'critDmg') ? passive(S, 'critDmg') : 0);   // Keen (trait): a ×2 cuts deeper
    if (twice && passive(S, 'critDmg')) passiveFrom(S, 'critDmg').forEach(edge);
    // A ×2 can turn one arrow or one spell into a storm.
    const storm = twice && !a.aoe && (passive(S, 'arrowStorm') && a.skill === 'arms' && (R.items[S.gear.main] || {}).bow && a.dmg ? 'arrowStorm' : passive(S, 'wildfire') && isSpell(a) ? 'wildfire' : '');
    if (storm) passiveFrom(S, storm).forEach(edge);
    const used = [], raged = F.rage;
    let dealt = 0;
    (a.aoe || storm ? living() : [first]).forEach(t => {
      if (!t) return;
      if (a.execute) { damage(t, t.hp <= a.execute ? t.hp : 2); return; }
      if (a.dmg) {
        const d = attackDmg(a, t) + extra; talentDmg(a, t).forEach(x => used.push(x[0]));
        if (a.weapon && passive(S, 'weaponDmg')) used.push('weaponDmg');
        for (const slot in S.gear) { const it = R.items[S.gear[slot]] || {}; if ((it.skillDmg || {})[a.skill]) edge(iname(S.gear[slot])); }
        if (t === first) dealt = d;
        damage(t, d);
        if (F.round === 1 && passive(S, 'twinBlades') && t.hp > 0) { used.push('twinBlades'); damage(t, passive(S, 'twinBlades')); }
        if (isVial(a) && passive(S, 'shrapnel') && t.hp > 0) { used.push('shrapnel'); t.dot = passive(S, 'shrapnel'); }
      }
      if ((a.stun || (twice && isSpell(a) && passive(S, 'deepCold'))) && t.hp > 0) stunFoe(t);
    });
    // A wide blade (craften v3, passive cleave): the swing goes on into the next one.
    if (a.weapon && first && passive(S, 'cleave')) { const next = living().find(e => e !== first); if (next) { passiveFrom(S, 'cleave').forEach(edge); damage(next, passive(S, 'cleave')); } }
    if (raged) F.rage = living().length < F.enemies.length && first.hp <= 0;   // spent, unless this blow felled another
    if (isSpell(a) && passive(S, 'rimeShell')) F.shell = true;
    [...new Set(used)].filter(Boolean).forEach(k => passiveFrom(S, k).forEach(edge));
    // What your weapon gives (data/crafts: causes): on a good hit, or on every hit. Spells through a staff count too.
    const held = R.items[(S.gear || {}).main] || {};
    if (attack && held.causes && first && first.hp > 0 && (a.weapon || isSpell(a))) causes(held.causes, first, twice || (r.total || 0) - dc >= R.foe.good);
    if (attack) cardEffect(r.card, first, dealt);
    const lee = attack && dealt && passive(S, 'leech'); if (lee && S.hp < maxhp(S)) { const h = Math.min(lee, maxhp(S) - S.hp); S.hp += h; log(ui('healed', { n: h }), 'good'); passiveFrom(S, 'leech').forEach(edge); }   // Thirsting (trait)
    if (attack) beastBite();
    // Perfect Strike and Chain Reaction: a ×2 gives your basic attack once more, at once. Never more than one.
    if (twice && !free && living().length && ((passive(S, 'perfectStrike') && attack) || (passive(S, 'chainReaction') && isVial(a)))) {
      [...passiveFrom(S, 'perfectStrike'), ...passiveFrom(S, 'chainReaction')].forEach(edge); log(ui('onceMore'), 'good');
      return swing(fightActions()[0], true);
    }
    end();
  }
  // Your move is done: the slower enemies act, a new round begins, and the quicker ones act before you do again.
  function endMove(a) {
    const S = E.S;
    const F = S.fight;
    // Between your move and theirs: bleeding and burning, and a beast with a turn of its own.
    living().forEach(e => { if (e.dot) { e.dot--; log(ui('dotTick', { e: foeName(e) })); damage(e, 1); } });
    if (passive(S, 'alpha') && living().length) { passiveFrom(S, 'alpha').forEach(edge); damage(aimed(), passive(S, 'alpha')); }
    if (living().length) {
      const l = living(), slow = l.filter(e => !quicker(e)), fast = l.filter(quicker);
      F.riposted = false; enemyTurns(slow, a.safe); F.round++; enemyTurns(fast, a.safe); F.guard = false;
    }
    if (S.conditions.poisoned) { S.hp -= 1; }
    if (S.hp <= 0 && passive(S, 'secondWind') && !F.wind) { const k = Object.keys(S.items).find(x => S.items[x] > 0 && (R.items[x] || {}).heal && !R.items[x].food);
      if (k) { F.wind = true; H.take(S, k); S.hp = Math.max(0, S.hp); log(ui('healed', { n: drinkUp(k) }), 'good'); passiveFrom(S, 'secondWind').forEach(edge); } }
    // A phoenix draught (craften v3): you fall, and get up again with half your health, once.
    if (S.hp <= 0 && passive(S, 'phoenix') && !F.phoenix) { F.phoenix = true; S.hp = Math.ceil(maxhp(S) / 2); log(ui('phoenixRise'), 'good'); passiveFrom(S, 'phoenix').forEach(edge); delete S.conditions.phoenix; }
    if (S.hp <= 0 && passive(S, 'lastStand') && !F.lastStand) { F.lastStand = true; S.hp = 1; log(ui('lastStand'), 'bad'); passiveFrom(S, 'lastStand').forEach(edge); }
    clamp(); save();
    if (S.hp <= 0) return lose();
    if (!living().length) return win();
    render();
  }
  // What a class card does when it lands with an attack (rules: classCards). t: who you hit, d: how hard.
  function cardEffect(card, t, d) {
    if (!isClassCard(card)) return;
    const others = () => living().filter(e => e !== t);
    if (card !== 'c_refresh' && card !== 'c_drums') edge(L().cards[card]);
    if (card === 'c_cleave' && t.hp < 0 && others()[0]) damage(others()[0], -t.hp);
    if (card === 'c_split' && others()[0] && d) damage(others()[0], Math.ceil(d / 2));
    if (card === 'c_splash') others().forEach(e => damage(e, 1));
    if (t.hp <= 0) return;
    if (card === 'c_slam' || card === 'c_chill') stunFoe(t);
    if (card === 'c_smoulder' || card === 'c_cut') { t.dot = 2; log(ui(card === 'c_cut' ? 'bleeds' : 'burns', { e: foeName(t) }), 'good'); }
    if (card === 'c_bite') damage(t, 2);
  }
  // Drinking something that heals: how much, and what your talents add. Returns the health it gives.
  function drinkUp(k) {
    const S = E.S;
    const it = R.items[k], h = it.heal + (!it.food && passive(S, 'potentBrews') ? Math.round(it.heal / 2) : 0) + (!it.food && passive(S, 'drinkMore') || 0); S.hp = Math.min(maxhp(S), S.hp + h);
    if (!it.food && passive(S, 'panacea')) { for (const c in S.conditions) if (!(R.conditions[c] || {}).lasting && c !== 'inspired' && c !== 'well_fed' && c !== 'warm') delete S.conditions[c]; S.extra = (S.extra || []).filter(c => c !== 'curse'); S.pile = S.pile.filter(c => c !== 'curse'); }
    return h;
  }
  // What the fallen leave behind (craften v3, data/crafting.js: drops), in the open world: materials for your supplies,
  // and now and then a blueprint from someone who carried one. Returns the words for the report.
  function spoils(ids) {
    const S = E.S, C = window.CRAFT; if (!S.world || !C || !C.drops) return '';
    const picks = [], take = (m, n) => { for (let i = 0; i < n; i++) picks.push(m); };
    ids.forEach(id => (C.drops[id.split('~')[0]] || []).forEach(([m, n, p]) => { if (Math.random() < p) take(m, n); }));
    const found = E.foundMats(S, picks), words = found ? [found] : [];   // says so when your supplies are full
    const human = ids.some(id => (R.enemies[id] || {}).type === 'human'), bps = Object.keys(C.recipes).map(r => C.recipes[r].blueprint).filter(b => b && !H.knows(S, R.items[b].blueprint) && !S.items[b]);
    if (human && bps.length && Math.random() < C.blueprintChance) { const b = bps[Math.floor(Math.random() * bps.length)]; H.give(S, b); words.push(iname(b)); }
    return words.join(', ');
  }
  function win() { const S = E.S; if (S.fight.over) return; if (S.lessons) delete S.lessons[lessonKey()]; const enc = chapter().encounters[S.fight.key]; if (enc.winFx) enc.winFx(S); { const road = /^wv_/.test(S.scene || ''); (S.crew || []).filter(m => !m.away).forEach(m => { m.prog.wins = (m.prog.wins || 0) + 1; if (road) m.prog.roadWins = (m.prog.roadWins || 0) + 1; }); } if (S.crew) checkGoals(); addXp(S, 3); S.stats = S.stats || {}; S.stats.fights = (S.stats.fights || 0) + 1; if (enc.boss) S.stats.bosses = (S.stats.bosses || 0) + 1;
    // A battle report before the story goes on: who fell, what it cost, what you earned.
    const F = S.fight, dest = val(enc.win, S);
    const loot = spoils(F.enemies.map(e => e.id));
    const reavers = F.enemies.filter(e => e.id === 'road_reaver').length; if (reavers && S.world) S.flags.reaver_bounty = (S.flags.reaver_bounty || 0) + reavers;   // Hedda pays for them (story-code: claim-reaver-bounty)
    S.report = { loot, foes: F.enemies.map(e => e.id), rounds: F.round, lost: Math.max(0, (F.hp0 != null ? F.hp0 : S.hp) - S.hp), xp: 3, boss: !!enc.boss,
      perks: Object.keys(F.perks || {}), crew: (S.crew || []).filter(m => !m.away).map(m => m.name), dest };
    // The fight stays on screen: the fallen, the whole log, and the victory where your moves were.
    F.over = true; save(); render(); }
  // ---------- battle report ----------
  // Shown after every won fight, on the page of the fight itself: then the story goes on.
  function reportBlock() {
    const S = E.S;
    const r = S.report, place = S.world && W().places[S.place];
    const into = place && r.dest === place.hub ? ui('reportTown', { p: place.name }) : /^wv_|^w_travel/.test(S.scene || '') ? ui('reportRoad') : ui('reportOn');
    const tile = (v, l) => `<div style="display:flex;align-items:baseline;justify-content:center;gap:6px;padding:6px 4px;border-radius:9px;background:rgba(214,196,158,0.45)"><span style="font-family:var(--fell);font-size:20px;line-height:1;color:#2B2118">${v}</span><span class="lab" style="font-size:10px;color:#8A5A1A">${l}</span></div>`;
    // Compact, so the way on is on screen at once. Who fell is still to be seen above it.
    return `<div id="victory" class="victory" style="display:flex;flex-direction:column;gap:10px">
      ${parchment(`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center"><span class="lab" style="font-size:10px;color:#8A5A1A">${ui(r.boss ? 'reportBoss' : 'reportW')}</span><h1 class="h1" style="font-size:25px;color:#231A12">${ui('victory')}</h1></div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${tile('+' + r.xp, ui('xpW'))}${tile(r.rounds, ui('roundsW'))}${tile(r.lost ? '−' + r.lost : '0', ui('healthW'))}</div>${r.loot ? `<span style="font-size:13.5px;line-height:1.35;color:#5A4632;text-align:center">${esc(ui('reportLoot', { m: r.loot }))}</span>` : ''}
        ${r.perks.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center" aria-label="${esc(ui('edgesW'))}">${r.perks.map(p => chip(p, 'reward', 'star')).join('')}</div>` : ''}
        ${r.crew.length ? `<span style="font-size:14px;line-height:1.35;text-align:center">${ui('foughtW')}: ${esc(r.crew.join(', '))}</span>` : ''}`, 'padding:10px 14px 12px')}
      ${goldBtn(into, 'repgo', place && r.dest === place.hub ? 'map' : 'arrow')}</div>`;
  }
  function bindReport() { const S = E.S; const b = $('#repgo'); if (b) b.onclick = () => { const d = S.report.dest; S.report = null; S.fight = null; save(); levelGate(() => go(d)); }; }
  function renderReport() {      // a victory saved before the fight stayed on screen
    E.SCREEN = 'report';
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px;overflow-y:auto">${reportBlock()}</main>${nav()}`);
    bindReport(); bindChrome();
  }
  function lose() { const S = E.S; S.stats = S.stats || {}; (S.stats.lostTo = S.stats.lostTo || {})[S.fight.key] = (S.stats.lostTo[S.fight.key] || 0) + 1;   // the logbook: which fights players lose
    keepLessons(); const enc = chapter().encounters[S.fight.key]; if (S.crew) moodAll(CV().mood.lostFight); tryAgain(); S.fight = null; S.via = null; go(val(enc.lose, S) || 'ko'); }
  function flee() { const S = E.S; keepLessons(); tryAgain(); S.fight = null; S.via = null; S.inter = ui('escaped'); S.interChanges = []; S.lastCheck = null; S.step = { home: true }; save(); backToStep(); }

  // The conditions on an enemy, as small marks under what it does next. Tap one to read what it does.
  function foeConds(e) {
    const list = e.hp > 0 ? Object.keys(e.cond || {}) : []; if (!list.length) return '';
    return `<span class="fconds">${list.map(c => { const [col, icon] = E.COND_STYLE[c] || ['#9FB0BC', 'star']; return `<button class="fcond" data-fcond="${c}" style="color:${col};border-color:${col}88" aria-label="${esc(cname(c) + ': ' + ((L().conditions[c] || [])[1] || ''))}">${ico(icon, 11, col)}${esc(cname(c))}</button>`; }).join('')}</span>`;
  }
  function renderFight() {
    const S = E.S;
    E.SCREEN = 'fight:' + S.fight.key;
    const F = S.fight;
    if (!living().length && !F.over) return win();
    if (F.init == null) rollInitiative(F);          // a fight saved before there were turns
    const enc = chapter().encounters[F.key];
    const title = enc.title || (isBoss() ? ename(F.enemies[0].id) : F.enemies.length > 1 ? `${ename(F.enemies[0].id)} ×${F.enemies.length}` : ename(F.enemies[0].id));
    // What happened in the last round plays out on screen: your blows on the enemy cards, then (a moment later)
    // the enemy that hits you lunges, the screen flashes red and the damage shows. The buttons wait until then.
    const fx = F.fx; F.fx = null;
    const many = F.enemies.length, artH = many > 2 ? 150 : many === 2 ? 190 : 210;
    const foes = F.enemies.map(e => { const E = R.enemies[e.id]; const tag = e.hp <= 0 ? darkChip(ui('down'), '#9FB0BC', 'rgba(14,19,26,0.85)', '#3A4856', null, 11) : e.stun ? darkChip(ui('frozen'), '#A9D6D2', 'rgba(14,19,26,0.85)', '#5E9A9B88', 'drop', 11) : darkChip(`${(L().attacks || {})[e.id] || ui('attack')} · ${eDmg(e)}`, '#F0A592', 'rgba(14,19,26,0.85)', '#B04A3488', 'swords', 11);
      const took = fx && fx.foes[e.n], missed = fx && fx.miss === e.n && !took, lunge = fx && fx.hit && fx.by.includes(e.n);
      // You pick a target when the fight began with more than one enemy, also when one is left standing.
      const aim = !F.over && many > 1 && e.hp > 0 && aimed() === e;
      const flip = F.enemies.slice(0, e.n).some(o => o.id === e.id) && e.n % 2 === 1;   // a second one of the same kind faces the other way
      // What the enemy does next (tag) stands under the picture, with the name, so it never covers a face.
      return `<div class="foe ${lunge ? 'lunge' : ''} ${took ? 'struck' : ''} ${took && e.hp <= 0 ? 'falls' : ''} ${aim ? 'aim' : ''}" ${!F.over && e.hp > 0 && many > 1 ? `role="button" tabindex="0" aria-pressed="${aim}" data-aim="${e.n}" aria-label="${esc(ui('aimAt', { e: foeName(e) }))}"` : ''} ${lunge || took || missed ? 'data-fresh' : ''} data-foe="${e.n}" style="${e.hp <= 0 ? 'opacity:0.45' : ''}"><div class="foeart ${flip ? 'flip' : ''}" style="height:${artH}px">${slot('enemy_' + e.id, 'width:100%;height:100%;border-radius:8px;font-size:11px;padding:36px 8px 8px', ui('enemyArt', { e: foeName(e) }))}<span class="aimtag">${ico('eye', 12, '#1B1208')}${ui('target')}</span>${took ? `<span class="hitring" aria-hidden="true"></span><span class="dmgpop onfoe">−${took}</span>` : missed ? `<span class="dmgpop onfoe miss">${esc(ui('missPop'))}</span>` : ''}</div>
        <span style="display:flex;flex-direction:column;gap:3px"><span class="foetag">${tag}</span>${foeConds(e)}<span class="lab" style="font-size:10px;min-height:13px;color:${e.v && (R.variants[E.type][e.v] || {}).hp < 0 ? '#9FB0BC' : '#F0A592'}">${e.v ? esc(L().variants[e.v] || e.v) : '&nbsp;'}</span><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#F3EBDA">${esc(ename(e.id))}</span></span>
        <div style="display:flex;align-items:center;gap:6px">${ico('heart', 13, '#F0A592')}<span class="bar" style="height:7px"><span style="width:${Math.max(0, e.hp) / e.max * 100}%;background:#B04A34"></span></span><span class="lab" style="font-size:12px;letter-spacing:0;color:#F0A592">${Math.max(0, e.hp)}/${e.max}</span></div></div>`; }).join('');
    const rounds = []; F.log.slice(0, F.over ? 200 : 8).forEach(l => { if (!rounds.length || rounds[rounds.length - 1].r !== l.r) rounds.push({ r: l.r, items: [] }); rounds[rounds.length - 1].items.push(l); });
    const logHtml = rounds.map(g => `<span class="lab" style="font-size:12px;letter-spacing:0.1em;color:#C9A56A">${ui('roundN', { n: g.r })}</span>${g.items.map(l => `<span style="font-size:14px;line-height:1.35;color:${l.k === 'bad' ? '#F0A592' : l.k === 'good' ? '#A9D6D2' : '#B9C6CF'}">${esc(l.t)}</span>`).join('')}`).join('');
    // Your own talents (from the skill tree or your folk) look different from the basic moves and from items.
    // Who acts when: everybody with their initiative, lowest first (you first on a tie). One line at the top.
    const order = [{ you: 1, init: F.init, n: -1 }, ...F.enemies].sort((a, b) => a.init - b.init || a.n - b.n);
    const turnRow = `<div class="turns" aria-label="${esc(ui('turnOrder'))}"><span class="lab" style="color:#7D8C97;font-size:10px">${ui('turnOrder')}</span>${order.map(o => `<span class="turn ${o.you ? 'you' : o.hp <= 0 ? 'out' : ''}"><b>${o.init}</b>${esc(o.you ? ui('youW') : o.v ? L().variants[o.v] || o.v : ename(o.id))}</span>`).join('')}</div>`;
    const acts = F.over ? '' : fightActions().map((a, i) => { const primary = i === 0; const icon = a.item ? itemIcon(a.item) : ACTION_ICON[a.id] || 'bolt';
      const folk = a.perk && ((R.races[S.race] || {}).branch || []).includes(a.perk);
      const kind = primary ? '' : a.perk ? 'talent' : a.item ? 'useitem' : '';
      const tagTxt = a.perk ? ui(folk ? 'actFolk' : 'actTalent') : '';
      return `<button class="act ${kind}" data-f="${i}" style="${primary ? 'background:#E0A040;color:#1B1208;border:0;box-shadow:inset 0 0 0 1px rgba(255,240,200,0.55),inset 0 0 0 4px #E0A040,inset 0 0 0 5px rgba(122,74,16,0.45)' : kind ? '' : 'background:#18212A;color:#E7ECEF;border:1px solid #3A4856'}">${tagTxt ? `<span class="acttag">${esc(tagTxt)}</span>` : ''}${a.item && refPic('item:' + a.item) ? `<img class="actpic" src="${esc(refPic('item:' + a.item))}" alt="">` : ico(icon, 20, primary ? '#1B1208' : a.perk ? '#E9DDFB' : '#F2C46E')}<span style="font-family:var(--sc);font-weight:800;font-size:13px;letter-spacing:0.05em;line-height:1.1">${esc(actionLabel(a))}</span><span style="font-size:11.5px;opacity:0.85;line-height:1.2">${esc(actionSub(a))}</span></button>`; }).join('');
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="overflow-y:auto">
      ${F.over ? '' : coach('fight') + turnRow}<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 class="h1" style="font-size:22px;color:#F3EBDA">${esc(title)}</h1>${darkChip(ui('roundN', { n: F.round }), '#F2C46E', 'rgba(224,160,64,0.14)', 'rgba(224,160,64,0.45)')}</div>
  <div style="display:flex;gap:10px">${foes}</div>${F.note && !F.over ? `<div class="fnote" role="status">${ico((E.COND_STYLE[F.note] || [])[1] || 'star', 13, (E.COND_STYLE[F.note] || [])[0] || '#9FB0BC')}<span><b>${esc(cname(F.note))}</b>: ${esc((L().conditions[F.note] || [])[1] || '')}</span></div>` : ''}
      <div style="position:relative;border-radius:12px;padding:12px 14px;background:#18212A;border:1px solid #2A3440;box-shadow:inset 0 1px 0 rgba(201,154,74,0.12);max-height:${F.over ? 124 : 104}px;overflow-y:auto;flex-shrink:0"><div style="display:flex;justify-content:space-between"><span class="lab" style="color:#C9A56A">${ui('battleLog')}</span><span class="lab" style="font-size:10px;color:#7D8C97">${ui('deckLeft', { n: S.pile.length })}</span></div><div style="display:flex;flex-direction:column;gap:4px;margin-top:6px">${logHtml}</div></div>
      ${F.over ? reportBlock() : `<div class="acts ${fx && fx.hit ? 'busy' : ''}" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${acts}</div>`}</main>${nav()}
      ${fx && fx.hit ? `<div class="hitflash" data-fresh aria-hidden="true"></div><div class="dmgpop you" data-fresh role="status" aria-label="${esc(ui('hitsYou', { e: fx.by.map(n => foeName(F.enemies[n])).join(', '), n: fx.hit }))}">${esc(ui('youTake', { n: fx.hit }))}</div>` : ''}`);
    document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if ($('.acts.busy')) return; fightAct(+b.dataset.f); });
    if (fx && fx.hit) { buzz(fx.hit); const h = document.querySelector('.hud'); if (h) { h.classList.remove('hudhit'); void h.offsetWidth; h.classList.add('hudhit'); } setTimeout(() => { const a = $('.acts'); if (a) a.classList.remove('busy'); }, 1200); }
    document.querySelectorAll('[data-fcond]').forEach(b => b.onclick = ev => { ev.stopPropagation(); F.note = F.note === b.dataset.fcond ? null : b.dataset.fcond; render(); });
    document.querySelectorAll('[data-aim]').forEach(b => { b.onclick = () => aimAt(+b.dataset.aim); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aimAt(+b.dataset.aim); } }; });
    bindReport(); bindChrome();
  }
  // Pick who you attack. While a blow still plays out only the marks move, so the animation is not cut off.
  function aimAt(n) {
    const S = E.S;
    if (!S.fight || S.fight.over) return; S.fight.target = n; save();
    if (!$('.acts.busy')) return render();
    document.querySelectorAll('.foe').forEach(f => { const on = +f.dataset.foe === n; f.classList.toggle('aim', on); if (f.hasAttribute('data-aim')) f.setAttribute('aria-pressed', on); });
  }
  const ACTION_ICON = { attack: 'swords', attack_rogue: 'sword', attack_mage: 'bolt', attack_alchemist: 'flame', whirlwind: 'swords', brace: 'shield', rally: 'bolt', firebolt: 'flame', firestorm: 'flame', ember_breath: 'flame', frostbind: 'frost', shatter: 'frost', winters_grasp: 'frost', frost_flask: 'frost', backstab: 'sword', assassins_mark: 'sword', smoke_and_mirrors: 'run', aimed_shot: 'eye', volley: 'eye', heartseeker: 'eye', firepot_toss: 'flame', grand_detonation: 'flame', minor_mending: 'heart', intimidate: 'mask', flee: 'run', climb: 'shield', crew_strike: 'party', distract: 'mask', turncoat: 'mask', golden_handshake: 'coin', pinning_shot: 'eye' };

  return { fightActions, actionDc, startFight, landed, learnInFight, renderFight, renderReport, talentDmg, hpCostOf, actionLabel, ACTION_ICON,
    threat, drinkUp, damage, attackDmg };
};

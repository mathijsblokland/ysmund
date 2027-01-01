// Enemies in a file of their own (data/enemies.js): every enemy one whole block, with its name, its numbers, what it does
// and what it leaves behind. This file reads the blocks and puts them where the game looks: window.RULES (enemies,
// unique, variants), the language file (names) and window.ENEMY_DROPS (data/crafting.js: drops).
(function () {
  const R = window.RULES, L = window.LANG.en, drops = window.ENEMY_DROPS = {};
  R.enemies = {}; R.unique = []; R.variants = {}; L.enemies = {}; L.variants = {};

  // The words of an enemy. Anything else is a typing error, and the game says so at once.
  //   name        what the player reads
  //   kind        'beast', 'human' or 'silence': decides its variants, how quick it is, and what works well against it
  //   health      at level 1; it grows with the level of the fight (data/rules.js: scale)
  //   damage      what a blow of it costs you
  //   difficulty  how hard it is to hit
  //   causes      what its blow can give you, and how often: { wounded: 'sometimes' } or { poisoned: 'often' }
//               (data/rules.js: conditions, and foe.chance). Never every time.
  //   boss        true: a boss. It is never a variant and cannot be stunned
  //   unique      true: there is only one of it, so it is never a variant
  //   phase       { below: 0.5, heals: 5, damage: 1 }: once, when it has less than this part of its health left, it heals and hits harder
  //   drops       { bone: 0.4, bear_meat: { count: 2, chance: 1 } }: materials it can leave behind, only in the open world
  // Its picture is enemy_<name of the block> in data/images.js.
  const ENEMY = ['name', 'kind', 'health', 'damage', 'difficulty', 'causes', 'boss', 'unique', 'phase', 'drops'], KINDS = ['beast', 'human', 'silence'];
  // The words of a variant: name, and what it adds. health is a part of its health (0.3 = 30% more), the rest is added.
  const VARIANT = ['name', 'health', 'damage', 'difficulty', 'rare'];

  const wrong = (at, msg) => { throw new Error(`Enemies, ${at}: ${msg}`); };
  const only = (at, o, words) => Object.keys(o).forEach(k => { if (!words.includes(k)) wrong(at, `"${k}" is not a word here (${words.join(', ')})`); });

  window.ENEMIES = def => Object.entries(def).forEach(([id, e]) => {
    only(id, e, ENEMY);
    if (R.enemies[id]) wrong(id, 'this enemy is written twice');
    if (!e.name) wrong(id, 'an enemy needs a name');
    if (!KINDS.includes(e.kind)) wrong(id, `kind is one of ${KINDS.join(', ')}`);
    for (const k of ['health', 'damage', 'difficulty']) if (typeof e[k] !== 'number') wrong(id, `${k} must be a number`);
    if (e.causes) { if (typeof e.causes !== 'object') wrong(id, "causes is { condition: 'sometimes' } or 'often'");
      for (const [c, w] of Object.entries(e.causes)) { if (!R.conditions[c]) wrong(id, `the condition "${c}" does not exist`); if (!R.foe.chance[w]) wrong(id, `how often "${c}": ${Object.keys(R.foe.chance).join(' or ')}`); } }
    const out = { type: e.kind, hp: e.health, dmg: e.damage, dc: e.difficulty };
    if (e.boss) out.boss = true;
    if (e.causes) out.hit = e.causes;
    if (e.phase) { only(id + ', phase', e.phase, ['below', 'heals', 'damage']); out.phase = { at: e.phase.below, heal: e.phase.heals, dmg: e.phase.damage }; }
    R.enemies[id] = out; L.enemies[id] = e.name;
    if (e.unique) R.unique.push(id);
    if (e.drops) drops[id] = Object.entries(e.drops).map(([m, d]) => typeof d === 'number' ? [m, 1, d] : [m, d.count, d.chance]);
  });

  window.ENEMY_VARIANTS = def => Object.entries(def).forEach(([kind, list]) => {
    if (!KINDS.includes(kind)) wrong(`variants of ${kind}`, `the kind is one of ${KINDS.join(', ')}`);
    R.variants[kind] = {};
    for (const [id, v] of Object.entries(list)) {
      only(`variant ${id}`, v, VARIANT); if (!v.name) wrong(`variant ${id}`, 'a variant needs a name');
      const out = {}; if (v.health) out.hp = v.health; if (v.damage) out.dmg = v.damage; if (v.difficulty) out.dc = v.difficulty; if (v.rare) out.rare = true;
      R.variants[kind][id] = out; L.variants[id] = v.name;
    }
  });
})();

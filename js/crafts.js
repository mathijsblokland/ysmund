// Crafting in files of their own (data/crafts/, docs/crafting-plan.md). One file per craft, with every recipe as one
// whole block: what it needs, what it makes, what that thing does and is called, what it is worth and how you learn it.
//   RECIPES({ craft: 'cooking', recipes: { fish_stew: { ... } } })      data/crafts/cooking.js
//   MATERIALS({ cod: { ... } })                                          data/crafts/materials.js
// data/crafting.js keeps the rules of the workshop (stations, levels, prices) and ends with CRAFT_FILES.build(): that
// puts every recipe and material in window.CRAFT, window.RULES and the language file, in the shape the engine reads.
// A recipe in a file of its own is written in words; below, each word and where it goes.
(function () {
  const crafts = [], materials = [];
  window.RECIPES = def => { crafts.push(def); return def; };
  window.MATERIALS = def => { materials.push(def); return def; };

  // The words of a recipe. Anything else is a typing error, and the game says so at once.
  const RECIPE = ['needs', 'test', 'makes', 'item', 'level', 'unlock', 'class', 'known', 'takeApart', 'rogue', 'sell', 'learn'];
  //   needs      { cod: 2, salt: 1 }: the materials
  //   test       how hard the test is (the craft's own skill)
  //   makes      2 (this many of its own item, written in `item`), or { item: 'firepot', count: 1 } (a thing in
  //              data/rules.js), { crate: 'salted_fish', count: 2 } (trade goods for your cart), { effect: 'harness' },
  //              { mat: 'iron_bar', count: 1 } (a material for your supplies, one with made: true),
//              { cart: { name, text, passive: { cartRoom: 2 }, sturdy: 0.5 } } (work on your cart, once;
//              sturdy: how much less it wears on the road, 0.5 = half as fast)
  //   item       the thing it makes: { name, text, kind, ...what it does, as in data/rules.js (heal, cond, days...) }
  //   level      the craft level you need
  //   unlock     how you can learn it: ['story', 'apart'] (craften v3, docs/crafting-plan.md). Words: start, class,
  //              rogue, story, master, level, apart, blueprint, experiment. npm run receptcontrole checks that it is true
  //   class      only this class can make it, and knows it from the start
  //   known      ['alchemist', 'hunter']: classes or backgrounds that know it from the start; ['all']: everyone
  //   takeApart  'firepot': take this thing apart and you learn the recipe
  //   rogue      true: one of the Rogue's tricks, done with quick fingers (Stealth)
  //   sell       { value: 5, likes: ['ysmund'] }: what it is worth, and the towns that pay more for it
  //   learn      { how: 'for the story writer: where you learn it', hint: 'when an experiment comes close', where: 'greyhold' (the town
  //              that teaches it, for rumours), rumour: { story: 'a rumour in words of its own' } }
  // An item: name and text (the language file), id (when it is not the recipe's own name), and the rest goes to
  // data/rules.js as it is: kind ('use', 'gear', 'key', 'tool'), food, heal, cond, days, cures, slot, armour, skills...
  // Craften v3 adds (js/engine.js gearFx, js/fights.js):
  //   passive   { riposte: 1 } on gear you wear, a tool in your Pack or a condition: works like a talent's passive
  //   vs        { beast: 1 } more weapon damage against that kind of enemy (beast, human, silence)
  //   kind 'tool' works from the Pack: craft { smithing: 1 } (+1 on its tests; all: every craft), gather { all: 1 }
  //             (one more find), epic ['smithing'] (epic work without a rare material)
  //   cond      on a draught (not food) also works in a fight; new conditions in data/rules.js: stoneskin, fortune...
  const UNLOCK = ['start', 'class', 'rogue', 'story', 'master', 'level', 'apart', 'blueprint', 'experiment'];
  const MATERIAL = ['name', 'text', 'icon', 'picture', 'rare', 'made', 'gather', 'road', 'market', 'follows', 'sellsFor'];
  //   gather     { ysmund: 2 } (how often it turns up when you gather there), { greyhold: 'rare' } (only a fine find)
  //   road       ['coast']: found on that kind of road   market { ysmund: 2 }: sold loose there, at that price
  //   made       true: you make it (iron bar, cured leather); a recipe with makes { mat } must make it
  //   follows    a trade good (data/trade.js): market news about it moves this material's loose price and stock
  //   sellsFor   what a rare material fetches when you sell it

  const wrong = (where, msg) => { throw new Error(`Crafting, ${where}: ${msg}`); };
  const only = (where, o, words) => Object.keys(o).forEach(k => { if (!words.includes(k)) wrong(where, `"${k}" is not a word of a recipe here (${words.join(', ')})`); });

  function addRecipe(C, R, L, craft, id, r) {
    const at = `${craft}, ${id}`; only(at, r, RECIPE);
    if (C.recipes[id]) wrong(at, 'this recipe is written twice');
    if (!r.needs || typeof r.test !== 'number' || r.makes == null) wrong(at, 'a recipe needs needs, test and makes');
    const out = { craft, needs: Object.assign({}, r.needs), dc: r.test };
    if (r.class) out.cls = r.class;
    if (r.level) out.level = r.level;
    const m = r.makes, thing = r.item ? r.item.id || id : null;
    if (typeof m === 'number') { if (!r.item) wrong(at, 'makes: a number needs an item'); out.makes = thing; out.n = m; }
    else if (m.item) { out.makes = m.item; out.n = m.count || 1; }
    else if (m.crate) { out.crate = m.crate; out.n = m.count || 1; }
    else if (m.effect) { out.fx = m.effect; out.n = 1; }
    else if (m.mat) { out.mat = m.mat; out.n = m.count || 1; }
    // Work on your cart (craften v3): { cart: { name, text, passive: { cartRoom: 2 }, sturdy: 0.5 } }, done once
    else if (m.cart) { const { name, text, ...rest } = m.cart; if (!name || !text) wrong(at, 'cart work needs a name and a text');
      out.fx = id; out.cart = rest; out.n = 1; L.ui['fx_' + id] = name; L.ui['fxd_' + id] = text; }
    else wrong(at, 'makes: a number, or { item }, { crate }, { mat }, { cart } or { effect }');
    if (r.unlock) { (r.unlock || []).forEach(u => { if (!UNLOCK.includes(u)) wrong(at, `unlock: "${u}" is not a way to learn a recipe (${UNLOCK.join(', ')})`); }); out.unlock = r.unlock.slice(); }
    if (r.learn && r.learn.how) out.how = r.learn.how;
    if (r.learn && r.learn.where) out.where = r.learn.where;      // the town whose story teaches it: rumours name it
    if (r.learn && r.learn.rumour) out.rumour = r.learn.rumour;   // { story: '…', master: '…' }: a rumour of your own, instead of the usual words
    C.recipes[id] = out;
    if (r.learn && r.learn.hint) C.hints[id] = r.learn.hint;
    if (r.item) {
      const { name, text, id: _, ...rule } = r.item;
      if (!name || !text) wrong(at, 'the item needs a name and a text');
      if (R.items[thing]) wrong(at, `the item "${thing}" also stands in data/rules.js`);
      R.items[thing] = rule; L.items[thing] = [name, text];
    }
    const sold = out.makes;
    if (r.sell) { if (r.sell.value != null) C.sell.value[sold] = r.sell.value; (r.sell.likes || []).forEach(t => { (C.sell.likes[t] = C.sell.likes[t] || []).push(sold); }); }
    (r.known || []).forEach(who => { (C.start[who] = C.start[who] || []).push(id); });
    if (r.takeApart) C.dismantle[r.takeApart] = id;
    if (r.rogue) C.home.rogue.recipes.push(id);
    // A blueprint you can find: a sheet of notes (bp_<recipe>) in your Pack.
    if ((r.unlock || []).includes('blueprint')) { const bp = 'bp_' + id, what = r.item ? r.item.name : id.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
      R.items[bp] = { kind: 'key', blueprint: id }; L.items[bp] = ['Blueprint: ' + what, 'A sheet of notes and a drawing. Read it to learn how it is made (a Lore test).']; out.blueprint = bp; }
  }

  // Quality (craften v3, step 6): gear a recipe makes comes as common (the thing itself) or uncommon, rare and epic
  // variants, item ids like 'silver_blade~rare'. A variant is an item of its own, so everything that reads items works
  // with it: +1 on its main number (uncommon), +1 and a trait (rare), +2 and a stronger trait (epic): name~rare~serrated,
  // a trait from quality.traitsFor. name~rare and name~epic (+1 on a skill in place of a trait) stay for gear made before.
  function addQualities(C, R, L) {
    const Q = C.quality; if (!Q) return;
    const trait = { main: 'arms', off: 'survival', body: 'survival', neck: 'lore', trinket: 'lore', head: 'survival', hands: 'craft', feet: 'survival' };
    for (const r of Object.values(C.recipes)) {
      const k = r.makes, it = k && R.items[k]; if (!it || it.kind !== 'gear' || k.includes('~')) continue;
      r.quality = true;
      for (const q of Q.tiers) {
        const v = JSON.parse(JSON.stringify(it)), up = q === 'epic' ? 2 : 1;
        if (v.weaponDmg > 0) v.weaponDmg += up;
        else if (v.armour > 0) v.armour += up;
        else if (v.skillDmg) { const s = Object.keys(v.skillDmg)[0]; v.skillDmg[s] += up; }
        else if (v.arcana) v.arcana += up;
        else if (v.skills) { const s = Object.keys(v.skills)[0]; v.skills[s] += up; }
        if (q !== 'uncommon') { const s = (v.skills && Object.keys(v.skills)[0]) || trait[v.slot] || 'arms'; v.skills = Object.assign({}, v.skills); v.skills[s] = (v.skills[s] || 0) + 1; }
        v.quality = q; v.base = k;
        const id = k + '~' + q; R.items[id] = v;
        L.items[id] = [L.items[k][0], L.items[k][1] + ' ' + ((Q.oldText || {})[q] || Q.text[q])];
        if (C.sell.value[k] != null) C.sell.value[id] = Math.round(C.sell.value[k] * Q.price[q]);
        for (const t in C.sell.likes) if (C.sell.likes[t].includes(k)) C.sell.likes[t].push(id);
        if (C.dismantle[k]) C.dismantle[id] = C.dismantle[k];
        // The same tier with a trait in place of the skill (name~rare~serrated): this is what you make now.
        if (q === 'uncommon') continue;
        for (const t of (Q.traitsFor || {})[it.slot] || []) {
          const T = Q.traits[t] || wrong(`quality, traitsFor ${it.slot}`, `there is no trait "${t}"`), tv = JSON.parse(JSON.stringify(it)), add = T[q];
          if (tv.weaponDmg > 0) tv.weaponDmg += up; else if (tv.armour > 0) tv.armour += up; else if (tv.skillDmg) { const s = Object.keys(tv.skillDmg)[0]; tv.skillDmg[s] += up; } else if (tv.skills) { const s = Object.keys(tv.skills)[0]; tv.skills[s] += up; }
          if (add.passive) tv.passive = Object.assign({}, tv.passive, add.passive);
          if (add.causes) tv.causes = Object.assign({}, typeof tv.causes === 'object' && !Array.isArray(tv.causes) ? tv.causes : {}, add.causes);
          if (add.immune) tv.immune = [...new Set([...(tv.immune || []), ...add.immune])];
          if (add.skills) { tv.skills = Object.assign({}, tv.skills); for (const s in add.skills) tv.skills[s] = (tv.skills[s] || 0) + add.skills[s]; }
          tv.quality = q; tv.base = k; tv.trait = t;
          const tid = id + '~' + t; R.items[tid] = tv;
          L.items[tid] = [T.name + ' ' + L.items[k][0], L.items[k][1] + ' ' + Q.text[q].split(',')[0] + '. ' + T.name + ': ' + T.text];
          if (C.sell.value[k] != null) C.sell.value[tid] = C.sell.value[id];
          for (const town in C.sell.likes) if (C.sell.likes[town].includes(k)) C.sell.likes[town].push(tid);
          if (C.dismantle[k]) C.dismantle[tid] = C.dismantle[k];
        }
      }
    }
  }

  function addMaterial(C, L, id, m) {
    const at = `materials, ${id}`; only(at, m, MATERIAL);
    if (C.mats[id]) wrong(at, 'this material is written twice');
    C.mats[id] = Object.assign({ icon: m.icon }, m.picture ? { img: m.picture } : {}, m.rare ? { rare: true } : {}, m.made ? { made: true } : {});
    (L.mats = L.mats || {})[id] = [m.name, m.text];
    for (const [place, n] of Object.entries(m.gather || {})) {
      const G = C.gather[place] || wrong(at, `"${place}" has no gathering (data/crafting.js, gather)`);
      if (n === 'rare') G.rare.push(id); else for (let i = 0; i < n; i++) G.common.push(id);
    }
    (m.road || []).forEach(k => { (C.roads[k] = C.roads[k] || []).push(id); });
    for (const [place, price] of Object.entries(m.market || {})) (C.supplies[place] = C.supplies[place] || {})[id] = price;
    if (m.sellsFor) C.matSale.rare[id] = m.sellsFor;
    if (m.follows) (C.follows = C.follows || {})[id] = m.follows;
  }

  window.CRAFT_FILES = {
    crafts, materials, RECIPE, MATERIAL,
    build(C, R, L) {
      C.mats = C.mats || {};   // everything about materials stands in data/crafts/materials.js
      for (const def of materials) for (const [id, m] of Object.entries(def)) addMaterial(C, L, id, m);
      for (const def of crafts) {
        only(def.craft || 'a craft file', def, ['craft', 'recipes']);
        if (!C.crafts[def.craft]) wrong(def.craft, 'this craft is not in data/crafting.js (crafts)');
        for (const [id, r] of Object.entries(def.recipes || {})) addRecipe(C, R, L, def.craft, id, r);
      }
      addQualities(C, R, L);
    }
  };
})();

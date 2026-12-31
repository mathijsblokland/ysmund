// What a story does that has no words in the language of the story files (js/story.js): a story calls it with do: 'name'.
// Keep this list short. Is something needed in more than two stories, then give it a word of its own.
window.STORY_CODE = {
  // You wake up in an inn: patched up, but with a Brush with Death (rules: death).
  'knocked-out': S => window.H.knockedOut(S),
  // The last fight of chapter 1 cost you your life once. It counts in the numbers at the end.
  'count-a-death': S => { S.stats = S.stats || {}; S.stats.deaths = (S.stats.deaths || 0) + 1; },
  // The old stones of the Beacon: never less than three quarters of your health when the last fight begins.
  'warm-stones': S => { S.hp = Math.max(S.hp, Math.ceil(window.H.maxhp(S) * 0.75)); },
  // Somebody shares a dish (craften v3): a cooked recipe you do not know yet becomes a rumour you tasted. {found} says what.
  'taste-a-dish': S => { const H = window.H, C = window.CRAFT.recipes, h = S.heard || {};
    const l = Object.keys(C).filter(r => C[r].craft === 'cooking' && !C[r].cls && !C[r].mat && !(h[r] || {}).taste && !H.knows(S, r) && (C[r].level || 1) <= 12);
    const r = l.length ? l[Math.floor(Math.random() * l.length)] : null;
    S.hp = Math.min(H.maxhp(S), S.hp + 2);
    if (r) { H.hear(S, r, 'taste', S.place || 1); S.lastFind = `${H.recipeName(r)}. You eat slowly and try to name what is in it. <b>A rumour in your Recipe Book. +2 health.</b>`; }
    else S.lastFind = 'Good, plain food, and you know how it is made. <b>+2 health.</b>'; },
  // The cart with the vials (craften v3): you smell something from alchemy that you do not know yet. {found} says what.
  'smell-a-vial': S => { const H = window.H, C = window.CRAFT.recipes, h = S.heard || {};
    const l = Object.keys(C).filter(r => C[r].craft === 'alchemy' && !C[r].cls && !C[r].mat && !(h[r] || {}).smell && !H.knows(S, r) && (C[r].level || 1) <= 14);
    const r = l.length ? l[Math.floor(Math.random() * l.length)] : null;
    if (r) { H.hear(S, r, 'smell', S.place || 1); S.lastFind = `The label says ${H.recipeName(r)}. You breathe in, slowly, and think about what is in it. <b>A rumour in your Recipe Book.</b>`; }
    else S.lastFind = 'You name everything in it before he can put the cork back. He looks at you with new respect. "Colleague," he says.'; },
  // An old camp on the road: a recipe that you do not know yet, or some salt. {found} says what it was.
  'find-a-recipe': S => { const H = window.H, r = H.unknownRecipe(S, ['fish_stew', 'healing_draught', 'firepot', 'hunters_snare', 'mulled_wine']);
    if (r) { H.learn(S, r); S.lastFind = `A recipe, written in a careful hand. <b>New recipe: ${H.recipeName(r)}.</b>`; } else { H.giveMat(S, 'salt', 2); S.lastFind = 'Only salt. Someone was saving it. <b>+2 Salt.</b>'; } }
};

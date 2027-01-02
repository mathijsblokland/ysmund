// What a story does that has no words in the language of the story files (js/story.js): a story calls it with do: 'name'.
// Keep this list short. Is something needed in more than two stories, then give it a word of its own.
window.STORY_CODE = {
  // You wake up in an inn: patched up, but with a Brush with Death (rules: death).
  'knocked-out': S => window.H.knockedOut(S),
  // From the Drowned Spire they carry you back to Ysmund: there is no inn out there.
  'back-from-the-spire': S => { if (S.place === 'ruin') S.place = 'ysmund'; },
  // The Still Pool: the points of your class skills are yours again.
  'choose-skills-again': S => window.H.rethink(S),
  // The last fight of chapter 1 cost you your life once. It counts in the numbers at the end.
  'count-a-death': S => { S.stats = S.stats || {}; S.stats.deaths = (S.stats.deaths || 0) + 1; },
  // The old stones of the Beacon: never less than three quarters of your health when the last fight begins.
  'warm-stones': S => { S.hp = Math.max(S.hp, Math.ceil(window.H.maxhp(S) * 0.75)); },
  // Somebody shares a dish (craften v3): a cooked recipe you do not know yet becomes a rumour you tasted. {found} says what.
  'taste-a-dish': S => { const H = window.H, C = window.CRAFT.recipes, h = S.heard || {};
    const T = window.CRAFT.taste || {}, here = T[S.place] || T.road || [];   // the dishes of this place (data/crafting.js: taste)
    const l = here.filter(r => C[r] && !(h[r] || {}).taste && !H.knows(S, r));
    const r = l.length ? l[Math.floor(Math.random() * l.length)] : null;
    S.hp = Math.min(H.maxhp(S), S.hp + 2);
    if (r) { H.hear(S, r, 'taste', S.place || 1); S.lastFind = `${H.recipeName(r)}. You eat slowly and try to name what is in it. <b>A rumour in your Recipe Book. +2 health.</b>`; }
    else S.lastFind = 'Good, plain food, and you know how it is made. <b>+2 health.</b>'; },
  // Hedda pays a bounty for every road reaver you beat (counted in js/fights.js), and the Watch thinks a little better of you.
  'claim-reaver-bounty': S => { const n = S.flags.reaver_bounty || 0; delete S.flags.reaver_bounty; S.gold += n * 4; window.H.repChange(S, 'watch', 1);
    S.lastFind = `Hedda counts the scarves twice, then the coins. <b>+${n * 4} crowns.</b>`; },
  // An old camp on the road: a recipe that you do not know yet, or some salt. {found} says what it was.
  'find-a-recipe': S => { const H = window.H, r = H.unknownRecipe(S, ['fish_stew', 'healing_draught', 'firepot', 'hunters_snare', 'mulled_wine']);
    if (r) { H.learn(S, r); S.lastFind = `A recipe, written in a careful hand. <b>New recipe: ${H.recipeName(r)}.</b>`; } else { H.giveMat(S, 'salt', 2); S.lastFind = 'Only salt. Someone was saving it. <b>+2 Salt.</b>'; } }
};

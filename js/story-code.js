// What a story does that has no words in the language of the story files (js/story.js): a story calls it with do: 'name'.
// Keep this list short. Is something needed in more than two stories, then give it a word of its own.
window.STORY_CODE = {
  // You wake up in an inn: patched up, but with a Brush with Death (rules: death).
  'knocked-out': S => window.H.knockedOut(S),
  // The last fight of chapter 1 cost you your life once. It counts in the numbers at the end.
  'count-a-death': S => { S.stats = S.stats || {}; S.stats.deaths = (S.stats.deaths || 0) + 1; },
  // The old stones of the Beacon: never less than three quarters of your health when the last fight begins.
  'warm-stones': S => { S.hp = Math.max(S.hp, Math.ceil(window.H.maxhp(S) * 0.75)); },
  // An old camp on the road: a recipe that you do not know yet, or some salt. {found} says what it was.
  'find-a-recipe': S => { const H = window.H, r = H.unknownRecipe(S, ['fish_stew', 'healing_draught', 'firepot', 'hunters_snare', 'mulled_wine']);
    if (r) { H.learn(S, r); S.lastFind = `A recipe, written in a careful hand. <b>New recipe: ${H.recipeName(r)}.</b>`; } else { H.giveMat(S, 'salt', 2); S.lastFind = 'Only salt. Someone was saving it. <b>+2 Salt.</b>'; } }
};

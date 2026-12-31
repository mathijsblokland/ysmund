// Smithing: at a forge (Ysmund, Greyhold). The test is Craft; a Fighter may use Arms.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'smithing',
  recipes: {
    lockpicks: {
      needs: { iron_bar: 1 },
      test: 3,
      unlock: ['start', 'rogue', 'story', 'apart', 'experiment'],
      makes: 1,
      item: {
        name: 'Iron Lockpicks',
        text: 'Opens simple locks without a test. On a hard lock it is a test, and they break if you fail.',
        kind: 'key' },
      sell: { value: 9, likes: ['saltmere'] },
      known: ['thief'],
      takeApart: 'lockpicks',
      rogue: true,
      learn: {
        where: 'greyhold',
        how: 'The Greyhold Guild sells the blueprint. Thieves are born knowing it.',
        hint: 'The iron needs a fire hot enough to shape it.' } },

    iron_spikes: {
      needs: { iron_bar: 1, hide: 1 },
      test: 3,
      unlock: ['story', 'apart', 'experiment'],
      makes: 1,
      item: {
        name: 'Iron Spikes',
        text: 'Strapped to your boots, they bite into ice and wet rock. You cross the Spire causeway safely.',
        kind: 'key' },
      sell: { value: 14, likes: ['ysmund', 'camp'] },
      takeApart: 'iron_spikes',
      learn: {
        where: 'greyhold',
        how: 'The smith in Greyhold might show you, if you work her bellows.',
        hint: 'Iron, yes, but something to strap it to your boots.' } },

    silver_blade: {
      level: 3,
      needs: { iron_bar: 2, silver_blank: 1 },
      test: 4,
      unlock: ['story', 'experiment', 'level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Silver Blade',
        text: 'A Greyhold blade with a silver edge. +2 damage, and +2 more against the Silence and the hollowed.',
        kind: 'gear', slot: 'main', weaponDmg: 2, silenceDmg: 2 },
      sell: { value: 42, likes: ['ysmund'] },
      learn: {
        where: 'greyhold',
        how: 'The smith in Greyhold forges them for those the Guild trusts. Silver bites the hollowed.',
        hint: 'Good iron and a good fire, and a metal the dark does not like.' } },

    tools_crate: {
      needs: { iron_ore: 2, coal: 1, pine_resin: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: { crate: 'tools' },
      learn: {
        where: 'greyhold',
        how: 'The Guild forge in Greyhold turns out tools by the crate. Work a shift at the anvil.',
        hint: 'Ore from the mountain, something black to heat it with, and something sticky for the handles.' } },

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
    spiked_shield: {
      class: 'fighter',
      needs: { iron_bar: 2, cured_leather: 1 },
      test: 3,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Spiked Shield',
        text: 'Armour 1, and +1 damage on Arms attacks. Not with a weapon that needs both hands.',
        kind: 'gear', slot: 'off', armour: 1, skillDmg: { arms: 1 } },
      sell: { value: 32 } },

    oathblade: {
      class: 'fighter',
      level: 3,
      needs: { iron_bar: 3, silver_blank: 1, frost_crystal: 1 },
      test: 5,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Oathblade',
        text: 'You forged it, and it knows. +3 damage on weapon attacks and +1 Intimidation.',
        kind: 'gear', slot: 'main', weaponDmg: 3, skills: { intimidation: 1 } },
      sell: { value: 60 } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    iron_bar: {
      needs: { iron_ore: 2, coal: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'iron_bar', count: 2 },
      learn: { how: 'Every smith starts here.', hint: 'Ore and coal, in a fire hot enough.' } },

    silver_blank: {
      needs: { silver: 1, coal: 1 },
      test: 2,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'silver_blank', count: 1 },
      learn: { how: 'Every smith starts here.', hint: 'Silver, melted clean.' } }
  }
});

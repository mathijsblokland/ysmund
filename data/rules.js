// Game rules: language-neutral ids and numbers. Names and descriptions live in the language files.
window.RULES = {
  skills: ['arms', 'arcana', 'stealth', 'deceit', 'persuasion', 'intimidation', 'lore', 'survival', 'craft'],
  maxSkill: 10,
  createMax: 4,
  freePoints: 2,
  maxLevel: 30,
  xpToNext: L => 12 + 8 * L,          // xp needed to go from level L to L+1
  tiers: { 1: { level: 1, cost: 1 }, 2: { level: 5, cost: 1 }, 3: { level: 12, cost: 2 }, 4: { level: 18, cost: 2 } },
  saveSlots: 3,

  deck: ['0', '0', '0', '0', '0', '0', '+1', '+1', '+1', '+1', '+1', '-1', '-1', '-1', '-1', '-1', '-2', '+2', 'miss', 'x2'],

  races: {
    human:    { skills: {}, hp: 0, freePoints: 1, treePoints: 1, branch: ['adaptable', 'stubborn', 'common_tongue'], colour: '#8a6b58' },
    rimeborn: { skills: { survival: 1, lore: 1 }, hp: 0, branch: ['frostblood', 'iceglass_eyes', 'song_of_clans'], colour: '#7f9fc0' },
    frogfolk: { skills: { stealth: 1, survival: 1 }, hp: 0, branch: ['long_leap', 'bog_remedy', 'deep_croak'], colour: '#5f7a45' },
    felari:   { skills: { stealth: 1, persuasion: 1 }, hp: 0, branch: ['nine_lives', 'cats_grace', 'velvet_purse'], colour: '#b08a5a' },
    drakkin:  { skills: { arms: 1, intimidation: 1 }, hp: 3, branch: ['ember_breath', 'scaled_hide', 'clan_oath'], colour: '#a5462e' }
  },

  backgrounds: {
    sailor:   { skills: { survival: 1, arms: 1 }, gold: 25, items: {}, perk: 'sea_legs' },
    merchant: { skills: { persuasion: 1, lore: 1 }, gold: 60, items: {}, perk: 'ledger_mind' },
    hunter:   { skills: { survival: 1, stealth: 1 }, gold: 20, items: { bow: 1 }, perk: 'tracker' },
    acolyte:  { skills: { lore: 1, arcana: 1 }, gold: 15, items: { healing_draught: 2 }, perk: 'minor_mending' },
    thief:    { skills: { stealth: 1, deceit: 1 }, gold: 15, items: { smokebomb: 1 }, perk: 'light_fingers' },
    noble:    { skills: { persuasion: 1, intimidation: 1 }, gold: 40, items: { signet_ring: 1 }, perk: 'old_blood' }
  },

  // strike: the skill of your class's own basic attack, when it is better than Arms (see actions.attack_<class>).
  classes: {
    fighter:   { skills: { arms: 3, intimidation: 1 }, hp: 14, gear: { main: 'sword', body: 'chain_mail' }, items: { healing_draught: 1 }, branches: ['blade', 'shield', 'warlord'], colour: '#8a3b34' },
    mage:      { strike: 'arcana', skills: { arcana: 3, lore: 1 }, hp: 13, gear: { main: 'staff', body: 'wool_robes' }, items: { healing_draught: 1 }, branches: ['flame', 'frost', 'runelore'], colour: '#3d6fa8' },
    rogue:     { strike: 'stealth', skills: { deceit: 2, persuasion: 1, stealth: 2 }, hp: 12, gear: { main: 'dagger', body: 'leather_armour' }, items: { smokebomb: 1 }, branches: ['shadow', 'silvertongue', 'trickery'], colour: '#5a4a7a' },
    ranger:    { skills: { survival: 3, arms: 1, stealth: 1 }, hp: 13, gear: { main: 'bow', body: 'leather_armour' }, items: { healing_draught: 1 }, branches: ['archery', 'beastbond', 'wayfinding'], colour: '#4f6b3a' },
    alchemist: { strike: 'craft', skills: { craft: 3, lore: 1, arcana: 1 }, hp: 13, gear: { main: 'dagger', body: 'leather_armour' }, items: { healing_draught: 2, firepot: 1 }, branches: ['brewing', 'bombs', 'transmutation'], colour: '#a0702a' }
  },

  branches: {
    blade: ['keen_edge', 'steady_hand', 'riposte', 'whirlwind'],
    shield: ['bulwark', 'brace', 'unbroken', 'last_stand'],
    warlord: ['battle_cry', 'rally', 'hold_the_line', 'iron_reputation'],
    flame: ['firebolt', 'kindle', 'firestorm', 'phoenix_heart'],
    frost: ['frostbind', 'ice_ward', 'shatter', 'winters_grasp'],
    runelore: ['rune_sight', 'warding_glyph', 'sparkrune', 'runesmith'],
    shadow: ['shadowstep', 'backstab', 'vanish', 'assassins_mark'],
    silvertongue: ['silver_tongue', 'warm_smile', 'haggler', 'masterful_lie'],
    trickery: ['smoke_and_mirrors', 'lucky_coin', 'loaded_dice', 'grand_scheme'],
    archery: ['aimed_shot', 'quick_draw', 'volley', 'heartseeker'],
    beastbond: ['animal_companion', 'calm_the_wild', 'pack_leader', 'spirit_of_the_wild'],
    wayfinding: ['pathfinder', 'forager', 'weatherwise', 'secret_roads'],
    brewing: ['brew_healing', 'potent_brews', 'elixir_of_fate', 'panacea'],
    bombs: ['firepot_toss', 'smoke_craft', 'frost_flask', 'grand_detonation'],
    transmutation: ['assay', 'refine', 'silver_from_lead', 'philosophers_spark']
  },

  // fx: immune [conditions you can never get], cures [conditions removed when learned]
  // fx: skill (+n), maxhp, deck {remove|add|replace}, action (combat), key (story/trade flag), passive {...}, tree (+points)
  perks: {
    // Fighter
    keen_edge: { type: 'passive', fx: { passive: { weaponDmg: 2 } } },
    steady_hand: { type: 'card', fx: { deck: { remove: '-1' } } },
    riposte: { type: 'passive', fx: { passive: { riposte: 2 } } },
    whirlwind: { type: 'action', fx: { action: 'whirlwind' } },
    bulwark: { type: 'stat', fx: { maxhp: 5 } },
    brace: { type: 'action', fx: { action: 'brace' } },
    unbroken: { type: 'card', fx: { deck: { remove: '-2' } } },
    last_stand: { type: 'passive', fx: { passive: { lastStand: true } } },
    battle_cry: { type: 'stat', fx: { skill: { intimidation: 1 } } },
    rally: { type: 'action', fx: { action: 'rally' } },
    hold_the_line: { type: 'key', fx: { key: 'hold_the_line' } },
    iron_reputation: { type: 'key', fx: { key: 'iron_reputation' } },
    // Mage
    firebolt: { type: 'action', fx: { action: 'firebolt' } },
    kindle: { type: 'card', fx: { deck: { add: ['+1', '+1'] } } },
    firestorm: { type: 'action', fx: { action: 'firestorm' } },
    phoenix_heart: { type: 'passive', fx: { passive: { healOnKill: 3 } } },
    frostbind: { type: 'action', fx: { action: 'frostbind' } },
    ice_ward: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    shatter: { type: 'action', fx: { action: 'shatter' } },
    winters_grasp: { type: 'action', fx: { action: 'winters_grasp' } },
    rune_sight: { type: 'stat', fx: { skill: { lore: 1 }, key: 'rune_sight' } },
    warding_glyph: { type: 'key', fx: { key: 'warding_glyph' } },
    sparkrune: { type: 'key', fx: { key: 'sparkrune' } },
    runesmith: { type: 'key', fx: { key: 'runesmith' } },
    // Rogue
    shadowstep: { type: 'stat', fx: { skill: { stealth: 1 }, passive: { fleeAuto: true } } },
    backstab: { type: 'action', fx: { action: 'backstab' } },
    vanish: { type: 'key', fx: { key: 'vanish' } },
    assassins_mark: { type: 'action', fx: { action: 'assassins_mark' } },
    silver_tongue: { type: 'stat', fx: { skill: { deceit: 1 } } },
    warm_smile: { type: 'stat', fx: { skill: { persuasion: 1 } } },
    haggler: { type: 'key', fx: { key: 'haggler' } },
    masterful_lie: { type: 'key', fx: { key: 'masterful_lie' } },
    smoke_and_mirrors: { type: 'action', fx: { action: 'smoke_and_mirrors' } },
    lucky_coin: { type: 'card', fx: { deck: { add: ['blessing'] } } },
    loaded_dice: { type: 'card', fx: { deck: { replace: ['miss', '0'] } } },
    grand_scheme: { type: 'key', fx: { key: 'grand_scheme' } },
    // Ranger
    aimed_shot: { type: 'action', fx: { action: 'aimed_shot' } },
    quick_draw: { type: 'card', fx: { deck: { remove: '-1' } } },
    volley: { type: 'action', fx: { action: 'volley' } },
    heartseeker: { type: 'action', fx: { action: 'heartseeker' } },
    animal_companion: { type: 'passive', fx: { passive: { companion: 2 } } },
    calm_the_wild: { type: 'key', fx: { key: 'calm_the_wild' } },
    pack_leader: { type: 'passive', fx: { passive: { companion: 2 } } },
    spirit_of_the_wild: { type: 'key', fx: { key: 'spirit_of_the_wild' } },
    pathfinder: { type: 'key', fx: { key: 'pathfinder' } },
    forager: { type: 'key', fx: { key: 'forager' } },
    weatherwise: { type: 'key', fx: { key: 'weatherwise' } },
    secret_roads: { type: 'key', fx: { key: 'secret_roads' } },
    // Alchemist
    brew_healing: { type: 'key', fx: { key: 'brew_healing' } },
    potent_brews: { type: 'passive', fx: { passive: { potentBrews: true } } },
    elixir_of_fate: { type: 'card', fx: { deck: { add: ['blessing'] } } },
    panacea: { type: 'key', fx: { key: 'panacea' } },
    firepot_toss: { type: 'action', fx: { action: 'firepot_toss' } },
    smoke_craft: { type: 'key', fx: { key: 'smoke_craft' } },
    frost_flask: { type: 'action', fx: { action: 'frost_flask' } },
    grand_detonation: { type: 'action', fx: { action: 'grand_detonation' } },
    assay: { type: 'stat', fx: { skill: { lore: 1 }, key: 'assay' } },
    refine: { type: 'key', fx: { key: 'refine' } },
    silver_from_lead: { type: 'key', fx: { key: 'silver_from_lead' } },
    philosophers_spark: { type: 'key', fx: { key: 'philosophers_spark' } },
    // Racial
    adaptable: { type: 'stat', fx: { tree: 1 } },
    stubborn: { type: 'passive', fx: { passive: { stubborn: true } } },
    common_tongue: { type: 'key', fx: { key: 'common_tongue' } },
    frostblood: { type: 'passive', fx: { immune: ['frostbitten'] } },
    iceglass_eyes: { type: 'key', fx: { key: 'iceglass_eyes' } },
    song_of_clans: { type: 'key', fx: { key: 'song_of_clans', rep: { rimeborn: 2 } } },
    long_leap: { type: 'passive', fx: { passive: { fleeAuto: true } } },
    bog_remedy: { type: 'key', fx: { key: 'bog_remedy' } },
    deep_croak: { type: 'stat', fx: { skill: { intimidation: 1 } } },
    nine_lives: { type: 'passive', fx: { passive: { lastStand: true } } },
    cats_grace: { type: 'card', fx: { deck: { add: ['+1'] } } },
    velvet_purse: { type: 'key', fx: { key: 'velvet_purse' } },
    ember_breath: { type: 'action', fx: { action: 'ember_breath', cures: ['frostbitten'] } },
    scaled_hide: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    clan_oath: { type: 'key', fx: { key: 'clan_oath' } },
    // Background (free)
    sea_legs: { type: 'key', fx: { key: 'sea_legs' } },
    ledger_mind: { type: 'key', fx: { key: 'ledger_mind' } },
    tracker: { type: 'key', fx: { key: 'tracker' } },
    minor_mending: { type: 'action', fx: { action: 'minor_mending' } },
    light_fingers: { type: 'key', fx: { key: 'light_fingers' } },
    old_blood: { type: 'key', fx: { key: 'old_blood' } }
  },

  // Combat actions. skill: check skill. dmg: base damage (+ up to 2 for a strong success). aoe: hits all.
  // stun: enemy loses its next turn. safe: from a distance, so enemies hit you less often that round. uses: per fight. hpCost: costs hp.
  actions: {
    attack: { skill: 'arms', dmg: 3, weapon: true },
    // The basic attack of a class that does not fight with Arms. Always there, as often as you like.
    attack_rogue: { skill: 'stealth', dmg: 4, weapon: true, safe: true },   // a quick cut from the dark: hits harder, and harder to hit back
    attack_mage: { skill: 'arcana', dmg: 3 },                       // a bolt of raw arcane force
    attack_alchemist: { skill: 'craft', dmg: 3, aoe: false },       // a stinging vial
    whirlwind: { skill: 'arms', dmg: 3, aoe: true, weapon: true, uses: 1 },
    brace: { skill: 'arms', guard: true, dc: -1 },
    rally: { skill: 'intimidation', inspire: true, dc: -1 },
    firebolt: { skill: 'arcana', dmg: 4, fire: true },
    firestorm: { skill: 'arcana', dmg: 3, aoe: true, fire: true, hpCost: 2 },
    frostbind: { skill: 'arcana', dmg: 1, stun: true },
    shatter: { skill: 'arcana', dmg: 6, hpCost: 2 },
    winters_grasp: { skill: 'arcana', dmg: 1, stun: true, aoe: true, hpCost: 2 },
    backstab: { skill: 'stealth', dmg: 6, firstRound: true },
    assassins_mark: { skill: 'stealth', execute: 5 },
    smoke_and_mirrors: { auto: true, escape: true, uses: 1 },
    aimed_shot: { skill: 'arms', dmg: 4, safe: true, needs: 'bow' },
    volley: { skill: 'arms', dmg: 2, aoe: true, safe: true, needs: 'bow' },
    heartseeker: { auto: true, dmg: 7, uses: 1 },
    firepot_toss: { skill: 'craft', dmg: 3, aoe: true, fire: true, uses: 1 },
    frost_flask: { skill: 'craft', dmg: 1, stun: true, aoe: true, uses: 1 },
    grand_detonation: { skill: 'craft', dmg: 6, aoe: true, fire: true, uses: 1 },
    ember_breath: { skill: 'arms', dmg: 3, fire: true, uses: 2, cures: ['frostbitten'] },
    minor_mending: { skill: 'arcana', heal: 4, dc: 2, uses: 2 },
    climb: { skill: 'stealth', dmg: 3, best: ['stealth', 'survival', 'deceit', 'persuasion'] },
    intimidate: { skill: 'intimidation', scare: true },
    flee: { skill: 'stealth', flee: true }
  },

  items: {
    healing_draught: { kind: 'use', heal: 7, price: 8 },
    smokebomb: { kind: 'use', escape: true, price: 10 },
    firepot: { kind: 'use', dmg: 4, aoe: true, fire: true, price: 12 },
    antidote: { kind: 'use', cures: 'poisoned', price: 10 },
    // made by cooking and crafting (data/crafting.js)
    fish_stew: { kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 3 },
    smoked_whale: { kind: 'use', food: true, heal: 2, cond: 'warm', days: 3, cures: 'frostbitten' },
    mulled_wine: { kind: 'use', food: true, heal: 2, cond: 'inspired' },
    rune_of_light: { kind: 'use', dmg: 3, aoe: true, fire: true },
    lockpicks: { kind: 'key' }, iron_spikes: { kind: 'key' }, hunters_snare: { kind: 'key' },
    frostward_charm: { kind: 'key', immune: ['frostbitten'] },
    miners_pie: { kind: 'use', food: true, heal: 6, cond: 'well_fed', days: 3, crewMood: 2 },
    frost_salve: { kind: 'use', heal: 3, cures: 'frostbitten', cond: 'warm', days: 4 },
    silver_blade: { kind: 'gear', slot: 'main', weaponDmg: 2, silenceDmg: 2 },
    fur_cloak: { kind: 'gear', slot: 'body', armour: 1, skills: { survival: 1 } },
    tide_amulet: { kind: 'gear', slot: 'neck', skills: { persuasion: 1, lore: 1 } },
    // chapter 3: recipes of the coast
    spiced_chowder: { kind: 'use', food: true, heal: 5, cures: 'exhausted', cond: 'well_fed', days: 2 },
    signal_flare: { kind: 'use', dmg: 1, stun: true, aoe: true },
    resin_bandage: { kind: 'use', heal: 2, cures: 'wounded', price: 6 },
    oilskin_coat: { kind: 'gear', slot: 'body', armour: 0, skills: { survival: 1, stealth: 1 } },
    clear_lens: { kind: 'gear', slot: 'neck', skills: { lore: 1, arcana: 1 } },
    // Gear. slot: where it goes (head, body, main, hands, neck, trinket, off, feet). weaponDmg: on weapon attacks.
    // armour: off every blow, never more than half of it (combat.armourCap). skillDmg: on attacks with that skill.
    // skills: on tests. twoHanded: no shield with it. price: in the shops (data/shops.js).
    sword: { kind: 'gear', slot: 'main', weaponDmg: 1 },
    axe: { kind: 'gear', slot: 'main', weaponDmg: 2 },
    spear: { kind: 'gear', slot: 'main', weaponDmg: 1 },
    dagger: { kind: 'gear', slot: 'main', weaponDmg: 0 },
    bow: { kind: 'gear', slot: 'main', weaponDmg: 1, bow: true, twoHanded: true },
    staff: { kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 1, twoHanded: true },
    // Bought gear (data/shops.js), a step up from what you start with.
    steel_sword: { kind: 'gear', slot: 'main', weaponDmg: 2 },
    war_axe: { kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, stealth: -1 },
    stiletto: { kind: 'gear', slot: 'main', weaponDmg: 1, skills: { stealth: 1 } },
    longbow: { kind: 'gear', slot: 'main', weaponDmg: 2, bow: true, twoHanded: true },
    runed_staff: { kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 1, skillDmg: { arcana: 1 }, twoHanded: true },
    studded_leather: { kind: 'gear', slot: 'body', armour: 1 },
    scale_mail: { kind: 'gear', slot: 'body', armour: 2, stealth: -1 },
    warded_robes: { kind: 'gear', slot: 'body', armour: 1, skills: { arcana: 1 } },
    round_shield: { kind: 'gear', slot: 'off', armour: 1 },
    iron_helm: { kind: 'gear', slot: 'head', armour: 1, stealth: -1 },
    fur_hat: { kind: 'gear', slot: 'head', skills: { survival: 1 } },
    dark_hood: { kind: 'gear', slot: 'head', skills: { stealth: 1 } },
    work_gloves: { kind: 'gear', slot: 'hands', skills: { craft: 1 } },
    archers_bracer: { kind: 'gear', slot: 'hands', skillDmg: { arms: 1 } },
    sea_boots: { kind: 'gear', slot: 'feet', skills: { survival: 1 } },
    soft_boots: { kind: 'gear', slot: 'feet', skills: { stealth: 1 } },
    vial_bandolier: { kind: 'gear', slot: 'trinket', skillDmg: { craft: 1 } },
    lucky_charm: { kind: 'gear', slot: 'trinket', skills: { persuasion: 1 } },
    wool_robes: { kind: 'gear', slot: 'body', armour: 0 },
    leather_armour: { kind: 'gear', slot: 'body', armour: 0 },
    chain_mail: { kind: 'gear', slot: 'body', armour: 1, stealth: -1 },
    signet_ring: { kind: 'key' },
    black_shell: { kind: 'key' },
    ice_feather: { kind: 'key' },
    sparkstone: { kind: 'key', keep: true },
    spark_shard: { kind: 'key', keep: true },
    keepers_lantern: { kind: 'key', keep: true }, sealed_letter: { kind: 'key' }, keeper_reply: { kind: 'key' }, sea_chart: { kind: 'key' }, wreckers_ledger: { kind: 'key', keep: true }, blue_shard: { kind: 'key', keep: true },
    cloudberry_cask: { kind: 'key' },
    brass_compass: { kind: 'key' },
    watch_badge: { kind: 'key', keep: true }
  },

  // How strong enemies are (see threat() in the engine). A fight's level is the place's level or your own
  // level plus 1 for every 2 points your gear is better than your class's start (weapon damage, armour,
  // skill damage), whichever is higher; and every point of that gear gives enemies 6% more health (gearHp).
  // Per level above 1: +hp%, and +1 damage / difficulty every few levels.
  // threatEdge: dens and camps on the map (data/threats.js) fight this many levels above the place, and a pack
  // there is not weakened as a crowd (combat.crowd).
  scale: { hp: 0.22, threatEdge: 1, gearEvery: 2, gearHp: 0.06, dmgEvery: 2, dcEvery: 3, allyCap: 0.4, chapter2: 4, chapter3: 6,
    places: { ysmund: 1, camp: 2, saltmere: 2, greyhold: 3, ruin: 3 } },

  // Turns. Initiative: a die of this size, minus your best skill of `you`, or minus `quick` for the kind of enemy.
  // The lowest number goes first (as in Gloomhaven), never below 1.
  // An enemy on its turn rolls the same die and hits when it rolls above your `defence` (5 on a die of 10 = half
  // the time); `safe` is added to it after a shot from a distance or a cut from the dark.
  combat: { die: 10, reach: 2, /* no test, in a fight or in the story, above your skill +2 */ fleeReach: 1, you: ['stealth', 'survival'], quick: { beast: 2, human: 1, silence: 0 }, bossQuick: 1, defence: 5, safe: 2, armourCap: 0.5,
    crowd: { from: 3, dmg: -1, hp: 0.8 } },   // three or more ordinary enemies: each −1 damage and 80% health

  packSize: 24,         // World Bible: a Pack holds 24
  maxBlessings: 3,      // a deck never holds more; a good night's sleep only gives one when you have none left

  enemies: {
    frost_wolf:  { type: 'beast', hp: 4, dmg: 2, dc: 3 },
    quay_thug:   { type: 'human', hp: 7, dmg: 2, dc: 3 },
    mira_crew:   { type: 'human', hp: 6, dmg: 2, dc: 3 },
    rimeborn_spear: { type: 'human', hp: 6, dmg: 3, dc: 4 },
    jorik:       { type: 'human', hp: 6, dmg: 2, dc: 2 },
    road_reaver: { type: 'human', hp: 7, dmg: 2, dc: 3 },
    drowned_thug:{ type: 'human', hp: 6, dmg: 2, dc: 3 },
    hollowed:    { type: 'silence', hp: 8, dmg: 3, dc: 4, hit: 'frostbitten' },
    pale_silence:{ type: 'silence', hp: 30, dmg: 3, dc: 3, boss: true, hit: 'frostbitten', phase: { at: 0.5, heal: 5, dmg: 1 } },
    ice_bear:    { type: 'beast', hp: 12, dmg: 3, dc: 4 },
    deepcrawler: { type: 'beast', hp: 5, dmg: 2, dc: 3, hit: 'poisoned' },
    barrow_shade:{ type: 'silence', hp: 8, dmg: 3, dc: 3, hit: 'frostbitten' },   // the Restless Barrow: a hollowed that is easier to hit, for the first threat near Ysmund
    hollow_miner:{ type: 'silence', hp: 7, dmg: 2, dc: 4, hit: 'frostbitten' },
    // chapter 3: House Corvane's men on Skerry Point, and the keeper of the black lamp
    lampwarden:  { type: 'human', hp: 6, dmg: 2, dc: 3 },
    lamplighter: { type: 'human', hp: 20, dmg: 3, dc: 3, boss: true, phase: { at: 0.5, heal: 4, dmg: 1 } }
  },

  // Variants: enemies of the same kind are not all alike. Each ordinary enemy has a chance to be a variant
  // of its type (never a boss or a named enemy); two of the same kind in one fight are never the same variant.
  // hp: part of its health added or taken (0.3 = +30%), dmg and dc: added. Bosses and named enemies: unique.
  variantChance: 0.5,
  unique: ['jorik', 'pale_silence', 'lamplighter'],
  variants: {
    beast:   { young: { hp: -0.3, dmg: -1 }, scarred: { hp: 0.3 }, savage: { dmg: 1 }, alpha: { hp: 0.2, dmg: 1, dc: 1, rare: true } },
    human:   { green: { hp: -0.3, dc: -1 }, veteran: { hp: 0.3, dc: 1 }, brutal: { dmg: 1 } },
    silence: { faded: { hp: -0.3 }, deep: { hp: 0.2, dmg: 1 } }
  },

  // Health lost on each new day with this condition: day 1, day 2, day 3, and from day 4 on.
  condTicks: { frostbitten: [1, 2, 4, 6], poisoned: [1, 2, 4, 6] },

  conditions: {
    wounded: { maxhp: -2 },
    frostbitten: { skills: { arms: -1, stealth: -1 } },
    poisoned: { tick: 1 },
    exhausted: { all: -1 },
    inspired: { next: 1 },
    well_fed: { maxhp: 3 },
    warm: { immune: ['frostbitten'] },
    // After you fall: nothing cures it, not rest, not a remedy. It passes after `death.days` days.
    near_death: { maxhp: -4, all: -1, lasting: true },
    // After a long drinking contest (data/tavern.js): a day, and nothing helps but time.
    hungover: { all: -1, lasting: true }
  },
  // When you fall (health 0): you wake up in an inn, patched up to full health and rid of what the fight did to
  // you, with a Brush with Death. It costs no money, but the people who patched you up think less of you: `rep`
  // with the faction of that place (rules: factionHome; the Watch in Ysmund).
  death: { days: 3, rep: -2, cures: ['wounded', 'poisoned', 'frostbitten', 'exhausted'] },

  factions: ['watch', 'quay', 'rimeborn', 'guild', 'merchants'],
  // Where you meet a faction, if you have not dealt with it before (Reputation shows only factions you met).
  factionHome: { quay: 'ysmund', rimeborn: 'camp', guild: 'greyhold', merchants: 'saltmere' }
};

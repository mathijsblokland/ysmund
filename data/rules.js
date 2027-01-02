// Game rules: language-neutral ids and numbers. Names and descriptions live in the language files.
window.RULES = {
  skills: ['arms', 'arcana', 'stealth', 'deceit', 'persuasion', 'intimidation', 'lore', 'survival', 'craft'],
  maxSkill: 10,
  createMax: 4,
  freePoints: 2,
  maxLevel: 30,
  xpToNext: L => 12 + 8 * L,          // xp needed to go from level L to L+1
  tiers: { 1: { level: 1, cost: 1 }, 2: { level: 4, cost: 1 }, 3: { level: 8, cost: 2 }, 4: { level: 15, cost: 3 } },
  respecPrice: 5,                     // crowns per level, to choose your class skills again (the pool under Saltmere Abbey)
  saveSlots: 3, guestSlots: 1,   // heroes at a time, with and without an account
  cityEventsPerStay: 2,               // no more city events than this while you stay in one town

  // The Fate Deck, 20 cards. Two misses, and two each of +2 and -2 (2 January; it was one of each): a strong hero fails now
  // and then, a weak one has a better chance of a lucky card. Skill 2 above the difficulty: 90%. Equal: 60%. 2 below: 15%.
  deck: ['0', '0', '0', '0', '0', '+1', '+1', '+1', '+1', '-1', '-1', '-1', '-1', '+2', '+2', '-2', '-2', 'miss', 'miss', 'x2'],

  // Class cards: from skills that swap ordinary 0 cards for these. They count as 0 in every test, so you do not
  // hit more often, but in a fight they do something extra (see cardEffect in the engine).
  classCards: ['c_cleave', 'c_slam', 'c_drums', 'c_smoulder', 'c_chill', 'c_cut', 'c_split', 'c_bite', 'c_refresh', 'c_splash'],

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
    hunter:   { skills: { survival: 1, stealth: 1 }, gold: 20, items: { hunters_snare: 1 }, perk: 'tracker' },
    acolyte:  { skills: { lore: 1, arcana: 1 }, gold: 15, items: { healing_draught: 2 }, perk: 'minor_mending' },
    thief:    { skills: { stealth: 1, deceit: 1 }, gold: 15, items: { smokebomb: 1 }, perk: 'light_fingers' },
    noble:    { skills: { persuasion: 1, intimidation: 1 }, gold: 40, items: { signet_ring: 1 }, perk: 'old_blood' }
  },

  // strike: the skill of your class's own basic attack, when it is better than Arms (see actions.attack_<class>).
  classes: {
    fighter:   { skills: { arms: 3, intimidation: 1 }, hp: 14, gear: { main: 'sword', body: 'chain_mail' }, items: { healing_draught: 1 }, branches: ['blade', 'shield', 'warlord'], colour: '#8a3b34' },
    mage:      { strike: 'arcana', skills: { arcana: 3, lore: 1 }, hp: 14, gear: { main: 'staff', body: 'wool_robes' }, items: { healing_draught: 1 }, branches: ['flame', 'frost', 'runelore'], colour: '#3d6fa8' },
    rogue:     { strike: 'stealth', skills: { deceit: 2, persuasion: 1, stealth: 2 }, hp: 12, gear: { main: 'dagger', body: 'leather_armour' }, items: { healing_draught: 1, smokebomb: 1 }, branches: ['shadow', 'silvertongue', 'trickery'], colour: '#5a4a7a' },
    ranger:    { skills: { survival: 3, arms: 1, stealth: 1 }, hp: 13, gear: { main: 'bow', body: 'leather_armour' }, items: { healing_draught: 1 }, branches: ['archery', 'beastbond', 'wayfinding'], colour: '#4f6b3a' },
    alchemist: { strike: 'craft', skills: { craft: 3, lore: 1, arcana: 1 }, hp: 15, gear: { main: 'dagger', body: 'leather_armour' }, items: { healing_draught: 2, firepot: 1 }, branches: ['brewing', 'bombs', 'transmutation'], colour: '#a0702a' }
  },

  // Each path has four steps, and at each step you choose ONE of two skills; the other closes for good (or until
  // you choose again under Saltmere Abbey). Step 4 is the mastery, and a hero has only one (see canLearn).
  branches: {
    blade: [['keen_edge', 'steady_hand'], ['cleave', 'riposte'], ['whirlwind', 'relentless'], ['perfect_strike', 'duelist']],
    shield: [['bulwark', 'brace'], ['shield_slam', 'unbroken'], ['stand_firm', 'shield_wall'], ['last_stand', 'living_fortress']],
    warlord: [['battle_cry', 'rally'], ['hold_the_line', 'war_drums'], ['respected', 'crew_strike'], ['iron_reputation', 'battle_plan']],
    flame: [['firebolt', 'kindle'], ['smoulder', 'inner_fire'], ['firestorm', 'fuel_the_fire'], ['phoenix_heart', 'wildfire']],
    frost: [['frostbind', 'ice_ward'], ['chill', 'rime_shell'], ['shatter', 'deep_cold'], ['winters_grasp', 'heart_of_ice']],
    runelore: [['rune_sight', 'ward_rune'], ['warding_glyph', 'rune_of_luck'], ['sparkrune', 'runic_focus'], ['runesmith', 'foresight']],
    shadow: [['shadowstep', 'backstab'], ['deep_cut', 'vanish'], ['twin_blades', 'evasion'], ['assassins_mark', 'unseen']],
    silvertongue: [['silver_tongue', 'warm_smile'], ['haggler', 'distract'], ['contacts', 'turncoat'], ['masterful_lie', 'grand_scheme']],
    trickery: [['smoke_and_mirrors', 'lucky_coin'], ['marked_cards', 'fence'], ['loaded_dice', 'sleight_of_hand'], ['trade_empire', 'golden_handshake']],
    archery: [['aimed_shot', 'quick_draw'], ['split_arrow', 'pinning_shot'], ['volley', 'hunters_mark'], ['heartseeker', 'arrow_storm']],
    beastbond: [['animal_companion', 'calm_the_wild'], ['savage_bite', 'guardian'], ['pack_leader', 'feral_instinct'], ['spirit_of_the_wild', 'alpha']],
    wayfinding: [['pathfinder', 'forager'], ['weatherwise', 'ambush'], ['secret_roads', 'hardened'], ['master_guide', 'snow_ghost']],
    brewing: [['brew_healing', 'quick_sip'], ['potent_brews', 'elixir_of_fate'], ['refreshing', 'antivenom'], ['panacea', 'second_wind']],
    bombs: [['firepot_toss', 'smoke_craft'], ['splash', 'short_fuse'], ['frost_flask', 'shrapnel'], ['grand_detonation', 'chain_reaction']],
    transmutation: [['assay', 'acid_edge'], ['refine', 'iron_salve'], ['silver_from_lead', 'catalyst'], ['philosophers_spark', 'spark_core']]
  },

  // fx: immune [conditions you can never get], cures [conditions removed when learned]
  // fx: skill (+n), out (+n on tests outside fights), maxhp, deck {remove: [cards] | add: [cards] | swap: [from, to, how many]},
  // action (combat), key (story flag), passive {...} (read in the engine), recipe and gift (once, when learned), tree (+points)
  // type is what the skill tree shows: card = Fate Deck, action = Attack, passive or stat = Body, key = Story.
  perks: {
    // Fighter
    keen_edge: { type: 'action', fx: { passive: { weaponDmg: 1 } } },
    steady_hand: { type: 'card', fx: { deck: { remove: ['-1', '-1'] }, passive: { homeCraft: 1 } } },
    cleave: { type: 'card', fx: { deck: { swap: ['0', 'c_cleave', 2] } } },
    riposte: { type: 'action', fx: { passive: { riposte: 2 } } },
    whirlwind: { type: 'action', fx: { action: 'whirlwind' } },
    relentless: { type: 'action', fx: { passive: { killRage: 2 } } },
    perfect_strike: { type: 'card', fx: { passive: { perfectStrike: true } } },
    duelist: { type: 'action', fx: { passive: { duelist: 2 } } },
    bulwark: { type: 'passive', fx: { maxhp: 5 } },
    brace: { type: 'action', fx: { action: 'brace' } },
    shield_slam: { type: 'card', fx: { deck: { swap: ['0', 'c_slam', 2] } } },
    unbroken: { type: 'card', fx: { deck: { remove: ['-2', '-2'] } } },
    stand_firm: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    shield_wall: { type: 'action', fx: { passive: { shieldWall: true } } },
    last_stand: { type: 'action', fx: { passive: { lastStand: true } } },
    living_fortress: { type: 'passive', fx: { passive: { lowReduce: 2 } } },
    battle_cry: { type: 'passive', fx: { skill: { intimidation: 1 } } },
    rally: { type: 'action', fx: { action: 'rally' } },
    hold_the_line: { type: 'key', fx: { key: 'hold_the_line', out: { persuasion: 1, intimidation: 1 } } },
    war_drums: { type: 'card', fx: { deck: { swap: ['0', 'c_drums', 2] } } },
    respected: { type: 'key', fx: { passive: { cheapCrew: 0.2 } } },
    crew_strike: { type: 'action', fx: { action: 'crew_strike' } },
    iron_reputation: { type: 'key', fx: { key: 'iron_reputation', out: { intimidation: 2 } } },
    battle_plan: { type: 'action', fx: { passive: { actFirst: true, firstRoundDmg: 2 } } },
    // Mage
    firebolt: { type: 'action', fx: { action: 'firebolt' } },
    kindle: { type: 'card', fx: { deck: { add: ['+1', '+1'] } } },
    smoulder: { type: 'card', fx: { deck: { swap: ['0', 'c_smoulder', 2] } } },
    inner_fire: { type: 'passive', fx: { maxhp: 4 } },
    firestorm: { type: 'action', fx: { action: 'firestorm' } },
    fuel_the_fire: { type: 'action', fx: { passive: { fuelFire: 2 } } },
    phoenix_heart: { type: 'passive', fx: { passive: { healOnKill: 3 } } },
    wildfire: { type: 'card', fx: { passive: { wildfire: true } } },
    frostbind: { type: 'action', fx: { action: 'frostbind' } },
    ice_ward: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    chill: { type: 'card', fx: { deck: { swap: ['0', 'c_chill', 2] } } },
    rime_shell: { type: 'passive', fx: { passive: { rimeShell: 1 } } },
    shatter: { type: 'action', fx: { action: 'shatter' } },
    deep_cold: { type: 'action', fx: { passive: { deepCold: 2 } } },
    winters_grasp: { type: 'action', fx: { action: 'winters_grasp' } },
    heart_of_ice: { type: 'passive', fx: { passive: { silenceReduce: 2 } } },
    rune_sight: { type: 'key', fx: { skill: { lore: 1 }, key: 'rune_sight', passive: { homeCraft: 1 } } },
    ward_rune: { type: 'passive', fx: { passive: { ward: true } } },
    warding_glyph: { type: 'key', fx: { passive: { roadSafe: 0.2 } } },
    rune_of_luck: { type: 'card', fx: { deck: { swap: ['-1', '0', 2] } } },
    sparkrune: { type: 'key', fx: { key: 'sparkrune', passive: { spellSilence: 2 } } },
    runic_focus: { type: 'passive', fx: { skill: { arcana: 1 } } },
    runesmith: { type: 'key', fx: { key: 'runesmith', passive: { spellDmg: 1 } } },
    foresight: { type: 'card', fx: { passive: { foresight: true } } },
    // Rogue
    shadowstep: { type: 'passive', fx: { skill: { stealth: 1 }, passive: { fleeAuto: true } } },
    backstab: { type: 'action', fx: { action: 'backstab' } },
    deep_cut: { type: 'card', fx: { deck: { swap: ['0', 'c_cut', 2] } } },
    vanish: { type: 'key', fx: { key: 'vanish', out: { stealth: 1 } } },
    twin_blades: { type: 'action', fx: { passive: { twinBlades: 2 } } },
    evasion: { type: 'passive', fx: { passive: { evasion: 1 } } },
    assassins_mark: { type: 'action', fx: { action: 'assassins_mark' } },
    unseen: { type: 'action', fx: { passive: { unseen: true } } },
    silver_tongue: { type: 'passive', fx: { skill: { deceit: 1 } } },
    warm_smile: { type: 'passive', fx: { skill: { persuasion: 1 } } },
    haggler: { type: 'key', fx: { passive: { haggle: 0.15 } } },
    distract: { type: 'action', fx: { action: 'distract' } },
    contacts: { type: 'key', fx: { passive: { contacts: true } } },
    turncoat: { type: 'action', fx: { action: 'turncoat' } },
    masterful_lie: { type: 'key', fx: { passive: { masterLie: true } } },
    grand_scheme: { type: 'key', fx: { passive: { noRival: true } } },
    smoke_and_mirrors: { type: 'action', fx: { action: 'smoke_and_mirrors' } },
    lucky_coin: { type: 'card', fx: { passive: { chapterBless: true } } },
    marked_cards: { type: 'card', fx: { passive: { markedCards: 2 } } },
    fence: { type: 'key', fx: { passive: { fence: 0.1, homeCraft: 1 } } },
    loaded_dice: { type: 'card', fx: { deck: { swap: ['miss', '0', 1] } } },
    sleight_of_hand: { type: 'card', fx: { passive: { swapCard: true } } },
    trade_empire: { type: 'key', fx: { passive: { tradeSell: 0.1, cartRoom: 1 } } },
    golden_handshake: { type: 'action', fx: { action: 'golden_handshake' } },
    // Ranger
    aimed_shot: { type: 'action', fx: { action: 'aimed_shot' } },
    quick_draw: { type: 'card', fx: { deck: { remove: ['-1', '-1'] } } },
    split_arrow: { type: 'card', fx: { deck: { swap: ['0', 'c_split', 2] } } },
    pinning_shot: { type: 'action', fx: { action: 'pinning_shot' } },
    volley: { type: 'action', fx: { action: 'volley' } },
    hunters_mark: { type: 'action', fx: { passive: { mark: 1 } } },
    heartseeker: { type: 'action', fx: { action: 'heartseeker' } },
    arrow_storm: { type: 'card', fx: { passive: { arrowStorm: true } } },
    animal_companion: { type: 'action', fx: { passive: { companion: 2 } } },
    calm_the_wild: { type: 'key', fx: { key: 'calm_the_wild', passive: { calmBeasts: true } } },
    savage_bite: { type: 'card', fx: { deck: { swap: ['0', 'c_bite', 2] } } },
    guardian: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    pack_leader: { type: 'action', fx: { passive: { companion: 2 } } },
    feral_instinct: { type: 'passive', fx: { skill: { survival: 1 }, passive: { quick: 2 } } },
    spirit_of_the_wild: { type: 'key', fx: { key: 'spirit_of_the_wild', out: { survival: 2 } } },
    alpha: { type: 'action', fx: { passive: { alpha: 3 } } },
    pathfinder: { type: 'key', fx: { passive: { fastRoad: 1 } } },
    forager: { type: 'key', fx: { passive: { forage: 1, homeCraft: 1 } } },
    weatherwise: { type: 'key', fx: { passive: { nightRoad: true } } },
    ambush: { type: 'action', fx: { passive: { firstRoundDmg: 2 } } },
    secret_roads: { type: 'key', fx: { passive: { safeRoad: 1 } } },
    hardened: { type: 'passive', fx: { maxhp: 4 } },
    master_guide: { type: 'key', fx: { passive: { roadSafe: 0.4 } } },
    snow_ghost: { type: 'action', fx: { passive: { snowGhost: true } } },
    // Alchemist
    brew_healing: { type: 'key', fx: { passive: { brewMore: 1 } } },
    quick_sip: { type: 'action', fx: { passive: { quickSip: true } } },
    potent_brews: { type: 'passive', fx: { passive: { potentBrews: true } } },
    elixir_of_fate: { type: 'card', fx: { passive: { chapterBless: true } } },
    refreshing: { type: 'card', fx: { deck: { swap: ['0', 'c_refresh', 2] } } },
    antivenom: { type: 'passive', fx: { immune: ['poisoned'], passive: { frostHalf: true } } },
    panacea: { type: 'key', fx: { passive: { panacea: true } } },
    second_wind: { type: 'action', fx: { passive: { secondWind: true } } },
    firepot_toss: { type: 'action', fx: { action: 'firepot_toss' } },
    smoke_craft: { type: 'key', fx: { recipe: 'smokebomb', gift: { smokebomb: 2 } } },
    splash: { type: 'card', fx: { deck: { swap: ['0', 'c_splash', 2] } } },
    short_fuse: { type: 'action', fx: { passive: { shortFuse: 2 } } },
    frost_flask: { type: 'action', fx: { action: 'frost_flask' } },
    shrapnel: { type: 'action', fx: { passive: { shrapnel: 2 } } },
    grand_detonation: { type: 'action', fx: { action: 'grand_detonation' } },
    chain_reaction: { type: 'card', fx: { passive: { chainReaction: true } } },
    assay: { type: 'key', fx: { skill: { lore: 1 }, key: 'assay' } },
    acid_edge: { type: 'action', fx: { passive: { vialDmg: 1 } } },
    refine: { type: 'key', fx: { passive: { refine: 1 } } },
    iron_salve: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    silver_from_lead: { type: 'key', fx: { passive: { matSale: 0.5 } } },
    catalyst: { type: 'passive', fx: { skill: { craft: 1 } } },
    philosophers_spark: { type: 'key', fx: { passive: { vialSilence: 3 } } },
    spark_core: { type: 'card', fx: { passive: { sparkCore: true } } },
    // Racial
    adaptable: { type: 'stat', fx: { tree: 2 } },      // it costs a point itself, so one more than any other folk
    stubborn: { type: 'passive', fx: { passive: { stubborn: true } } },
    common_tongue: { type: 'key', fx: { key: 'common_tongue', out: { persuasion: 1 } } },
    frostblood: { type: 'passive', fx: { immune: ['frostbitten'] } },
    iceglass_eyes: { type: 'key', fx: { key: 'iceglass_eyes', passive: { silenceReduce: 1 } } },
    song_of_clans: { type: 'key', fx: { key: 'song_of_clans', rep: { rimeborn: 2 } } },
    long_leap: { type: 'passive', fx: { passive: { fleeAuto: true, leapClear: true } } },
    bog_remedy: { type: 'key', fx: { key: 'bog_remedy', passive: { cheapDrinks: 0.25, drinkMore: 2 } } },
    deep_croak: { type: 'stat', fx: { skill: { intimidation: 1 } } },
    nine_lives: { type: 'passive', fx: { passive: { lastStand: true } } },
    cats_grace: { type: 'card', fx: { deck: { add: ['+1'] } } },
    velvet_purse: { type: 'key', fx: { key: 'velvet_purse', passive: { houseHaggle: 0.1 } } },
    ember_breath: { type: 'action', fx: { action: 'ember_breath', cures: ['frostbitten'] } },
    scaled_hide: { type: 'passive', fx: { passive: { dmgReduce: 1 } } },
    clan_oath: { type: 'key', fx: { key: 'clan_oath' } },
    // Background (free)
    sea_legs: { type: 'key', fx: { key: 'sea_legs', passive: { coastRoad: 1 } } },
    ledger_mind: { type: 'key', fx: { key: 'ledger_mind', passive: { tradeSell: 0.05 } } },
    tracker: { type: 'key', fx: { key: 'tracker', passive: { forage: 1 } } },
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
    attack_alchemist: { skill: 'craft', dmg: 4, aoe: false },       // a stinging vial
    whirlwind: { skill: 'arms', dmg: 3, aoe: true, weapon: true, uses: 1 },
    brace: { skill: 'arms', guard: true, dc: -1 },
    rally: { skill: 'intimidation', inspire: true, dc: -1 },
    firebolt: { skill: 'arcana', dmg: 4, fire: true },
    firestorm: { skill: 'arcana', dmg: 3, aoe: true, fire: true, hpCost: 2 },
    frostbind: { skill: 'arcana', dmg: 1, stun: true },
    shatter: { skill: 'arcana', dmg: 6, hpCost: 2 },
    winters_grasp: { skill: 'arcana', dmg: 1, stun: true, aoe: true, hpCost: 2 },
    backstab: { skill: 'stealth', dmg: 9, weapon: true, safe: true, firstRound: true },   // about twice a plain cut, whatever your knife
    assassins_mark: { skill: 'stealth', execute: 5 },
    smoke_and_mirrors: { auto: true, escape: true, uses: 1 },
    aimed_shot: { skill: 'arms', dmg: 3, weapon: true, safe: true, needs: 'bow' },   // the damage of your bow counts, as it does for a plain shot
    volley: { skill: 'arms', dmg: 1, weapon: true, aoe: true, safe: true, needs: 'bow' },   // 2 with the bow you start with
    heartseeker: { auto: true, skill: 'arms', dmg: 6, weapon: true, uses: 1, needs: 'bow' },   // 7 with the bow you start with
    firepot_toss: { skill: 'craft', dmg: 3, aoe: true, fire: true, uses: 1 },
    frost_flask: { skill: 'craft', dmg: 1, stun: true, aoe: true, uses: 1 },
    grand_detonation: { skill: 'craft', dmg: 6, aoe: true, fire: true, uses: 1 },
    ember_breath: { skill: 'arms', dmg: 3, fire: true, uses: 2, cures: ['frostbitten'] },
    minor_mending: { skill: 'arcana', heal: 4, dc: 2, uses: 2 },
    // leaves: the enemy walks away (one ordinary human). crew: needs crew along. pay: costs crowns.
    crew_strike: { auto: true, dmg: 4, uses: 1, crew: true },
    distract: { skill: 'deceit', stun: true, uses: 1 },
    turncoat: { skill: 'persuasion', leaves: true, uses: 1 },
    golden_handshake: { auto: true, leaves: true, uses: 1, pay: 10 },
    pinning_shot: { skill: 'arms', dmg: 1, stun: true, needs: 'bow' },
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
    good_wine: { kind: 'use', food: true, heal: 1, cond: 'inspired' },   // from Jorik's bag: drink it, or sell it
    frost_salve: { kind: 'use', heal: 3, cures: 'frostbitten', cond: 'warm', days: 4 },
    // chapter 3: recipes of the coast
    resin_bandage: { kind: 'use', heal: 2, cures: 'wounded', price: 6 },
    // Gear. slot: where it goes (head, body, main, hands, neck, trinket, off, feet). weaponDmg: on weapon attacks.
    // armour: off every blow, never more than half of it (combat.armourCap). skillDmg: on attacks with that skill.
    // skills: on tests. twoHanded: no shield with it. price: in the shops (data/shops.js).
    // Starting gear that no shop sells has a price here, so you can sell it once you buy better (sword, dagger and
    // leather armour take theirs from the shops).
    sword: { kind: 'gear', slot: 'main', weaponDmg: 1 },
    axe: { kind: 'gear', slot: 'main', weaponDmg: 2, price: 18 },
    spear: { kind: 'gear', slot: 'main', weaponDmg: 1, price: 12 },
    dagger: { kind: 'gear', slot: 'main', weaponDmg: 0 },
    bow: { kind: 'gear', slot: 'main', weaponDmg: 1, bow: true, twoHanded: true, price: 15 },
    staff: { kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 1, twoHanded: true, price: 12 },
    // Bought gear (data/shops.js), a step up from what you start with.
    steel_sword: { kind: 'gear', slot: 'main', weaponDmg: 2 },
    war_axe: { kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, stealth: -1 },
    stiletto: { kind: 'gear', slot: 'main', weaponDmg: 1, skills: { stealth: 1 } },
    longbow: { kind: 'gear', slot: 'main', weaponDmg: 2, bow: true, twoHanded: true, skills: { arms: 1 } },
    runed_staff: { kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 1, skillDmg: { arcana: 1 }, twoHanded: true },
    studded_leather: { kind: 'gear', slot: 'body', armour: 1 },
    scale_mail: { kind: 'gear', slot: 'body', armour: 2, stealth: -1, skills: { arcana: -1 } },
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
    wool_robes: { kind: 'gear', slot: 'body', armour: 0, price: 8 },
    leather_armour: { kind: 'gear', slot: 'body', armour: 0 },
    chain_mail: { kind: 'gear', slot: 'body', armour: 1, stealth: -1, skills: { arcana: -1 }, price: 20 },
    // Anyone can wear anything; heavy metal costs a little Stealth and Arcana.
    ash_wand: { kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 1 },                     // one hand free for a shield
    rune_band: { kind: 'gear', slot: 'hands', skillDmg: { arcana: 1 } },
    brass_goggles: { kind: 'gear', slot: 'head', skills: { craft: 1 } },
    pestle_mace: { kind: 'gear', slot: 'main', weaponDmg: 1, skillDmg: { craft: 1 } },
    // Class work: two pieces a class, made by that class only (data/crafting.js: recipes with cls). Anyone can wear them.
    signet_ring: { kind: 'key' },
    black_shell: { kind: 'key' },
    ice_feather: { kind: 'key' },
    sparkstone: { kind: 'key', keep: true },
    spark_shard: { kind: 'key', keep: true },
    keepers_lantern: { kind: 'key', keep: true }, sealed_letter: { kind: 'key' }, keeper_reply: { kind: 'key' }, sea_chart: { kind: 'key' }, wreckers_ledger: { kind: 'key', keep: true }, blue_shard: { kind: 'key', keep: true },
    cloudberry_cask: { kind: 'key' },
    ship_ticket: { kind: 'key' },   // Jorik's passage to Saltmere: worth something to a buyer (crafting.js, sell.value)
    brass_compass: { kind: 'key' },
    watch_badge: { kind: 'key', keep: true }
  },

  // How strong enemies are (see threat() in the engine). A fight's level is the place's level or your own
  // level plus 1 for every 4 points your gear is better than your class's start (armour, and the weapon and
  // skill damage your class really fights with), whichever is higher; and every point of that gear gives enemies 3% more health (gearHp).
  // (2 January: it was 2 points, 6% and +1 damage every 2 levels. Simulated, that made you weaker with every level and every good sword.)
  // tough: an ordinary enemy from this level on hits harder at once, so that a fight stays tense when you start to buy gear.
  // Per level above 1: +hp%, and +1 damage / difficulty every few levels.
  // threatEdge: dens and camps on the map (data/threats.js) fight this many levels above the place, and a pack
  // there is not weakened as a crowd (combat.crowd).
  scale: { hp: 0.22, threatEdge: 1, gearEvery: 4, gearHp: 0.03, dmgEvery: 4, tough: { from: 4, dmg: 1 }, dcEvery: 3, allyCap: 0.4, chapter2: 4, chapter3: 6,
    places: { ysmund: 1, camp: 2, saltmere: 2, greyhold: 3, ruin: 3 } },

  // Turns. Initiative: a die of this size, minus your best skill of `you`, or minus `quick` for the kind of enemy.
  // The lowest number goes first (as in Gloomhaven), never below 1.
  // An enemy on its turn rolls the same die and hits when it rolls above your `defence` (5 on a die of 10 = half
  // the time); `safe` is added to it after a shot from a distance or a cut from the dark.
  combat: { die: 10, reach: 2, /* no test, in a fight or in the story, above your skill +2 */ hitReach: 1, /* and no attack on an ordinary enemy above your skill +1 */ fleeReach: 1, you: ['stealth', 'survival'], quick: { beast: 2, human: 1, silence: 0 }, bossQuick: 1, defence: 5, safe: 2, armourCap: 0.5, hardBlow: 2, /* an enemy that rolls the highest number of the die hits this many times as hard */
    crowd: { from: 3, dmg: -1, hp: 0.8 } },   // three or more ordinary enemies: each −1 damage and 80% health

  // Stories grow with you, in the open world and the chapters told there (2 January). At each of these levels a test in a
  // story gets 1 harder (storyDc), but never so that it comes closer to your ability than `under`: what you are good at goes
  // from a 90% chance to 80%, and what you are weak at never gets worse. A failed test that hurts costs 1 more health at each
  // of these levels. Not for work you can do again and again, nor for the games at an inn.
  storyGrow: { at: [4, 7, 10], under: 1 },

  packSize: 24,         // World Bible: a Pack holds 24
  maxBlessings: 3,      // a deck never holds more; a good night's sleep only gives one when you have none left

  // enemies, unique and variants: every enemy stands as one block in data/enemies.js.
  variantChance: 0.5,   // how often an ordinary enemy is a variant (young, scarred, veteran...)

  // Health lost on each new day with this condition: day 1, day 2, day 3, and from day 4 on.
  condTicks: { frostbitten: [1, 2, 4, 6], poisoned: [1, 2, 4, 6] },

  // good: helps you, so it shows in green where it begins (What changed).
  conditions: {
    wounded: { maxhp: -2, hurt: 1 },   // hurt: in a fight every blow on you does this much more
    frostbitten: { skills: { arms: -1, stealth: -1 } },
    poisoned: { tick: 1 },
    exhausted: { all: -1 },
    inspired: { next: 1, good: true },
    well_fed: { maxhp: 3, good: true },
    warm: { immune: ['frostbitten'], good: true },
    // Conditions, 1 January: blinded and marked. Enemies and stories give them; data below (foe) says what they do to an enemy.
    blinded: { skills: { arms: -1, survival: -1, stealth: -1 } },
    marked: { passive: { roadSafe: -0.2 }, lasting: true },   // the Silence finds you: more road events. A blessing or a ward takes it away.
    // From draughts, runes and dishes (craften v3). passive works like a talent's (js/engine.js: gearFx).
    stoneskin: { passive: { dmgReduce: 2 }, good: true },
    battle_fury: { skills: { arms: 2 }, good: true },
    fortune: { passive: { twoCards: true }, good: true },
    shadowed: { skills: { stealth: 2 }, passive: { snowGhost: true }, good: true },
    poison_ward: { immune: ['poisoned'], good: true },
    night_eyes: { passive: { nightRoad: true }, good: true },
    quiet_road: { passive: { roadSafe: 1 }, good: true },
    phoenix: { passive: { phoenix: true }, good: true },
    clear_mind: { skills: { lore: 1, arcana: 1 }, good: true },
    silver_tongue: { skills: { persuasion: 2, deceit: 1 }, good: true },
    hardy: { maxhp: 5, good: true },
    swift: { passive: { quick: 2, evasion: 1 }, good: true },
    warded: { passive: { ward: true }, immune: ['frostbitten', 'poisoned'], good: true },
    // After you fall: nothing cures it, not rest, not a remedy. It passes after `death.days` days.
    near_death: { maxhp: -4, all: -1, lasting: true },
    // Drink (data/tavern.js): tipsy after one game, drunk after two, a hangover if you slept it off. Only time helps.
    tipsy: { skills: { persuasion: 1, stealth: -1 }, lasting: true },
    drunk: { all: -1, lasting: true },
    hungover: { all: -1, lasting: true }
  },
  // When you fall (health 0): you wake up in an inn, patched up to full health and rid of what the fight did to
  // you, with a Brush with Death. It costs no money, but the people who patched you up think less of you: `rep`
  // with the faction of that place (rules: factionHome; the Watch in Ysmund).
  death: { days: 3, rep: -2, floor: -4, cures: ['wounded', 'poisoned', 'frostbitten', 'exhausted', 'blinded'] },
  // Conditions on an enemy (1 January), the same names as yours. An enemy keeps one until the fight ends, a boss only for
  // bossTurns of its own turns. once: gone after it did its work. The Silence has no blood to lose and no body to poison.
  //   hurt    every blow on it does this much more          tick    it loses this much at the start of each of its turns
  //   slow    it acts later (initiative)                      weak    its blows do this much less
  //   miss    it misses more often (added to your defence)   half    its next blow does half
  //   after, dmg  after this many of its turns it takes this blow   double  the next blow on it does double
  //   onGood  a good hit gives it only with this chance (not every time)
  foe: {
    wounded: { hurt: 1 }, poisoned: { tick: 1 }, frostbitten: { slow: 3, weak: 1 }, blinded: { miss: 3 },
    disarmed: { half: true, once: true, onGood: 0.35 }, marked: { after: 3, dmg: 5, once: true }, sundered: { double: true, once: true },
    immune: { silence: ['wounded', 'poisoned'] }, bossTurns: 2,
    // How likely an enemy's blow or your weapon gives it: causes: { wounded: 'sometimes' }. good: on a good hit, hit: on every hit.
    chance: { sometimes: 0.25, often: 0.5 }, good: 2
  },

  factions: ['watch', 'quay', 'rimeborn', 'guild', 'merchants'],
  // Reputation is hard won and easily lost (1 January). Mild on purpose: a friend costs work, an enemy is rare.
  //   slow      from this standing on, one point needs this many good turns (Friendly 2, Devoted 3)
  //   rivalEvery  every so many points you win with a faction, its rival (TRADE.rivals) trusts you one less, never below TRADE.rivalFloor
  //   betrayed  a loss while you are at least Friendly costs one more
  //   fade      a friend you do nothing for slips back: one point after so many days, never below 'to' (only in the Rimewild)
  //   crime     a theft that is noticed: the Watch and the faction of the town where it happened
  repRules: { slow: [[2, 2], [4, 3]], rivalEvery: 2, betrayed: { from: 2, extra: 1 }, fade: { from: 2, days: 12, to: 1 }, crime: { watch: -1, home: -1 } },
  // Where you meet a faction, if you have not dealt with it before (Reputation shows only factions you met).
  factionHome: { quay: 'ysmund', rimeborn: 'camp', guild: 'greyhold', merchants: 'saltmere' }
};

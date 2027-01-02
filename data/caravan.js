// The caravan (phase C1): carts and crew. See "Karren" and "Crew en levensmotto's" in the World Bible.
// Carts carry crates and crew. Crew have a role that helps you, a wage per travel day, a mood,
// and a life motto: a goal of their own. When it is fulfilled they leave as friends, with a lasting reward.
(function () {
  window.CARAVAN = {
    // A storeroom in a town (the storehouse): rented for `days` at a time, as many crates and stacks as you like.
    // Price per crate or stack per day; friends of the town's faction (Friendly or better) pay less. Unpaid when it ends:
    // locked until you pay a new contract and a fine. More room during a contract costs only the days that are left.
    store: { likes: 1, days: 50, crate: 0.12, stack: 0.06, friend: 0.2, fine: 10, max: { crates: 24, stacks: 30 } },

    carts: {
      // cap: crates of cargo. stacks: places for supplies, the loose materials (10 to a stack). tough: how much wear it takes.
      handcart: { cap: 6, stacks: 12, seats: 1, price: 0, tough: 30, img: 'cart_handcart' },
      mule_cart: { cap: 10, stacks: 18, seats: 2, price: 40, tough: 44, img: 'cart_mule' },
      covered_wagon: { cap: 14, stacks: 24, seats: 3, price: 120, tough: 60, img: 'cart_covered', covered: true, needs: 'wagon_ok' }  // weather cannot spoil the load; Hallvard builds it after his errand (chapter 2)
    },
    // A workshop on the back of your cart: you craft that craft wherever you are, also on the road. It takes crates of
    // room. From a mule cart on; one at a time. Bought from Hallvard the wainwright in Ysmund (his carts and workshops).
    fittings: {
      forge: { station: 'forge', price: 60, takes: 2, img: 'cart_forge' },
      alchemy: { station: 'alchemy', price: 60, takes: 2, img: 'cart_alchemist' },
      workbench: { station: 'workbench', price: 40, takes: 1, img: 'cart_workbench' }
    },
    fitFrom: ['mule_cart', 'covered_wagon'],
    fitNeeds: 'workshops_ok',   // Hallvard sells workshops after his errand in chapter 3
    crate: 10,   // a crate of a trade good that is also a loose material (trade.js: opens) holds this many
    // Repairs: at Hallvard's in Ysmund for crowns, or yourself (Craft test) with materials.
    repair: { self: { iron_ore: 1, pine_resin: 1 }, dc: 3 },
    // Wear (2 January: a third of what it was, it went far too fast): every journey costs the cart condition, `day` per day by the danger of the road (low, moderate, high), `night` more
    // when you set off in the dark, times `heavy` when it is loaded for `heavyFrom` of its room or more. The map warns first, without numbers.
    // Under `risk` of its toughness it may break down on the road: the emptier, the more likely, and at 0 for certain.
    // grease: a little work with a little fat, no test. A damaged cart that you drag along anyway loses something now and then.
    wear: { day: [1 / 3, 2 / 3, 1], night: 1, heavy: 1.25, heavyFrom: 0.66, risk: 0.4, most: 0.8, worn: 0.75, patched: 0.5, grease: { needs: { whale_fat: 1 }, gives: 4 }, drag: { chance: 0.35, supplies: 4 }, crash: { crates: 1, supplies: 5 } },

    // What each role does. skill: what they use in a test they do for you.
    roles: {
      guard: { skill: 'arms', icon: 'shield' },        // fewer road events; strikes first in a fight
      trader: { skill: 'persuasion', icon: 'coin' },   // better prices
      scout: { skill: 'survival', icon: 'compass' },   // fewer road events, the night is no worse
      gatherer: { skill: 'survival', icon: 'leaf' },   // one more find on the road and when you gather
      cook: { skill: 'survival', icon: 'flame' }       // the crew eat well on the road (rations.cookCheer); cooks for you with their skill
    },
    eventLess: { guard: 0.15, scout: 0.1 },
    traderBonus: 0.1,

    // Mood runs from 0 to 10. Below `leaves` they walk away when you next arrive somewhere.
    // Mood: paying wages keeps the crew with you, but it is food that keeps them happy (see rations).
    // One journey, however bad, costs at most `worstJourney`: no wages and no food together are two bad journeys to leave.
    mood: { start: 7, paid: 0, unpaid: -2, meal: 1, lostFight: -1, leaves: 2, max: 10, worstJourney: -2 },
    // On the road the crew eat from your stores: one raw food a day for the whole crew, in this order.
    // A hungry day costs every crew member mood, but never more than `hungryMost` in one journey (2 January: one bad
    // journey no longer empties your cart of people). A journey with food every day cheers them (`fed`), a cook even more.
    rations: { food: ['wayfarer_ration', 'trail_bread', 'smoked_cod', 'pemmican', 'ship_biscuit', 'spiced_sausage', 'ice_cellar_fish', 'cod', 'kelp', 'snowberries', 'whale_fat'],   // cooked road food first (craften v3)
      hungry: -1, hungryMost: -2, fed: 1, cookCheer: 1 },
    // Nobody says goodbye before they have been with you this many days, even when their goal is reached.
    minDays: 20,

    // People you meet in the story. Each has a goal (motto) and a reward when they leave.
    named: {
      rurik: { name: 'Rurik', role: 'guard', lv: 3, wage: 2, skills: { arms: 4, intimidation: 3 },
        motto: '"The sea took my brother. I want to know why."', goal: { type: 'site', site: 'skerry_point' },
        goalTxt: 'Search Skerry Point with Rurik in the party', home: 'w_ys_harbour' },
      lies: { name: 'Lies', role: 'trader', lv: 2, wage: 3, skills: { persuasion: 4, deceit: 3 },
        motto: '"One day I\'ll have a ship of my own."', goal: { type: 'profit', n: 300 },
        goalTxt: 'Make 300 crowns trading profit with Lies along', home: 'w_sm_tavern' },
      aslak: { name: 'Aslak', role: 'scout', lv: 2, wage: 2, skills: { survival: 4, stealth: 3 },
        motto: '"I must find my mother\'s clan."', goal: { type: 'rep', faction: 'rimeborn', n: 2, place: 'camp' },
        goalTxt: 'Become a friend of the Rimeborn Clans and bring Aslak to Hvitmark', home: 'w_camp_fire' }
    },

    // People for hire at inns. A new pair turns up every few days.
    hire: {
      places: { ysmund: 'w_ys_kettle', greyhold: 'w_gh_inn', saltmere: 'w_sm_tavern', camp: 'w_camp_fire' },
      refresh: 3,
      // Who you meet where: folk and how often (a weight), per town.
      folks: {
        ysmund: { human: 3, rimeborn: 1, felari: 1, frogfolk: 1 }, greyhold: { drakkin: 3, human: 2, felari: 1 },
        saltmere: { frogfolk: 2, felari: 2, human: 1, drakkin: 1 }, camp: { rimeborn: 4, human: 1 }
      },
      // Names per folk, men (m) and women (f). Every name has its own face: portrait_hire_<name>.
      names: {
        human: { m: ['Bjarni', 'Odd', 'Halvar', 'Torstein'], f: ['Halla', 'Sigrun', 'Tova', 'Ragna'] },
        rimeborn: { m: ['Toke', 'Ingvi', 'Eiri', 'Solvar'], f: ['Ulla', 'Kaari', 'Sefa', 'Isvi'] },
        frogfolk: { m: ['Burrok', 'Fen', 'Quill', 'Mudd'], f: ['Tamsin', 'Lilka', 'Reeda', 'Cressa'] },
        felari: { m: ['Oriel', 'Sarrin', 'Tavish', 'Kesh'], f: ['Mirelle', 'Ashka', 'Vessa', 'Sulai'] },
        drakkin: { m: ['Brakk', 'Dunmar', 'Torgar', 'Vhorn'], f: ['Korra', 'Rhazka', 'Drava', 'Skeld'] }
      },
      roles: { ysmund: ['guard', 'trader', 'cook'], greyhold: ['guard', 'gatherer', 'scout'], saltmere: ['trader', 'cook', 'gatherer'], camp: ['scout', 'gatherer', 'guard'] },
      mottos: [
        // Goals count only from the day they join you, so what you did before does not count.
        { motto: '"I will taste every dish on this coast."', goal: { type: 'recipes', n: 5 }, goalTxt: 'Learn 5 new recipes while they travel with you', reward: 'recipe' },
        { motto: '"Never back down."', goal: { type: 'roadFights', n: 10 }, goalTxt: 'Win 10 fights on the road with them along', reward: 'gold' },
        { motto: '"I want to see the whole coast before I settle."', goal: { type: 'places', n: 5 }, goalTxt: 'Arrive at all 5 places of the coast together, the Drowned Spire too', reward: 'gold' },
        { motto: '"I\'ll earn enough to buy my mother a house."', goal: { type: 'earned', n: 150 }, goalTxt: 'Pay them 150 crowns in wages', reward: 'gold' },
        { motto: '"Somewhere out there is something nobody has seen."', goal: { type: 'searches', n: 6 }, goalTxt: 'Send them on 6 good search parties', reward: 'gold' },
        { motto: '"The road owes me a fortune."', goal: { type: 'profit', n: 150 }, goalTxt: 'Make 150 crowns trading profit while they travel with you', reward: 'gold' },
        { motto: '"I have never lost a fight I finished."', goal: { type: 'fights', n: 8 }, goalTxt: 'Win 8 fights with them along', reward: 'gold' },
        { motto: '"Just get me through the winter."', goal: { type: 'days', n: 20 }, goalTxt: 'Travel 20 days together', reward: 'gold' },
        { motto: '"My grandmother\'s recipes were lost. I will find new ones."', goal: { type: 'recipes', n: 3 }, goalTxt: 'Learn 3 new recipes while they travel with you', reward: 'recipe' },
        { motto: '"I want to sleep under every roof on this coast."', goal: { type: 'places', n: 4 }, goalTxt: 'Arrive at 4 places of the coast together', reward: 'gold' },
        { motto: '"I lost something out there. I will know it when I see it."', goal: { type: 'searches', n: 4 }, goalTxt: 'Send them on 4 good search parties', reward: 'gold' },
        { motto: '"Pay me fair and I will follow you anywhere."', goal: { type: 'earned', n: 100 }, goalTxt: 'Pay them 100 crowns in wages', reward: 'gold' }
      ]
    }
  };
})();

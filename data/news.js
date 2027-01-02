// What's new: shown once after an update, to players who already have a journal, before the title screen.
// Newest first. Give every release a new v; players see the entries since the last one they saw.
// version: the version of the game that brought it (data/version.js). It stands above the entry; entries from before 0.1.0 have none.
window.NEWS = [
  { v: 'story-unlocks', version: '0.1.5', date: '2027-01-02', title: 'Earned along the way',
    items: [
      'Storehouses open with the story: Brenna in Greyhold has trouble in her storehouse, and the Salt Vaults in Saltmere want your name in their ledger. Other towns follow once they like you. A town that turns against you shuts its storehouse too.',
      'Hallvard builds a covered wagon once you bring him Guild iron, and later workshops for your cart, if you can find the drawings.',
      'The deep search opens after The Hollow Below.',
      'What you already own stays yours.',
      'How to play only gives a hint of what is still to come, until it is yours.'
    ] },
  { v: 'search-parties-v2', version: '0.1.5', date: '2027-01-02', title: 'Search parties, planned with care',
    items: [
      'Plan a search on one page: short, long or deep, who goes, and a party ledger with what they bring, the odds and what they might find.',
      'You pay a wage purse for the search and the days they wait for you. What is left comes back when you meet them.',
      'Late? A letter comes. Unpaid, they sell their finds, grow sullen, and at last walk out. Send wages by courier from Caravan → Crew.',
      'While they are out, a card in Caravan → Crew shows how far along they are. What does not fit on your cart stays behind.'
    ] },
  { v: 'storehouse', version: '0.1.5', date: '2027-01-02', title: 'A storehouse in every market town',
    items: [
      'Rent a room in a storehouse for fifty days and choose how many crates and stacks it holds. Tap to move things between your cart and the storehouse.',
      'At the market of that town you can sell straight from your storehouse, the same way as from your cart.',
      'Friends of the town pay less. If the rent runs out, the door stays locked until you pay, with a fine. Food does not spoil there.',
      'Caravan → Storehouse shows what you keep in each town.'
    ] },
  { v: 'caravan-tab', version: '0.1.5', date: '2027-01-02', title: 'Your caravan has a tab of its own',
    items: [
      'In the open world, Caravan sits in the bar at the bottom, with two tabs: Cart for your cart, cargo and supplies, and Crew for the people who travel with you.',
      'Skills moved under Hero, next to Gear and Pack. Points to spend show on Hero.'
    ] },
  { v: 'fair-fights', version: '0.1.5', date: '2027-01-02', title: 'Every fight is a real fight',
    items: [
      'Growing stronger and wearing better gear now truly helps you, and a fight stays exciting at every level.',
      'Your Fate Deck is wilder: two Misses, and more +2 and −2 cards. That counts for every test, also in stories and at the stove.',
      'Now and then an enemy lands a hard blow, for double damage. Keep an eye on your health.',
      'Intimidate now scares off one enemy at a time, the weakest, and Spark Core no longer helps with it.',
      'A Mage and an Alchemist have a little more health, and an Alchemist throws harder. Aimed Shot is a little weaker. Heroes you already have get the extra health too.',
      'A trader or a gatherer who is away on a search party no longer helps you, and a hunt changes your reputation by the same rules as everything else.'
    ] },
  { v: 'reputation-sheet', version: '0.1.5', date: '2027-01-02', title: 'Know where you stand',
    items: [
      'Under Reputation you now see why a faction likes you more or less, and where you stood a few days ago.',
      'Tap a faction to see what they give you, what wins them and what costs you.',
      'The Ysmund Watch has work again: stand a night watch on the walls, or bring Hedda the scarves of the road reavers you beat.'
    ] },
  { v: 'cart-crew', version: '0.1.5', date: '2027-01-02', title: 'A sturdier cart, a patient crew',
    items: [
      'Your cart wears out much more slowly on the road, a handcart included.',
      'Your crew are more patient: one bad journey, without wages or food, costs them only a little, and a journey where they eat every day cheers them up.'
    ] },
  { v: 'crew-look', version: '0.1.5', date: '2027-01-01', title: 'Know who you travel with',
    items: [
      'Ask Rurik, Lies, Aslak or someone at an inn to come along, and you first see what they do for you, what they cost and what they want. Then you decide.',
      'Hero, Caravan shows your crew with their mood, their wage and how far their goal is. Tap someone to see what changes their mood and how long you have travelled together.',
      'You also see for how many days you have wages and food.'
    ] },
  { v: 'hirelings', version: '0.1.5', date: '2027-01-01', title: 'New faces at the inns',
    items: [
      'People for hire now come from all the folk of the coast, each with a name of their own people, and you meet different folk in different towns.',
      'There are more of them, with more reasons to travel with you, and soon every one will have a face of their own.'
    ] },
  { v: 'lantern-night', version: '0.1.5', date: '2027-01-01', title: 'Lantern Night will not wait for ever',
    items: [
      'In the first chapter Ysmund still waits for you from day 3, but people get restless, and after two weeks Lantern Night begins with you or without you.'
    ] },
  { v: 'pickpocket', version: '0.1.5', date: '2027-01-01', title: 'Light fingers',
    items: [
      'A Thief, or anyone with Light Fingers, can now pick a pocket in every town, a couple of times a week.',
      'Get caught, and the Watch and the people of that town think less of you.'
    ] },
  { v: 'factions', version: '0.1.5', date: '2027-01-01', title: 'Friends are hard won',
    items: [
      'The better a faction already thinks of you, the more it takes to rise further. Sometimes a good turn only makes them think a little better of you.',
      'Winning one faction over makes its rival a little colder. Friends you do nothing for slowly forget you, and letting a friend down costs more than it would with a stranger.',
      'Stories no longer say how much your standing changed: the notes under the story show who thinks better or worse of you.'
    ] },
  { v: 'hero-creation', version: '0.1.5', date: '2027-01-01', title: 'Watch your hero take shape',
    items: [
      'Making a hero looks new. The folks stand in a row and the one you pick steps forward, with everything about your choice right below.',
      'Your hero stays on the screen while you choose an origin and a class. The colour of each point shows where it comes from: gold for your folk, purple for your origin, green for your class.',
      'At the end you can read the full backstory of your hero.',
      'Two new names: Human is now Northfolk, and the Hunter origin is now Trapper, who starts with a snare in place of a bow. Heroes you already have keep everything they had.'
    ] },
  { v: 'masters', version: '0.1.5', date: '2027-01-01', title: 'Masters who teach',
    items: [
      'Five masters now teach their craft: the smith in Greyhold, Greta in her kitchen at the Frozen Kettle, Old Hakon the bowyer in Hvitmark, and Sister Maren and Brother Tomas at Saltmere Abbey.',
      'They teach ordinary recipes for crowns, once your craft is good enough. Their finest recipe they only share for a favour: bring them something you made or gathered yourself.',
      'Your Recipe Book tells you which master teaches what.',
      'Recipes are harder to come by. A day of work on the quay, at the fur dealer or at the Guild anvil teaches you only after a few shifts, and recipes are no longer sold loose in the market: the masters teach them, and the bar of an inn sometimes has a blueprint for sale.'
    ] },
  { v: 'item-choices', version: '0.1.5', date: '2027-01-01', title: 'What you carry opens doors',
    items: [
      'Some things you make now open a way in a story. The choice is only there when you carry it, and says "With your …".',
      'What is in your supplies counts too: throw wolves the meat you carry instead of paying for food, bind a cracked axle with an iron bar, give a stranded merchant your rivets, cover your crates with an oilskin, walk through a whiteout on snowshoes. The choice says what it uses.',
      'Show rovers the Watch Seal, speak to the Hollowed with a spirit rune, read an old forge with a reading rune, set the Gate Key against a milestone, look through a seeing stone in the bog, let a tide charm lead you on the beach, or show the assayer in Greyhold a chain of office.'
    ] },
  { v: 'traits', version: '0.1.5', date: '2027-01-01', title: 'Every fine piece its own',
    items: [
      'Rare and epic gear you make now carries a trait, as luck gives it, in place of a plain bonus on a skill. It stands before the name: a Serrated Quick Knife, a Fur-lined Hauberk, a Lucky Silver Ring.',
      'Weapons can be Serrated, Rime-touched or Venomous, Keen, Thirsting or True. Armour can be Thorned, Tempered, Fur-lined, Watchful or Cleansing. Charms, boots and gloves have traits of their own.',
      'Epic gear has the stronger form of its trait. Gear you made before keeps what it had.'
    ] },
  { v: 'conditions', version: '0.1.5', date: '2027-01-01', title: 'Wounds, poison and frost, both ways',
    items: [
      'Enemies now suffer conditions too, with the same names as yours: Wounded, Poisoned, Frostbitten and Blinded, and in a fight Disarmed, Sundered and Marked. Tap the mark under an enemy to see what it does.',
      'A good blow with the right weapon gives one: a quick knife or a spear makes them bleed, a frost staff chills them, a war hammer sunders them. Bombs and flasks always do.',
      'Enemies give you conditions by chance now, not with every blow: wolves and bears can wound you, crawlers poison you, and the Silence can mark you. A night at Saltmere Abbey lifts a mark.',
      'New: Blinded. You cannot see well until you rest or use a remedy.'
    ] },
  { v: 'faults', version: '0.1.5', date: '2026-12-31', title: 'We hear it when something breaks',
    items: [
      'If the game goes wrong, it now tells us what broke and where, so we can repair it. Never who you are, or your save. Rather not? There is a switch in the menu.'
    ] },
  { v: 'privacy', version: '0.1.5', date: '2026-12-31', title: 'Your data, in plain words',
    items: [
      'The menu now has a privacy statement: what the game keeps, why, for how long, and what you can ask us.'
    ] },
  { v: 'explained', version: '0.1.4', date: '2026-12-31', title: 'What it says is what it does',
    items: [
      'How to play, tips and recipe cards are checked against the game. Your materials are the supplies on your cart: Hero, Caravan.',
      'A recipe card now shows about how many crowns a keeper gives for what you make.',
      'With full supplies nothing gets lost without a word. You cannot gather or take a thing apart until there is room, and you are told when not everything you found would fit.'
    ] },
  { v: 'recipe-stories', version: '0.1.4', date: '2026-12-31', title: 'People who show you how',
    items: [
      'Seventeen new events in the towns and on the road. A smith\'s boy, a whaler\'s widow, the abbey kitchen, a bowyer at the herders\' fire, a trapper\'s camp, a cold forge in the pass: some teach you a recipe, some tell you of one.',
      'Others bring you something to take apart: a potion belt, a seeing stone, crampons under the snow, fishhooks on the beach.',
      'Taking a thing apart is no longer a test, but luck. If it comes apart well, you keep some of its parts, and you may see how it was made. If not, one piece is all you keep. More Craft helps. What you did not learn stays a rumour in your Recipe Book.',
      'Events come less often, on the road and in town. A dangerous road and the night still bring more.'
    ] },
  { v: 'craft-answers', version: '0.1.4', date: '2026-12-31', title: 'Fine-tuning the workshop',
    items: [
      'Made materials come one at a time now: one iron bar, one cured leather, one glass vial. Road food still comes in a batch.',
      'Things you made that shorten a journey save one day at most together. A skill you chose still saves its own day.',
      'Iron-bound wheels and the mending rune no longer make your cart unbreakable. Iron wears too, only slower: your cart wears half as fast on the road.',
      'Tasting: somebody shares a dish of their own place. Fish and eel in Ysmund, pies and cheese in Saltmere, game at the Hvitmark camp.'
    ] },
  { v: 'cart-wear', version: '0.1.4', date: '2026-12-31', title: 'Look after your cart',
    items: [
      'Your cart now wears on every journey: more on a dangerous road, at night, and with a heavy load. The Caravan tab shows its condition, and the map warns you when it may not last the journey.',
      'A rickety cart can break down on the way. Then you may lose crates and supplies, so mend it in time.',
      'Grease the wheels with whale fat in the Caravan tab, repair the cart yourself, or go to Hallvard in Ysmund or the smith in Greyhold. Bigger carts last longer.',
      'Your cart starts as good as new.'
    ] },
  { v: 'runecraft-50', version: '0.1.4', date: '2026-12-31', title: 'Every rune',
    items: [
      'Runecraft now has 54 recipes. Rune stones, silver inlay, rune paper and spell glass go into the rest.',
      'Runes to read aloud: warmth, light, silence, a shield of slate or steel, fortune, a storm.',
      'Staffs of frost, flame, tide and light for the Mage, a runed dagger, a frostbrand sword and runed mail.',
      'Charms with a knack: draw your card again, see the next card first, a spirit that fights with you, a mirror that strikes back.',
      'A wayfinder rune and the gate key make every journey a day shorter. Runes on your cart mend it in the night and keep the road quiet.'
    ] },
  { v: 'leatherwork-50', version: '0.1.4', date: '2026-12-31', title: 'A full workbench',
    items: [
      'Leatherwork now has 54 recipes. Straps, bowstrings, waxed cord, parchment and hard leather go into the rest.',
      'Bows that strike first or hunt beasts, a sling, boots and hoods for the quiet way, coats of bear and seal and white bear.',
      'Gear with a knack: a potion belt (your first draught in a fight costs no turn), a battle harness (you always act first), a hound that bites when you hit.',
      'A traveller\'s pack with 4 more places, a fur bedroll, and work on your cart: a canopy, netting, a fur blanket for the mule (every journey a day shorter), a tarp.'
    ] },
  { v: 'smithing-50', version: '0.1.4', date: '2026-12-31', title: 'A full forge',
    items: [
      'Smithing now has 49 recipes. Rivets, blade blanks, steel, mail rings, copper wire and frost steel go into everything else.',
      'Weapons with a character: a quick knife that lets you act first, a spear that strikes first, a hammer for men in armour, a glaive that hits the next one too, a silver mace for the dead.',
      'Armour up to 3, with shields that take the edge off every blow. Heavy plate makes you slower.',
      'Tools: an axe, a pick and fishhooks for one more find, an anvil and a master\'s toolkit for your tests.',
      'Work on your cart: ice shoes for the mule, iron-bound wheels that wear slowly, storm ironwork.'
    ] },
  { v: 'alchemy-50', version: '0.1.4', date: '2026-12-31', title: 'A full laboratory',
    items: [
      'Alchemy now has 49 recipes. Run a still for spirit, cook lamp oil and sulphur powder, and work your way up to Dragon\'s Breath and the Phoenix Draught.',
      'Bombs from 3 to 10 damage, flasks of ice and storm that freeze your enemies, and draughts that make you Swift, Stoneskin, Shadowed or Hardy for a day.',
      'Fortune: an Elixir of Fate lets you draw two cards on every check, and keep the better one.',
      'Tools for the alchemist: a retort, an alembic, a lantern for the mines. They work from your Pack.'
    ] },
  { v: 'craft-effects', version: '0.1.4', date: '2026-12-31', title: 'Things that make a difference',
    items: [
      'Gear you make can carry an edge, like a skill: a blade that strikes back, a coat that helps you act first.',
      'Tools: they work from your Pack. +1 on the tests of their craft, one more find when you gather.',
      'New draughts and dishes can make you Stoneskin, Swift, Shadowed or Hardy for a day. Fortune lets you draw two cards and keep the better one. Phoenix fire gets you up again once.',
      'A draught that does something to you now works in a fight too.',
      'Work on your cart, once: more room, or iron that wears slowly.'
    ] },
  { v: 'cooking-50', version: '0.1.4', date: '2026-12-30', title: 'A full kitchen',
    items: [
      'Cooking now has 48 recipes. Grind barley into flour, bake trail bread, smoke cod and venison, stew bear, brew ale and mead, and set a captain\'s table.',
      'Road food: trail bread, smoked cod, pemmican, ship biscuit, spiced sausage, ice-packed fish and the wayfarer ration. Your crew eat it on the road before the raw food.',
      'Most new recipes come as a choice at a cooking level up. A few you find as a blueprint.',
      'Tasting: a cook\'s stall in the towns, supper with the herders, bread with pilgrims on the road. Eat with them and a dish you do not know becomes a rumour in your Recipe Book.'
    ] },
  { v: 'new-materials', version: '0.1.4', date: '2026-12-30', title: 'New things to find',
    items: [
      'Twenty-five new materials: wood and venison at Hvitmark, copper ore, lead and sulphur in Greyhold, barley and honey in Saltmere, eel and seabird eggs on the coast, bone and nightshade in the ruins, and more.',
      'Beaten enemies leave things behind in the open world. Wolves give a pelt and bone, the great white bear meat, hide and sometimes its heart, robbers an iron bar or cured leather. The battle report tells you what you took.',
      'Search parties can bring back rarer things now: quicksilver from the Seventh Shaft, gold leaf from the Salt Shoals, a white bear pelt from the Ice Barrows.',
      'Most of these are for recipes still to come.'
    ] },
  { v: 'quality', version: '0.1.4', date: '2026-12-30', title: 'Uncommon, rare and epic',
    items: [
      'Weapons, armour, jewellery and tools you make now come in a quality. Beat the test by 2, or draw a ×2: uncommon, +1. By 4, or a ×2 from craft level 8: rare, +1 and +1 on a skill.',
      'Epic: rare work from craft level 15, with silver, a frost crystal, a pearl or sea glass in it. +2, and +1 on a skill.',
      'Each quality has its own colour in your Pack, and sells for more: half again for uncommon, two and a half times for rare, four times for epic.'
    ] },
  { v: 'take-apart-2', version: '0.1.4', date: '2026-12-30', title: 'Take it apart',
    items: [
      'Any weapon or armour in your Pack can now be taken apart, and most things you can make too. You see what you would get first: a sword gives an iron bar and cured leather.',
      'What you keep is luck, and more Craft helps. Some things still teach you their recipe when you take them apart.',
      'Blueprints: a great search can bring back the notes of a recipe you do not know. Read them in your Pack with a Lore test. A blueprint you carry is also a rumour in your Recipe Book.'
    ] },
  { v: 'craft-levels-25', version: '0.1.4', date: '2026-12-30', title: 'Craft levels up to 25',
    items: [
      'Every craft now goes up to level 25. Each level takes a little longer than the one before.',
      'You get +1 on the test from level 3, +2 from 6, +3 from 12 and +4 from 20.',
      'Open a craft in the Recipe Book to see your path: how far to the next level, and how many recipes up to your level you know, have heard of, or have still to find.'
    ] },
  { v: 'made-materials', version: '0.1.4', date: '2026-12-30', title: 'Materials you make',
    items: [
      'Every crafter now knows how to make six materials: iron bars and silver blanks at a forge, cured leather at a workbench, tallow at a campfire, glass vials at an alchemy table and rune chalk at a rune stone.',
      'Finer work needs them. The silver blade wants iron bars and a silver blank, the fur cloak cured leather and tallow, a firepot a glass vial. The crafts need each other now.',
      'From the Hero page, the Recipe Book takes you back to your caravan.'
    ] },
  { v: 'rumours', version: '0.1.4', date: '2026-12-30', title: 'Rumours in the Recipe Book',
    items: [
      'The Recipe Book no longer tells you where to learn what you have never heard of. Those recipes are only counted.',
      'A recipe you have heard of is a rumour: its name, a faded picture and a vague hint for each way you came across it. Talk in a town you know, a thing you carry and could take apart, an experiment that came close.',
      'Hints grow clearer when you know the place, and stay vague while the recipe is too hard for you.',
      'At a new craft level you may get to choose one of two recipes. The other becomes a rumour you can still find.'
    ] },
  { v: 'loose-prices', version: '0.1.4', date: '2026-12-30', title: 'A market that lives',
    items: [
      'Loose materials cost a little more, and a market has only so much of each. What you buy is gone until it refills, a few every day.',
      'The news of a town moves them too. When ice closes the harbour of Ysmund, there is no cod for sale. When the whalers bring in a giant, oil is cheap and plentiful.',
      'Opening a crate and selling the pieces loose no longer pays more than the crate itself.',
      'A crate of salted fish takes more cod now: eight fish, two salt and some kelp for two crates.'
    ] },
  { v: 'caravan-v2', version: '0.1.4', date: '2026-12-30', title: 'One cart, two holds',
    items: [
      'Materials and your caravan are one tab now. Your cart has cargo, crates for the market, and supplies, loose materials for cooking and crafting. A bigger cart holds more of both.',
      'Tap a crate of salt, wine, spices, iron ore or whale oil to open it into 10 loose ones. Ten loose ones pack back into a crate.',
      'The market sells crates and loose materials under Buy, and buys both under Sell. Two bars show how full your cargo and your supplies are.',
      'Hallvard the wainwright shows his carts and workshops on one page. From a mule cart on, a forge, an alchemist\'s chest or a workbench on the back lets you craft on the road. You can always cook at your cart.'
    ] },
  { v: 'craft-v2', version: '0.1.4', date: '2026-12-30', title: 'A new Cook & Craft',
    items: [
      'At a campfire or workplace you now see every recipe you know, the ones you can make right now first. Tap one for its card: what it does, what it needs and what it is worth.',
      'Making something has three steps: the ingredients go into the pot, a card from your Fate Deck decides, and you see what came of it, with your craft level.',
      'Experiment is a tab of its own, next to the workplaces, and tries every craft you can do here. Your supplies stand six to a row, as in the Pack, and the fire remembers what you tried.',
      'The Recipe Book has a section for every craft that opens and closes, with your level and how many recipes you know. A recipe opens the same card: Cook it when you are at the fire, or Go to the campfire from the book.'
    ] },
  { v: 'wake-up', version: '0.1.4', date: '2026-12-30', title: 'You can wake up again',
    items: [
      'After a third drinking contest, \'Wake up\' did nothing if there was news waiting, such as the wages of your crew. Now you always wake up, and the news comes in the morning.'
    ] },
  { v: 'more-events', version: '0.1.4', date: '2026-12-30', title: 'More on the road, more in the streets',
    items: [
      'Twenty events of Chapter 1 can now also happen in the open world, in the towns and on the roads. What you have not seen yet comes first.',
      'Five events that looked too much like others have a new story of their own.',
      'On a road with events of its own, such as the coast, you now also meet what can happen on every road.'
    ] },
  { v: 'playround-30dec', version: '0.1.4', date: '2026-12-30', title: 'Small fixes from the road',
    items: [
      'Jorik\'s bag now really gives you what is in it: soft boots, a bottle of good wine and his ticket to Saltmere. Wear, drink or sell them.',
      'Once Jorik is in irons, Corporal Bodil of the Watch runs the Quartermaster\'s Store, with some new things on the shelves. And she buys what you carry.',
      'You can sell your starting gear once you have something better.',
      'Well-fed and other good conditions show in green.',
      'At Dragon\'s Dice you now see the total and your bet: 5 and 5 make 10, which is not low.',
      'When you finish Living off the Land, you see it.',
      'In a fight, what an enemy does next stands under its picture, not over its face.'
    ] },
  { v: 'crowns-in-text', version: '0.1.4', date: '2026-12-30', title: 'The bell pays',
    items: [
      'The ship\'s bell at the auction in Saltmere now brings you 4 crowns, as the story says. It used to cost you 4.'
    ] },
  { v: 'days-go-on', version: '0.1.4', date: '2026-12-30', title: 'The days go on',
    items: [
      'After Chapter 1 the days keep counting: you reach Greyhold two days after your last day in Ysmund, not on day 3.',
      'The Watch Badge among the rewards of Chapter 1 now shows its picture.'
    ] },
  { v: 'three-in-the-lift', version: '0.1.4', date: '2026-12-30', title: 'Three in the Lift',
    items: [
      'A new small story in Greyhold, for heroes who have begun chapter 2. By day, two people stand in the lift of the mine with their backs to each other. They need a witness. It takes ten minutes, they say.'
    ] },
  { v: 'crowns-bargain', version: '0.1.4', date: '2026-12-30', title: 'A bargain can end two ways',
    items: [
      'In The Crown\'s Bargain, one of the endings now looks back at what you did in Greyhold. Heroes who left the deep in peace see a different page.'
    ] },
  { v: 'go-on', version: '0.1.2', date: '2026-12-27', title: 'Where were we?',
    items: [
      'Close the game whenever you like, even in the middle of a test or a fight. You go on where you were, with the same card.',
      'In a fight, the same lesson counts once: guarding or running again and again gives no more experience.',
      'A choice that would end the story of your hero for good now asks if you are sure.',
      'No money for a room? Work for your bed. Is a market closed to you? Solve a puzzle, and make your peace with the town.',
      'Salting your own fish is worth the work: one batch now fills two crates.'
    ] },
  { v: 'offline-pictures', version: '0.1.1', date: '2026-12-27', title: 'Pictures on the road',
    items: [
      'Playing without a connection? Switch on “All pictures on this phone” in the menu, and none will be missing.',
      'A picture that is not on your phone yet now shows as an icon, not as an empty spot.',
      'How to play has its own page, so the settings are easier to find.'
    ] },
  { v: 'sound', version: '0.1.0', date: '2026-12-27', title: 'Hear the cards turn',
    items: [
      'The game has sounds now: cards, tests, coins, blows and a new level. They are off until you switch them on in the menu.',
      'Your phone also gives a small tick when you turn a card or gain a level. Vibration has its own switch.'
    ] },
  { v: 'light-load', version: '0.1.0', date: '2026-12-27', title: 'Lighter to carry',
    items: [
      'The pictures download about three times faster and use far less of your data. They look the same on your phone.',
      'The lettering now comes with the game, so it also looks right without a connection.'
    ] },
  { v: 'hero-file', version: '0.1.0', date: '2026-12-27', title: 'Keep your hero safe',
    items: [
      'Your hero can go into a file: open the menu and choose “Keep a copy of this hero”.',
      'On another phone, or after clearing your browser, choose “Bring back a hero from a file” on the first screen.',
      'If your phone has no room left to save, the game now tells you.'
    ] },
  { v: 'sharp-map', date: '2026-12-26', title: 'A sharp map',
    items: [
      'The map is sharp now, however far you zoom in: names, travel days, roads and pictures. On an iPhone they used to blur.',
      'The picture of a place is a full circle with a golden rim, and it grows when you come closer.'
    ] },
  { v: 'what-is-this', date: '2026-12-26', title: 'What is this?',
    items: [
      'Your worn gear, your supplies and what you make now show their picture instead of an icon.',
      'Tap an item, a material or a trade good to see what it is: when you make a hero, after a choice, at the stove, in the recipe book and on the market.',
      'A choice that starts a quest now has its own golden mark. Some quests you still have to find yourself.',
      'The picture of your class stands in the middle of the skill tree.',
      'How to play is up to date again, with two new pages: Quests and the journal, and Heroes and saving.'
    ] },
  { v: 'small-stories-2', date: '2026-12-25', title: 'Five more small stories',
    items: [
      'The Second Shadow: the landlady of the Striped Sail wants you to pay for two geese you never ate.',
      'The Stranger\'s Verdict: in Hvitmark, somebody is sawing a pot in two, and you have to be the judge.',
      'The Quietest Night: the loudest town on the coast must not make a sound until dawn.',
      'The Wrong Coffin: bring a gentleman from Saltmere to his funeral in Ysmund. Keep him flat.',
      'Salt and Snow: two families, one wedding, and nobody agrees when it counts.'
    ] },
  { v: 'skills-checked', date: '2026-12-25', title: 'Skills that keep their word',
    items: [
      'Every skill was checked against its text. Backstab now really is deadly, and Volley and Heartseeker count the damage of your bow.',
      'Haggler also works in the shops, and a Blessing counts as a ×2 for skills that wait for one.',
      'Adaptable gave back only what it cost. It now gives two points for one, and humans who already had it get the missing point.',
      'Frogfolk hold their own in a fight: with Long Leap you leap clear of the first blow, and Bog Remedy makes draughts and salves heal 2 more.',
      'A town has two events for you at most while you stay there, so you see them less quickly.',
      'Sea Legs, Common Tongue, Iceglass Eyes, Bog Remedy, Clan Oath, Ledger Mind, Tracker, Assay and Sparkrune now do what they say. You need not choose again.'
    ] },
  { v: 'last-night', date: '2026-12-25', title: 'A second chance at the Beacon',
    items: [
      'If you lose the last fight of Chapter 1, you can stand up once more, at full health. It costs you a Brush with Death afterwards. Lose again and your story ends.',
      'New Rogues start with a Healing Draught, like every other class.',
      'The Ranger\'s Aimed Shot now counts the damage of your bow.'
    ] },
  { v: 'passed-heroes', date: '2026-12-25', title: 'Heroes are not forgotten',
    items: [
      'When a hero\'s story ends for good, they stay on your home screen, in grey. Tap them to see how it ended.',
      'They can still roam the Rimewild, without the main story. They no longer take up one of your three journals.',
      'After Chapter 1 you now really arrive in Greyhold, two days later, where Chapter 2 begins.'
    ] },
  { v: 'small-stories', date: '2026-12-24', title: 'Four small stories',
    items: [
      'The Empty Chair: sit down in the wrong chair in the Frozen Kettle, and find out why Greta keeps it free.',
      'Honest Smugglers: go to the harbour in Ysmund at night. Somebody is talking to the Watch, and Mira wants to know who.',
      'Supper\'s Cold: after Chapter 2, somebody in the Lamp and Pick wants to talk to you about Pell. The story depends on what you did in the Hollow.',
      'A Matter of Business: after Chapter 3, Lady Ismay Corvane has a job for you in Saltmere. She remembers what you said to her.'
    ] },
  { v: 'class-crafts', date: '2026-12-24', title: 'A craft for every class',
    items: [
      'Your class has its own craft, tested with your own ability: Smithing with Arms for the Fighter, Runecraft with Arcana for the Mage, Leatherwork with Survival for the Ranger, Alchemy with Craft for the Alchemist. The Rogue makes lockpicks, smokebombs and knives with Stealth.',
      'Every class can make two pieces of gear that nobody else can. Anyone can wear them.',
      'New in the shops: a Pestle Mace and Brass Goggles in Greyhold, an Ash Wand and a Rune Band in Saltmere.',
      'The Longbow gives +1 Arms. Enemies only grow with gear that really helps your class. Chain and scale mail cost 1 Arcana.'
    ] },
  { v: 'gather-places', date: '2026-12-24', title: 'Gathering has its own places',
    items: [
      'You gather at the harbour in Ysmund, the hunters\' fire at Hvitmark, the mine in Greyhold, and the new Salt Flats at Saltmere. Three tries a week at each place.',
      'A failed test finds nothing, and earns nothing.',
      'The chest in the Drowned Spire: pick the lock (a failed try breaks your picks) or force it. Forcing hurts, and after three tries you need a rest.'
    ] },
  { v: 'choice-icons', date: '2026-12-24', title: 'Choices with icons',
    items: [
      'Every choice now shows what kind it is: a speech bubble for the story, and its own icon and label for visiting a place, resting, waiting, hiring crew, search parties, learning, buying, wagons and tavern games.',
      'Tests and fights keep their numbered shield.',
      'How to play has a new page, Reading your choices. The ? in the story opens it.'
    ] },
  { v: 'fair-games', date: '2026-12-24', title: 'Fairer fights, wilder evenings',
    items: [
      'Fights against three or more at once are easier, also the ones on the map, and hitting an ordinary enemy is never harder than your ability +1.',
      'Games at the inns: one evening a week in every inn, up to three games, and the stake doubles every time. The two dice games in Saltmere are now one.',
      'The drinking contest: tipsy, then drunk, and after the third game you may not see the end of the evening. You can see it on your screen.',
      'You can only choose your skills again in one place, and nobody ends up there by accident: the pool under Saltmere Abbey.',
      'New events with a lock to pick, in town and on the road. City events come less often.',
      'Two clear words everywhere: abilities (Arms, Stealth...) and skills (the tree).'
    ] },
  { v: 'drinking-contest', date: '2026-12-24', title: 'Games at the inns',
    items: [
      'The Frozen Kettle in Ysmund has a drinking contest: a Survival test every round, each one harder. Win and you take both stakes.',
      'Every drink blurs the edge of your screen. Drink a lot and you get a hangover, or black out until the morning.',
      'More games at the inns: Goblin\'s Eye in Greyhold, Dragon\'s Dice in Saltmere and arm wrestling at Hvitmark. Up to three games a day in each inn.',
      'A new achievement group: The tavern.',
      'No test is out of reach any more, in a fight or in the story: never above your ability +2.',
      'Run for it uses your best of Stealth and Survival, and gets easier after every try.',
      'The Restless Barrow near Ysmund has its own Barrow Shades, a little easier to hit.'
    ] },
  { v: 'talent-tree', date: '2026-12-24', title: 'A new skill tree',
    items: [
      'The skill tree is one big map now: your class in the middle and three paths outwards. Drag and pinch to look around, tap a skill to come closer.',
      'At every step you choose one of two skills, and the other closes. Sixty new skills, so there are 24 for every class.',
      'Class cards: some skills put special cards in your Fate Deck, like Cleave, Split Arrow or Deep Cut.',
      'Many skills that did little before now really do something, on the road, at the market and in a fight.',
      'You have all your class skill points back, to spend again. Later you can rethink your skills for crowns.'
    ] },
  { v: 'how-to-play', date: '2026-12-23', title: 'How to play',
    items: [
      'A menu behind the cog in the top bar: How to play, with a short page on every part of the game, your settings, What\'s new, and Save and quit.',
      'The ? in the top bar opens the page that fits the screen you are on.',
      'The first time you see a screen, a short tip tells you what it is for. You can turn tips off, or show them all again, in the menu.',
      'You can turn vibration off in the menu.'
    ] },
  { v: 'balance-a', date: '2026-12-23', title: 'Balance',
    items: [
      'If you fall, you are patched up to full health and the fight\'s wounds, poison and frost are gone. It costs no money, but the people who carried you think less of you (−2 reputation with the faction of that place). The Brush with Death stays.',
      'Mages and Alchemists start with 13 health (was 11).',
      'The dens and camps on the map fight harder: the Wolf Den and the bear at Kelda\'s farm fight three levels above their place, the Reaver Camp one. Their rewards stay the same.',
      'A trader in your crew gets you 10% better prices (was 5%).',
      'The Gear page explains how initiative is worked out, and no longer shows how often enemies hit you, since nothing changes that.'
    ] },
  { v: 'gear-1', date: '2026-12-23', title: 'Gear for sale',
    items: [
      'Every town now sells gear: the smith in Greyhold (steel, scale mail, shields, helms), the outfitter in Saltmere (stiletto, runed staff, warded robes, hoods, soft boots, a vial bandolier), the hunters at Hvitmark (longbow, studded leather, fur hat, archer\'s bracer) and the ship\'s chandler in Ysmund (boots, a lucky charm, and a new blade if you lost yours).',
      'Armour takes its points off every blow, but never more than half. A bow, a staff or a war axe needs both hands: no shield with it.',
      'A crowd of three or more ordinary enemies is a little weaker each: hard, not hopeless.',
      'Sell loose materials back at any market with supplies, for half what they are worth.',
      'You always find something on the road now: one or two things a leg, more with Survival 3 or a gatherer.',
      'Enemies keep up a little with your gear: better gear still helps, but fights stay a fight.',
      'A road event comes first again; the travel log follows when you reach town.',
      'The Gear page shows your combat numbers (health, armour, weapon, initiative, how often you are hit) and your attacks. Tap one to see where it comes from and how to make it stronger.',
      'Sell gear you no longer need at any keeper who buys, the gear shops too.'
    ] },
  { v: 'caravan-2', date: '2026-12-23', title: 'Crew, carts and recipes',
    items: [
      'On the road your crew eat one raw food a day from your stores: cod, kelp, snowberries or whale fat. A hungry day makes them unhappier. Wages alone no longer cheer them up.',
      'A cook now earns their keep: with a cook along, the crew eat well and are happier after every journey.',
      'The market tells you when you pile up one good: every crate of the same good costs more. A mixed load pays better.',
      'Spices sell well at the Clan Fires, iron ore at the Harbour Market.',
      'New recipes: a crate of tools (Greyhold forge) and the Resin Bandage that heals Wounded (Hvitmark hunters).',
      'Brew at the Watch\'s infirmary in Ysmund, and carve runes at the abbey in Saltmere. The Clear Lens needs no runecraft level.'
    ] },
  { v: 'classes-1', date: '2026-12-23', title: 'Every class can fight',
    items: [
      'Rogues, Mages and Alchemists now have a basic attack with their own skill, every turn: Cut from the shadows (Stealth), Arcane bolt (Arcana) and Throw a stinging vial (Craft).',
      'A Rogue starts with Stealth 2 and Persuasion 1.',
      'Better weapons and armour no longer make your enemies stronger. Enemies still grow with your level and with the place.',
      'Fights are harder: enemies hit you half the time, and grow faster with level. Bosses can beat you.',
      'If you fall, you wake in the inn with 1 health and a Brush with Death for 3 days: −4 maximum health and −1 on every check. Nothing cures it but time.',
      'After chapter 1 the journal points straight to Greyhold: the way to Brann is green until you start chapter 2. No need to see the whole coast first.',
      'Reputation shows only the factions you have met, also at the end of a chapter.'
    ] },
  { v: 'fixes-1', date: '2026-12-23', title: 'Loose ends',
    items: [
      'Each boss fight now has its own way past the boss. No more climbing to a bowl on Skerry Point.',
      'Initiative works as in Gloomhaven: the lowest number goes first. The turn order sits on one line at the top of the fight.',
      'You can still tap the last enemy standing as your target. The fight log is a little shorter, so everything fits on the screen.',
      'If you gave Hedda the wreckers\' ledger, chapter 3 remembers: her old post on Skerry Point, and a new lead that ties the ledger to House Corvane.'
    ] },
  { v: 'turns-1', date: '2026-12-23', title: 'Your turn, their turn',
    items: [
      'Fights go turn by turn. Everybody rolls for initiative, and every enemy gets its own turn each round, whether you hit or miss.',
      'Tap an enemy to choose who you attack.',
      'After a fight you stay on the page: look at the fallen, read the battle log, then go on.',
      'Tasks in Ysmund no longer get stuck: wolves you only slipped past are still there, and Hedda, Mira and Ilvi can be found in every part of Chapter 1.',
      'The way to the next chapter is always on top, in its own colour.',
      'Your Pack shows all 24 places. Sleeping gives a Blessing only when you have none left, and a deck holds 3 at most.'
    ] },
  { v: 'polish-2', date: '2026-12-23', title: 'Know what to do next',
    items: [
      'A new task puts a number on the Quests tab. The journal opens at that task, so you see at once what to do.',
      'Your blows show on the enemy again: a red edge and the damage, the last blow included. A miss shows too.',
      'Pictures load once and then stay, also when you go to another tab or draw a card and come back.',
      'Pictures start below the top bar, so you see faces again.',
      'Chapter 1: once Jorik has confessed, you can hand him over to Commander Hedda. In time, that stops the attack on the Rimeborn camp.'
    ] },
  { v: 'chapter3-1', date: '2026-12-22', title: "Chapter 3: The Crown's Bargain",
    items: [
      'A new chapter in Saltmere. Once Greyhold is quiet again, ask at the Salt Exchange what the merchant houses want with the Watch\'s crystals.',
      'Follow four leads in the harbour towns, then row out to Skerry Point by night. Four endings, and each one changes the market.',
      'New recipes from the coast: Spiced Chowder, Signal Flares, an Oilskin Coat and a Clear Lens of sea glass.',
      'New road and town events, and a new coast road between Ysmund and Saltmere.',
      'The market now tells you how things stand: news from the world moves prices.'
    ] },
  { v: 'polish-1', date: '2026-12-22', title: 'Small things, done right',
    items: [
      'Road and city events in the Rimewild now come as event cards, like in Chapter 1.',
      'A city event finds you while you walk about the town, not the moment you arrive.',
      'Frostbite and poison warn you before they kill you, and you cannot set out on a road you would not survive.',
      'When a chapter ends and the next one is still being written, your hero roams on. Ask Brann what comes next.'
    ] },
  { v: 'fight-1', date: '2026-12-22', title: 'Fights you can feel',
    items: [
      'When an enemy hits you, it lunges, the screen flashes red, your phone shakes and you see how much it took.',
      'Enemies of the same kind differ now: a Young wolf, a Scarred one, a Brutal reaver.',
      'Enemy cards are taller, so you see the whole enemy.',
      'Your skills and folk gifts stand out from the basic moves.',
      'Dens, camps and beasts show on the map: travel there and hunt them, for a reward.'
    ] },
  { v: 'map-2', date: '2026-12-22', title: 'A new map',
    items: [
      'The map of the Rimewild is drawn fresh and stays sharp however far you zoom in.',
      'Zoom in to see the roads with their travel days and a picture of each town. Zoom in further for forests, peaks and waves.',
      'Land you have not found yet lies under fog.'
    ] },
  { v: 'demo-1', date: '2026-12-22', title: 'After the demo',
    items: [
      'The start of a new chapter stands first, in its own colour. The map shows New until you open it.',
      'Pictures sit lower on the screen, so faces are no longer hidden behind the top bar.',
      'A battle report after every fight you win: who fell, what it cost and what you earned.',
      'This page: what is new since you last played.',
      'Enemies grow with your level and with the place. The Pale Silence fights back much harder now.',
      'Frost and poison show around the screen and get worse each day you leave them.',
      'Crafting has its own levels. A failed attempt costs the ingredients.',
      'Achievements and the clues of every quest now live in the Quest Journal, with a look back at each chapter.',
      'Every inn has a bar: buy above, sell what you carry below, as many as you like with − and +.',
      'Road events keep coming, and the map shows where your search party comes back.'
    ] },
  { v: 'phase-c', date: '2026-12-22', title: 'Caravan, crew and Chapter 2',
    items: [
      'Buy a bigger cart in Ysmund and hire crew at the inns. Rurik, Lies and Aslak may join you too.',
      'Send your crew on search parties to Skerry Point, the Seventh Shaft, the Ice Barrows and the Salt Shoals.',
      'Chapter 2, The Hollow Below, begins in Greyhold: ask Foreman Brann about the new seam.',
      'Eight new recipes, crates of trade goods you make yourself, and the game as an app on your phone.'
    ] }
];

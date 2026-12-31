// How to play: the help pages in the menu (topics), the "?" on a screen (it opens one topic), and the short
// tips the first time you see a screen (tips). British English, short, and true to the rules in data/*.js:
// when a rule changes there, change it here too. Tests check that every tip points to a topic that exists.
window.HELP = {
  topics: [
    { id: 'choices', icon: 'talk', title: 'Reading your choices',
      body: () => `<p>The badge in front of a choice tells you what kind of choice it is, before you pick it.</p>
${kindRows([['@talk', '<b>Story and talk.</b> Speak to someone, act, move the story on.'],
  ['@quest', '<b>New quest</b>: here you can start a quest. Not every quest gives itself away like this.'],
  ['#test', '<b>A test</b>, numbered, in the colour of its ability. The label says which ability.'],
  ['#fight', '<b>A fight.</b>'],
  ['@visit', '<b>Visit</b> a place in town: an inn, the harbour, the forge.'],
  ['@rest', '<b>Rest</b> until morning.'], ['@wait', '<b>Wait</b>: time passes.'],
  ['@crew', '<b>Crew</b>: hire people.'], ['@search', '<b>Search party</b>: send your crew out, or plan where.'],
  ['@learn', '<b>Learn</b> a recipe or blueprint.'], ['@buy', '<b>Buy</b> something on the spot.'],
  ['@wagon', '<b>Wagon</b>: buy or repair a cart.'], ['@game', '<b>Tavern game</b>.'],
  ['@peace', '<b>Puzzle</b>: make your peace with a town that closed its market to you.'],
  ['@market', '<b>Trade</b> at the market, or <b>Shop</b> for gear.'], ['@craft', '<b>Craft</b> or cook.'],
  ['@map', '<b>Travel</b>: open the map.'], ['@chapter', '<b>A new chapter</b> of the story.'],
  ['@back', '<b>Back</b> to where you came from.']])}
<p>A <b>lock</b> means you cannot pick it yet: it says what you need.</p>
<p>What did you just get? <b>Tap an item or a material</b> to see its picture and what it does. That works after a choice, at the stove, in the recipe book, on the market and when you make a hero. In a fight a tap uses the item.</p>` },
    { id: 'quests', icon: 'quests', title: 'Quests and the journal',
      body: `<p>The <b>main quest</b> takes you from chapter to chapter. <b>Side quests</b> are small stories about the people you meet.</p>
<ul><li>A golden badge with <b>New quest</b> stands on a choice where you can start one. It is gone once you have the quest.</li>
<li>Some quests have no badge: they come out of an event, or you only find them at night. Look around.</li>
<li>A number on the <b>Quests</b> tab means something new. The journal shows every quest with its steps and its clues, and what is done.</li>
<li>In town something may happen while you walk about: <b>two events</b> at most in one stay. Travel on and come back for more.</li>
<li>Your <b>achievements</b> and a look back at each finished chapter are in the journal too.</li></ul>` },
    { id: 'tests', icon: 'deck', title: 'Tests and the Fate Deck',
      body: `<p>When something could go either way, you make a <b>test</b>: your ability against a difficulty. You draw a card from your <b>Fate Deck</b> and add it to your ability. Reach the difficulty and you succeed.</p>
<ul><li>The deck starts with twenty cards: mostly 0, +1 and −1, one +2, one −2, one <b>Miss</b> (you fail, whatever your ability) and one <b>×2</b> (your ability counts double, and at least +2).</li>
<li>A <b>Curse</b> card makes a test fail; a <b>Blessing</b> counts as a ×2. Both leave the deck once drawn. You can have three Blessings at most.</li>
<li>After a <b>Miss</b> or a <b>×2</b> all your cards are shuffled together again. Until then, what you drew stays out: after a run of bad cards, better ones are left. Some skills take bad cards out or add good ones. Others swap ordinary cards for <b>class cards</b>: they count as 0, but in a fight they do something extra.</li>
<li>Every test teaches you something: 2 xp when it works, 1 when it does not. The same lesson counts once.</li>
<li>In a fight every attack counts. Guarding, scaring or running counts the first time. Come back to enemies you ran from, and you learn only what is new.</li></ul>
<p>You can look at your deck any time under <b>Deck</b>.</p>` },
    { id: 'fights', icon: 'swords', title: 'Fights',
      body: `<p>A fight goes in turns. At the start everybody rolls for <b>initiative</b>: a die of 10, minus your best of Stealth and Survival (never below 1). The <b>lowest goes first</b>, as in Gloomhaven. The turn order stands on one line at the top.</p>
<ul><li>On your turn you choose one action. An attack is a test: your ability plus a card against the enemy's difficulty. Your <b>basic attack</b> you can use every turn; skills add stronger ones, some only once or twice a fight. Beat the difficulty by 1 or 2 and you do that much more damage.</li>
<li>A draught, a firepot or a smoke bomb from your <b>Pack</b> takes your turn, but needs no test. Smoke does not help against a boss. Food is for after the fight.</li>
<li>You can also try to <b>scare them off</b> with Intimidation. It is hard, but it ends the fight at once. It does not work on a boss, or when only the Silence stands in front of you.</li>
<li>With more than one enemy you <b>tap the one you attack</b>.</li>
<li>On its turn an enemy hits you half the time. A shot from a distance or a cut from the dark makes that less likely.</li>
<li><b>Armour</b> takes its points off every blow, but never more than half.</li>
<li>Three or more ordinary enemies are each a little weaker. Bosses are not. A boss may gather itself halfway, and hit harder after that; but every boss has its own way past.</li>
<li>No test is out of reach, in a fight or in the story: the difficulty is never more than your ability +2, so the best card always does it. Hitting an ordinary enemy is never harder than your ability +1.</li>
<li>An enemy that is <b>stunned</b> loses its next turn. Right after that it is on its guard, and you cannot stun it again at once.</li>
<li><b>Run for it</b> uses your best of Stealth and Survival. It is never harder than your ability +1, and every try that fails makes the next one easier. You cannot run from a boss.</li>
<li>Enemies grow with the place, with your level, and a little with your gear.</li></ul>` },
    { id: 'falling', icon: 'heart', title: 'Falling, and how you feel',
      body: `<p>If your health drops to 0, you <b>fall</b>. Someone carries you to the inn of the place where you fell. You are patched up to full health, and wounds, poison, frost and exhaustion are gone.</p>
<ul><li>It costs no money, but the people who carried you think less of you: <b>−2 reputation</b> with the faction of that place. Fall there twice, and their market may close to you. You will find a way to make your peace on the page of that town: a puzzle, one try a day.</li>
<li>No money for a room? Work at the inn gives you a bed.</li>
<li>For 3 days you have a <b>Brush with Death</b>: −4 maximum health and −1 on every test. Nothing cures it but time.</li>
<li>In the <b>last fight of Chapter 1</b> nobody carries you home. You can stand up once, at full health, and have a Brush with Death afterwards. If you fall again, that hero's story ends.</li>
<li>A few choices, late in a chapter, can end a story for good as well. The game warns you there.</li></ul>
<p><b>Conditions</b> show at the top of the screen. Tap one on the Gear page to see what it does and what helps.</p>
<ul><li>A <b>night's sleep</b> at an inn or by the clan's fire gives you full health, and takes away Wounded, Frostbitten, Poisoned and Exhausted. A remedy or a warm meal can help on the road.</li>
<li><b>Frostbitten</b> and <b>Poisoned</b> get worse. They cost health every new day: 1, then 2, then 4, then 6. They never kill you, but you cannot set out on a journey that you would not survive.</li>
<li>Some conditions are good: <b>Inspired</b> (+1 on your next test), <b>Well-fed</b> (+3 maximum health) and <b>Warm inside</b> (no Frostbitten).</li></ul>` },
    { id: 'gear', icon: 'armour', title: 'Gear and the Gear page',
      body: `<p>Under <b>Hero → Gear</b> you see what you wear, your combat numbers and your attacks. Tap any of them to see where it comes from.</p>
<ul><li>Gear goes in slots: head, body, weapon, hands, neck, trinket, shield and feet. Wear something from your <b>Pack</b> by tapping it.</li>
<li>A <b>weapon</b> adds damage to weapon attacks. <b>Armour</b> takes damage off every blow. Other pieces add to an ability, or to the damage of attacks with that ability. Heavy metal costs a little Stealth or Arcana.</li>
<li>Anyone can wear anything. Gear you make yourself can be better than the plain kind: <span style="color:#2E7D46">uncommon</span>, <span style="color:#2F5FA8">rare</span> or <span style="color:#6A3FA0">epic</span> (see Cooking and crafting).</li>
<li>A bow, a staff or a war axe needs both hands: no shield with it.</li>
<li>Every town sells gear: the smith in Greyhold, the outfitter in Saltmere, the hunters at Hvitmark and the ship's chandler in Ysmund. Sell what you no longer need to any keeper who buys, or take it apart for materials.</li></ul>` },
    { id: 'levels', icon: 'star', title: 'Levels, abilities and skills',
      body: `<p>Xp comes from tests, fights, quests, orders you deliver on time, new recipes you discover and things you make for the first time. The highest level is 30. Each new <b>level</b> gives you:</p>
<ul><li><b>+2 maximum health.</b></li>
<li><b>An ability point</b> (Hero → Gear, under Abilities): +1 to an ability. The ability you fight with makes your attacks land more often.</li>
<li><b>A skill point</b> (Skills): a new action, a passive bonus or a better Fate Deck. The Skills page is one tree: the picture of your class in the middle and three paths outwards. Drag and pinch to look around. At every step of a path you choose <b>one of two</b> skills, and the other closes. Steps open at levels 1, 4, 8 and 15; the last is your mastery, and you only get one. The third step costs 2 points and the mastery 3.</li>
<li>Straight down runs the path of your <b>folk</b>, with the skill of your origin at the end.</li>
<li>Changed your mind? There is one place where you can choose your class skills again: the pool under Saltmere Abbey. It costs some crowns.</li></ul>` },
    { id: 'travel', icon: 'map', title: 'Travel and the map',
      body: `<p>After chapter 1 you set out for Greyhold, and the <b>Map</b> opens. Tap a place to see the road, the days it takes and what you know of its market, then travel.</p>
<ul><li><b>Zoom</b> with two fingers or with the buttons. Roads shows a picture of every place and the travel days, Detail shows larger pictures and the land itself. The pin brings you back to where you are.</li>
<li>A day has four parts: morning, afternoon, evening and night. Some things only happen at night. Set off in the evening or at night and you meet more on the road, unless you have a scout.</li>
<li>On the road something may happen, more often on a dangerous road and at night: a road event comes first, and the travel log follows when you reach town.</li>
<li>Once cooking and crafting are open to you (choose <b>Cook and craft</b> in a town), you find something on every road: one or two materials a stretch, more with Survival 3 or a gatherer in your crew.</li>
<li><b>Dens and camps</b> show on the map once you know the place. They fight harder than the road, and pay for it.</li>
<li>The main quest in your journal always points to the next chapter.</li></ul>` },
    { id: 'trade', icon: 'cart', title: 'Trade and the caravan',
      body: `<p>Every town has a <b>market</b>. Your <b>cart</b> has two holds: <b>cargo</b> for crates of trade goods, and <b>supplies</b> for loose materials. Both are in the Caravan tab, not in your Pack.</p>
<ul><li>A town sells what it makes cheaply and pays well for what it wants. Buy where a good is made, sell where it is wanted.</li>
<li>Every crate of the same good costs a little more to buy and fetches a little less to sell. A mixed load pays better.</li>
<li>Prices settle back over a few days. The map remembers what you saw at each market.</li>
<li><b>Orders</b> ask you to deliver something somewhere, for crowns and reputation. The crates take room on your cart. Too late, and you get half the pay and lose some goodwill.</li>
<li>What you cooked or made, you sell to a keeper in town: at the bar, the smith's, the hunters' fire. Some towns like a thing more and pay extra. Every piece you sell lowers the price there for a while.</li>
<li>Under Buy, <b>Loose</b> materials for cooking and crafting go in your supplies. A market has only so much of each, and it refills every day. The news moves them too: when ice closes the harbour, there is no cod. Under Sell, the market buys them back for half; loose pieces from a crate fetch a tenth of the crate.</li>
<li>Some crates open into 10 loose ones (salt, wine, spices, iron ore, whale oil), and 10 loose ones pack into a crate. Tap a crate or a stack in the Caravan tab.</li>
<li>Every journey <b>wears your cart</b>: more on a dangerous road, at night, and with a heavy load. The Caravan tab shows its condition, and the map warns you when it may not last the journey. A rickety cart can break down, and then you lose part of your load. Grease the wheels in the Caravan tab, repair it there with iron ore and pine resin, or have it mended by Hallvard in Ysmund or the smith in Greyhold.</li>
<li>Hallvard the wainwright in Ysmund sells bigger carts: more crates, more stacks of supplies, more crew. From a mule cart on, he can also build a <b>workshop</b> on the back: a forge, an alchemist's chest or a workbench. It takes crate room, and lets you craft on the road. Cooking you can always do at your cart.</li></ul>` },
    { id: 'crew', icon: 'party', title: 'Crew',
      body: `<p>Crew travel with you on your cart. Each has a <b>role</b>, a wage per day and a mood. Look for people at the inns: there are new faces every three days. A bigger cart has seats for more.</p>
<ul><li><b>Guard</b>: fewer road events, and strikes first in a fight. <b>Scout</b>: fewer road events, and the night is no worse. <b>Trader</b>: 10% better prices. <b>Gatherer</b>: one more find on the road and when you gather. <b>Cook</b>: the crew eat well, and helps you cook.</li>
<li>Wages are paid every day, in town or on the road. Not paying hurts their mood badly.</li>
<li>On the road the crew eat one food a day from your stores. Road food you cooked goes first (trail bread, smoked cod, pemmican, ship biscuit and more), then raw cod, kelp, snowberries or whale fat. A hungry day makes everyone unhappier. With a cook along they eat well and are happier after every journey.</li>
<li>Unhappy crew leave. Every crew member has a goal of their own. Help them reach it and they say goodbye as a friend, with something to thank you. Nobody does that in the first 20 days.</li>
<li>Crew can also go on <b>search parties</b> for you.</li></ul>` },
    { id: 'craft', icon: 'hammer', title: 'Cooking and crafting',
      body: `<p>Under <b>Cook &amp; Craft</b> you make food, remedies, gear and trade goods from <b>materials</b>.</p>
<ul><li>The tabs at the top are the workplaces here, and <b>Experiment</b>. A workplace shows the recipes you know for it, the ones you can make now first. Tap one for its card: what it does, what it needs, what it is worth. <b>Cook it</b> puts the ingredients in the pot, and a card from your Fate Deck decides. The card of the recipe tells you how good your chances are: unlike other tests, this one can be out of reach. Making something takes a part of the day.</li>
<li>You need a <b>recipe</b>. Learn them from people (look for "teach", "ask how"), buy them, take an item apart (what you keep is luck, and so is seeing how it was made; more Craft helps), or <b>experiment</b>: put two or three materials in the pot and taste. It only costs time, and a wrong guess gives a hint.</li>
<li>What you make can give you an edge, the way a skill does. Gear works while you wear it. A <b>tool</b> works from your Pack: +1 on the tests of its craft, one more find when you gather, or more. Some draughts work for a day (Stoneskin, Fortune, Phoenix fire), also when you drink them in a fight. Some work is done on your cart itself, once, and stays. Things you made that shorten a journey save one day at most, however many you have.</li>
<li>The <b>Recipe Book</b> holds every craft: open one to see your level and what you know. Recipes you have only heard of are <b>rumours</b>, with a vague hint for each way you came across them: talk in a town, a thing you could take apart, an experiment that came close, a dish somebody shared with you. What you have never heard of is only counted.</li>
<li>Some materials you make yourself, and every crafter knows how: <b>iron bars</b> and <b>silver blanks</b> at a forge, <b>cured leather</b> at a workbench, <b>tallow</b> at a campfire, <b>glass vials</b> at an alchemy table and <b>rune chalk</b> at a rune stone. Much of the finer work needs them, so the crafts need each other.</li>
<li>Gear you make has a <b>quality</b>. The better the test, the better the piece. Beat it by 2 or draw a ×2: <span style="color:#2E7D46">uncommon</span>, +1. By 4, or a ×2 from craft level 8: <span style="color:#2F5FA8">rare</span>, +1 and +1 on an ability. Rare from craft level 15, with silver, a frost crystal, a pearl or sea glass in it: <span style="color:#6A3FA0">epic</span>, +2 and +1 on an ability. Better gear sells for more.</li>
<li>Beaten enemies leave things behind in the open world: wolves a pelt and bone, a great bear its meat and hide, robbers an iron bar or cured leather. Now and then someone carries a blueprint. You see it in the battle report.</li>
<li><b>Take things apart</b> from your Pack: any weapon or armour, and most things you can make. The thing is gone, and what you keep is luck: some of its parts if it comes apart well, one if it does not. More Craft helps. Now and then you see how it was made and learn the recipe; if not, it stays a rumour. You need room in your supplies.</li>
<li><b>Blueprints</b> turn up on great searches. Read one in your Pack: a Lore test. If you fail, keep it and try again later.</li>
<li>Each craft needs a workplace. A campfire is everywhere. Forge: Ysmund and Greyhold. Workbench: Ysmund and Hvitmark. Alchemy table: Ysmund and Saltmere, but an Alchemist carries their own. Rune stones stand in Saltmere Abbey and the Drowned Spire: only a Mage can read them, until you have been to the end of the Spire. A workshop on your cart goes where you go.</li>
<li>Making something is a test with that craft's ability. With food, remedies and materials, a very good card (×2, or 3 above the difficulty) makes one extra, and from craft level 4 you sometimes get one more. If it fails, the materials are lost, but your next try gets +1 (up to +3).</li>
<li>The more you make, the better you get: each craft has its own level, up to 25, and some recipes need a higher one. From level 3 you get +1 on the test, and more at levels 6, 12 and 20. The Recipe Book shows how far you are. At a new level you may choose one of two recipes; the other becomes a rumour you can still find.</li>
<li><b>Your class's own craft</b> is tested with your class's ability: Fighter, Smithing with Arms; Mage, Runecraft with Arcana; Ranger, Leatherwork with Survival; Alchemist, Alchemy with Craft; Rogue, a few recipes with Stealth. Everyone can do every craft, but each class also makes <b>two pieces of gear</b> that no other class can. The Recipe Book shows them.</li>
<li>Materials come from gathering, the road, the market and search parties. In the open world they are the supplies on your cart. You gather at the harbour in Ysmund, the hunters' fire at Hvitmark, the mine in Greyhold and the salt flats at Saltmere: half a day, three tries a week at each place, and a failed try finds nothing. With full supplies you cannot gather.</li></ul>` },
    { id: 'search', icon: 'compass', title: 'Search parties',
      body: `<p>From some towns you can send crew to search a ruin, a wreck or a deep mine. They are gone for a few days.</p>
<ul><li>Pick crew with the right roles and ability for the site; a good search brings materials, crowns and sometimes something unique.</li>
<li>Some sites are more dangerous than others: send the roles the site asks for.</li>
<li>A site has only so much to give; after a few good searches it needs time to fill up again.</li>
<li>When they are back, you hear their report the next time you are in that town.</li></ul>` },
    { id: 'tavern', icon: 'coin', title: 'Games at the inns',
      body: `<p>Some inns have a game for a few crowns. You play it with your <b>Fate Deck</b>, like any test, but it gives no experience.</p>
<ul><li><b>The drinking contest</b> at the Frozen Kettle in Ysmund: a Survival test every round, and every round 1 harder. The first one who cannot finish loses, and the winner takes both stakes. </li>
<li>Every mug makes the edge of your screen hazier, and every game leaves you further gone, won or lost: <b>tipsy</b>, then <b>drunk</b> (−1 on every check). After a third game a Survival test decides whether you stay awake, drunk for two days, or wake up the next morning with a <b>hangover</b>.</li>
<li><b>Goblin's Eye</b> at the Lamp and Pick in Greyhold: three throws with your best of Arms and Stealth. Aim at the outer ring (worth 1), the inner ring (2) or the red eye (4). The eye stays hard, whatever your ability. Most points wins; two in the eye wins three times your stake. Rangers have a steady hand: +1.</li>
<li><b>Dragon's Dice</b> at the Striped Sail in Saltmere: bet on low, high, seven or doubles. After the first die, a Lore test lets you change your bet, but then low and high pay less. A loaded die (Deceit, once an evening) wins for sure, but if the dealer catches you, you lose your stake and some goodwill with the Merchants.</li>
<li><b>Arm wrestling</b> at the hunters' fire in Hvitmark: best of three, each round an Arms test. Once a match you can stare your rival down (Intimidation). Drakkin +1.</li>
<li>Every inn gives you <b>one evening a week</b>: up to three games on one day. The stake doubles every game (5, 10, 20 crowns) and your rivals get better. After that the table is closed to you for a week.</li></ul>` },
    { id: 'heroes', icon: 'book', title: 'Heroes and saving',
      body: () => `<p>The game saves by itself, on this phone. Close it whenever you like, even in the middle of a test or a fight: you go on where you were. ${window.ONLINE_API.on() ? 'You can have <b>one hero</b> at a time, and <b>three</b> with a free account. A hero whose story has ended does not count.' : 'You can have <b>three journals</b> at the same time, each with its own hero.'}</p>
<ul><li>When a hero's story ends for good, they stay on the home screen, in grey. They no longer take up a journal.</li>
<li>Tap them to see how it ended. They can still roam the Rimewild, but without the main story.</li>
${!window.ONLINE_API.on() || window.ONLINE_API.admin ? `<li><b>Keep a copy of this hero</b>, in the menu, puts your hero in a file. Use it before you clear your browser or change phones. On the first screen, <b>Bring back a hero from a file</b> puts them in an empty journal.</li>` : ''}
${window.ONLINE_API.on() ? `<li>With <b>an account</b>, in the menu, your heroes are kept online too. It is free, from 16 years. You sign in with a code we send to your email address${window.DEVICE.canApple ? ', or with Apple' : ''}. There is no password.</li>
<li>Sign in on another phone and your heroes come along. Without a connection you play on; the game catches up later. Played on two phones at once? Then you choose which story you keep.</li>
<li><b>Earlier saves</b>, on the page of your account, takes you back to an earlier day. More heroes than journals? The ✕ on the first screen can take a hero off this phone and keep them online.</li>
<li><b>Sign out</b>, and your heroes leave this phone until you sign in again. <b>Delete my account</b> removes your address and your heroes online for good; the heroes on this phone stay. <b>What we keep</b> tells you exactly what we save.</li>
<li>Stuck, or found a mistake? Send us the <b>hero code</b> at the bottom of the menu, and we can look at that hero.</li>
` : ''}<li>You can play <b>without a connection</b>. A picture that is not on your phone yet shows as an icon. In a browser, <b>All pictures on this phone</b> in the menu fetches them all.</li>
<li>The <b>menu</b> is behind the cog in the top bar. There you find <b>Save and go to the title screen</b>, and switches for vibration, sound and the tips${window.DEVICE.native ? ', and for one reminder when you have not played for three days' : ''}.${window.ONLINE_API.on() ? ' Without an account you can also switch off <b>Count my heroes</b>: the numbers without names that help us make the game better.' : ''}</li></ul>` },
    { id: 'reputation', icon: 'flag', title: 'Reputation and factions',
      body: `<p>The people of the coast belong to <b>factions</b>: the Watch, the Sunken Quay, the Rimeborn Clans, the Greyhold Guild and the Saltmere Merchants. You see a faction once you have met them.</p>
<ul><li>Your choices, deliveries and hunts change your <b>reputation</b> with them. Helping one can anger its rival.</li>
<li>Good standing gives better prices in their town and opens choices; bad standing closes doors.</li>
<li>At <b>Hostile</b> their market is closed to you: the Quay for Ysmund, the clans for Hvitmark, the Guild for Greyhold, the merchants for Saltmere. Make your peace in that town, by day, with a puzzle. The Watch has no market.</li>
<li>Falling costs reputation with the faction that patched you up.</li></ul>
<p>See your standing in the journal under <b>Reputation</b>.</p>` }
  ],
  // The first time you see a screen: one short card. topic: the page "More" opens.
  tips: {
    fight: { title: 'Your first fight', text: 'Lowest initiative goes first. Pick an action; with more enemies, tap the one you attack. Your basic attack works every turn.', topic: 'fights' },
    market: { title: 'The market', text: 'Buy what this town makes, sell it where it is wanted. Goods go on your cart. A mixed load pays better than one kind.', topic: 'trade' },
    caravan: { title: 'Your caravan', text: 'Crew cost wages every day and eat one food a day on the road. Keep some trail bread, cod or kelp in your supplies.', topic: 'crew' },
    craft: { title: 'Cook and craft', text: 'Tap a recipe to see its card, then cook it. Or open Experiment: put materials in the pot and see what comes of it.', topic: 'craft' },
    gear: { title: 'The Gear page', text: 'What you wear, your combat numbers and your attacks. Tap anything to see where it comes from.', topic: 'gear' },
    deck: { title: 'Your Fate Deck', text: 'Every test draws a card from this deck and adds it to your ability. Skills can make it better.', topic: 'tests' },
    map: { title: 'The map', text: 'Tap a place to see the road and what you know of its market. Dens and camps show once you know the place.', topic: 'travel' }
  }
};

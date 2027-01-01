# Een verhaal schrijven

Eén verhaal is één bestand in `data/story/` (welke map: zie [nieuw-verhaal.md](nieuw-verhaal.md)), met alleen tekst en korte regels. Het bestand heet net als de `id`, en staat in `index.html` onder de andere verhalen. Een compleet voorbeeld met bijna alle woorden staat in [`tests/story-examples/lost-glove.js`](../tests/story-examples/lost-glove.js).

Voor het eerst? Begin bij [nieuw-verhaal.md](nieuw-verhaal.md). `npm run nieuw-verhaal -- "The Frozen Bell"` maakt een bestand met uitleg erin.

Klaar? Draai `npm run verhaalcontrole`. Die zegt wat er fout is, met bestand, regel, scène en keuze.

## De delen

| Deel | Wat het is |
|---|---|
| `id` | De naam van het verhaal: kleine letters en streepjes |
| `quest` | De taak in het dagboek: `id`, `title`, `type`, `where`, `glyph`, `colour`, `text`, `steps`, `choices`, `reward` |
| `addTo` | Keuzes in een scène die al bestaat, zoals `w_ysmund`. Ze komen vóór de uitgang. Met `{ text: [...], choices: [...] }` komt er ook een regel onder de tekst van die scène: iets in de stad dat anders blijft. `enter` voegt een effect toe. Een andere plek kan ook: `at: 'first'`, `at: 'last'` of `before: 'id-van-een-keuze'`. Meer plekken in dezelfde scène? Dan een lijst: `[ { at: 'first', choices: [...] }, { choices: [...] } ]` |
| `names` | Stukjes tekst die vaak terugkomen: `names: { seeker: { if: '...', text: 'Runa', else: 'Doran' } }`. In de tekst schrijf je dan `{seeker}` |
| `facts` | Voorwaarden die vaak terugkomen: `facts: { clan_trusts: 'flag.clan >= 2 or ...' }`. Daarna schrijf je `show: 'clan_trusts'`. Een naam heeft altijd een `_` |
| `fights` | Eigen gevechten: `fights: { st_porters: { enemies: ['lampwarden'], win: { go: 'st_letter', effect: { ... } }, lose: { ... } } }`. Een baas krijgt `boss: true` en soms een eigen `title`, en vrienden helpen met `help: [ { if: '...', damage: 3, text: '...' } ]` |
| `scenes` | De scènes: `title`, `art`, `text`, `choices`, en soms `enter` (een effect bij binnenkomst), `when` en `redirect` |
| `shared` | Keuzes die in meer scènes staan: `shared: { 'free-lies': [ ... ] }`. In een scène schrijf je dan `{ use: 'free-lies' }`. Met `go: '@here'` blijf je waar je bent |
| `main`, `clues`, `echoes` | Alleen voor het hoofdverhaal van een hoofdstuk: de hoofdtaak in het dagboek, de vlaggen die een aanwijzing zijn, en de zinnen aan het einde |
| `quest.finish` | Een taak die vanzelf klaar is als alle stappen klaar zijn: `finish: { effect: { gold: 10 }, text: 'Quest done...' }` |
| `stages` | Voor een hoofdstuk in de open wereld: de hoofdkaart in het dagboek die de weg wijst. `stages: [ { when: '...', card: { title, type, text, steps } }, { when: '...', card: false } ]`. Bij `false` staat alleen de taak van het hoofdstuk er |
| `part` | Alleen voor een hoofdstuk in de open wereld: `part: 3`. Dan is `chapter 3 exists` waar, en krijgt het een eigen deel op de verhaalkaart |
| `late: true` | De gebeurtenissen in dit bestand komen ook in de stapels van helden die al onderweg waren toen ze erbij kwamen. Eén keer |
| `chapter` | Alleen voor hoofdstuk 1: `chapter: 1`. Zonder dit speelt het verhaal in de open wereld |
| `title` | De naam op de verhaalkaart, als er geen taak is |

## Waar je heen gaat

`go` is de naam van een scène, of een van deze:

| | |
|---|---|
| `'@here'` | blijven waar je bent |
| `'@town'` | het midden van de stad waar je bent |
| `'@after'` | waar je heen ging, voordat een gebeurtenis je ophield |
| `'@map'`, `'@market'`, `'@craft'` | de kaart, de markt, de werkbank |

`dark: 'een_beeld'` maakt het scherm zwart met één beeld over de hele pagina, zoals na het derde drankspel.

Een scène kan ook zelf doorsturen met `redirect`: `redirect: { if: 'flag.wolves_cleared', go: 'shrine' }`. Dan zijn `text` en `choices` niet nodig als er altijd iets past. Met `event: 'city'` kan er bij binnenkomst eerst een gebeurtenis zijn, als er een nieuwe dag is begonnen. Staat er in een scène een keuze die alles kan beëindigen, zet er dan `fatal: true` bij: dan waarschuwt het spel. Een laatste scène krijgt `end: true`, met `next: 'world'` of `passed: { how: '...', why: '...' }`.

Het midden van een stad krijgt `town: 'camp'`: dan weet het spel dat je er bent geweest en kan er later iets op straat gebeuren. `art: '@town'` is het beeld van de stad waar je bent.

## Een gebeurtenis

Een gebeurtenis is een scène met `deck`: de stapel waar het spel hem uit trekt. `deck: 'road'` komt onderweg, `deck: 'city'` in de stad (in de open wereld heeft elke stad een eigen stapel, zoals `city_ysmund`). Mag een gebeurtenis uit hoofdstuk 1 ook in de open wereld komen, zet er dan bij in welke stapels: `openWorld: ['city_ysmund', 'road']`. Wat een held in hoofdstuk 1 al zag, komt dan achteraan.

- `when` zegt wanneer hij kan komen, `starts: true` dat hij een taak begint.
- `go: '@after'` brengt je naar waar je heen ging. Dat kan ook na een gevecht: `win: { go: '@after' }`.
- In hoofdstuk 1 komt elke gebeurtenis één keer. In de open wereld wordt een lege stapel opnieuw geschud.

## Een keuze

| Woord | Wat het doet |
|---|---|
| `id` | Vaste naam, zoals `'ask-rurik'`. Nooit meer veranderen: helden onthouden hem |
| `title` | Wat er op de knop staat |
| `show` | Voorwaarde: anders zie je de keuze niet |
| `uses` | `uses: 'watch_seal'` of een lijst: de keuze is er alleen als je het voorwerp bij je hebt (ook een rare of epic versie), en op de knop staat "With your Watch Seal". Een materiaal uit je voorraad telt ook |
| `spend` | `spend: true` bij `uses`: de keuze gebruikt er één van op (het eerste dat je hebt). Op de knop: "Uses 1 Venison" |
| `instead` | `instead: 'throw-food'`: als deze keuze er is, verdwijnt die andere. Voor een event waar geen plek is voor nog een keuze, of als de oude keuze niet meer past (betalen voor eten dat je al bij je hebt) |
| `need`, `needText` | Voorwaarde: anders staat de keuze op slot, met deze uitleg |
| `price` | Kost kronen. `{price}` in de tekst wordt het bedrag, en te weinig geld zet de keuze op slot |
| `text`, `effect`, `xp`, `go` | Wat je leest, wat er verandert, de ervaring en waar je heen gaat |
| `check`, `success`, `failure` | Een test: `check: { skill: 'persuasion', level: 3, bonus: { if: '...', add: 1 } }`. Tekst, effect, xp en go staan dan in `success` en `failure` |
| `bet` | Een weddenschap bij een test: je hebt het bedrag nodig, wint het als de test lukt en verliest het anders. `{price}` is het bedrag vooraf, `{flag.stake}` achteraf |
| `shop` | `{ id: 'buy-and-sell', shop: 'greta1' }` opent een winkel uit `data/shops.js` |
| `service` | `{ id: 'look-for-people', service: 'hire' }`: een keuze die de spelregels maken: `hire` of `search` (zoektocht) |
| `gather` | Materialen zoeken: `{ id: 'gather_ysmund', title, gather: { place: 'ysmund', skill: 'survival' }, found, nothing, closed, bonus }`. De regels (drie keer per week) doet het spel |
| `once` | Eén keer; de naam is een vlag die aangaat |
| `repeat: true` | Mag altijd opnieuw |
| `starts` | Deze keuze begint een taak (het gouden teken) |
| `badge`, `day`, `cost`, `time`, `crew`, `cooldown`, `limit`, `stay`, `fight` | Zoals in het spel tot nu toe |

Zonder `once`, `repeat` of `cooldown` onthoudt het spel een keuze met tekst of een test, en komt hij niet terug.

## Tekst

- `**vet**` en `*schuin*`. Geen `<` of `>`. Nieuwe regels in het bestand tellen niet.
- In een scène is `text` een lijst: elk stuk is een alinea. Een lijst in de lijst wordt samen één alinea.
- `{ if: 'flag.coffin_open', text: '...', else: '...' }` staat er alleen soms. In een scène kunnen `text` en `else` ook een lijst met alinea's zijn.
- `{ first: [ { if: '...', text: '...' }, '...' ] }` neemt het eerste stuk dat past. Een gewone lijst neemt **alles** wat past.
- `{ list: ['...', '...'] }` in een scène zijn punten onder elkaar.
- `{companion}` is de eerste van je crew die bij je is, `{holder}` wie voor je zou blijven staan (je guard, of anders die eerste) en `{fallen}` wie er net viel. `{patched_by}` is de groep die je opraapte na een verloren gevecht.
- `{bed_time}` is tot wanneer je slaapt, `{still_unwell}` wat je daarna nog mankeert, `{found}` wat je net vond.
- `{open_tasks}` zijn de taken die nog niet klaar zijn, met een komma ertussen. Een taak met `later: '...'` telt niet mee als dat waar is: die kan later nog. Elk getal van de held kan ook: `{nights_left}`, `{gold}`.
- `{name}` is de naam van de held, `{crew.scout}` de naam van je scout, `{flag.stake}` wat er in een vlag staat.

## Voorwaarden

| Voorbeeld | Waar als |
|---|---|
| `flag.coffin_open` | de vlag aan staat |
| `flag.coffin_end is up` · `flag.outcome is "The True Light"` | de vlag deze waarde heeft; bij meer woorden met dubbele aanhalingstekens |
| `quest.q_coffin is active` (of `done`, `started`, `not started`) | het zo met de taak staat |
| `item.firepot` · `item.firepot >= 2` · `material.salt` · `recipe.fish_stew` | je dat hebt of kent |
| `made.lockpicks >= 3` · `craft.smithing >= 2` | zo vaak goed gemaakt · je craftlevel in dat vak |
| `picture.scene_x` | dat beeld zit al in de game. Handig voor een eigen beeld met een reserve: `art: { if: 'picture.scene_x', art: 'scene_x', else: 'scene_oud' }` |
| `learned.velvet_purse` · `skill.lore >= 3` · `rep.watch >= 1` · `condition.wounded` · `known.ruin` | |
| `gold >= 10` · ook `health`, `max_health`, `level`, `act`, `nights`, `day`, `journeys`, `blessings`, `nights_left`, `open_tasks` | met `>=`, `<=`, `>`, `<` of `is` |
| `class is mage` · `race is felari` · `background is hunter` · `place is ysmund` · `scene is chapter_end` | |
| `visited.camp` · `market.camp` | je er geweest bent · ze daar nog met je handelen |
| `cart is handcart` · `cart_damaged` · `cart_worn` (versleten, maar niet kapot) · `cart_loaded` · `cart_covered` · `seat_free` | het zo met je kar staat |
| `rurik can join` · `rurik fell` | hij nog mee kan · hij onderweg is gesneuveld |
| `strain.spire >= 3` | je zo vaak iets zwaars probeerde; rust maakt het weer 0 |
| `tries.armwrestle < 3` | hoe vaak je die keuze deze week al deed (alleen in de scène waar hij staat) |
| `morning` · `midday` · `evening` · `night` · `time >= evening` | het nu dat deel van de dag is, of later |
| `rurik in crew` · `guard is here` · `crew is here` | iemand bij je crew hoort, of er nu echt bij is |
| `number of [flag.a, flag.b, flag.c] >= 2` | er genoeg waar zijn |
| `chapter 4 exists` · `always` · `never` | |

Achter `>=` en `<` kan ook iets anders van de held staan: `flag.wed_salt > flag.wed_snow`. Wat er nog niet is, telt als 0.

Verbinden met `and`, `or`, `not` en haakjes. `and` gaat voor `or`.

### Woorden van de spelregels

Sommige dingen rekent het spel uit, zoals de inzet aan een speeltafel. Daar heeft een verhaal woorden voor, met een punt erin. Ze werken in een voorwaarde (`show: 'game.on'`), in tekst (`{game.rival}`), als getal (`price: 'game.stake'`) en in een test (`check: { skill: 'game.throw_with', level: 'game.grip_level' }`).

| Woorden | Waarover | Staan in |
|---|---|---|
| `game.` · `drink.` | de kroegspellen | `js/tavern.js` |
| `pool.` | de Still Pool: opnieuw skills kiezen | `js/world-rules.js` |
| `fall.` | wat een verloren gevecht je kost | `js/world-rules.js` |

Een nieuw woord erbij is één regel in dat bestand (`STORY_RULES`). De verhaalcontrole kent het dan meteen.

## Effecten

| Voorbeeld | Wat het doet |
|---|---|
| `gold: 10` · `gold: -5` | kronen, nooit onder 0 |
| `health: -4` · `health: 3` · `health: 'full'` | gezondheid; je gaat er nooit van neer |
| `damage: 2` | schade waar je wel van neer kunt gaan |
| `xp: 5` | ervaring als deel van het effect. De speler merkt geen verschil met `xp` bij de keuze zelf; gebruik dat laatste, tenzij een effect alleen soms gebeurt |
| `flag: 'a'` · `flag: ['a', 'b']` · `flag: { end: 'up', a: false, n: { add: 1 }, wed_day: { inDays: 2 }, was: { sameAs: 'end' } }` | aan, een waarde, uit, tellen, een dag onthouden, hetzelfde als een andere vlag |
| `quest: { q_coffin: 'active' }` | een taak begint of is klaar (`'done'`) |
| `item: 'firepot'` · `item: { firepot: 2, rope: -1 }` · `material: { salt: 1 }` · `rep: { watch: 1 }` | erbij of eraf |
| `recipe: 'fish_stew'` · `rumour: 'fish_stew'` (je hoort er alleen van: een vage hint in het Recipe Book) · `card: 'blessing'` · `condition: 'wounded'` · `condition: { well_fed: 3 }` (dagen) · `cure: 'wounded'` (ook `blinded` en `marked`; een mark gaat weg met rust in Saltmere of een ward) · `known: 'ruin'` · `join: 'rurik'` | |
| `deck: { city: 'ev_oskar' }` | de gebeurtenis gaat terug in de stapel, zodat hij nog eens kan komen |
| `time: 'next morning'` · `time: 'sleep'` · `time: 'night'` · `time: 1` · `rest: true` | tijd en rust |
| `crime: true` | een diefstal die opvalt: de Watch en de groep van deze stad vinden je minder (`repRules.crime` in data/rules.js) |
| `cart: 'repaired'` · `cart: 'patched'` (rijdt weer, half zo sterk) · `cart: 'damaged'` · `cart: 'crashed'` (kapot, en `{flag.lost_all}` is alles wat eraf viel) · `cart: 'mule_cart'` · `loseCargo: 1` | je kar; `{flag.lost_cargo}` is wat er van de kar viel |
| `falls: { who: 'holder', flag: 'c2_fell' }` | iemand van je crew sterft hier; de vlag onthoudt de naam |
| `chapterDone: { number: 2, title, ending: 'outcome2', stars: { 'The Sealed Deep': 3 } }` | een hoofdstuk in de open wereld is klaar |
| `strain: 'spire'` | je wordt er moe van, tot je rust |
| `act: 2` · `nights: 0` · `nights: { add: 1 }` · `day: { add: 1 }` · `cityEvent: true` | de tijd in hoofdstuk 1; bij `cityEvent` kan er iets gebeuren als je weer in de stad komt |
| `do: 'naam'` · `do: 'bet low'` | de nooduitgang: code met een naam in `js/story-code.js` (kroegspellen: `js/tavern.js`). Een tweede woord gaat mee naar die code |

Een getal kan ook `{ if: '...', is: 30, else: 20 }` zijn. Een lijst van effecten gebeurt op volgorde, en `{ if: '...', gold: 5, else: { gold: 1 } }` gebeurt alleen soms. Van `{ first: [ { if: '...', gold: 5 }, { gold: 1 } ] }` gebeurt alleen het eerste dat past.

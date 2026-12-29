# Een verhaal schrijven

Eén verhaal is één bestand in `data/story/`, met alleen tekst en korte regels. Het bestand heet net als de `id`, en staat in `index.html` onder de andere verhalen. Een compleet voorbeeld met bijna alle woorden staat in [`tests/story-examples/lost-glove.js`](../tests/story-examples/lost-glove.js).

Klaar? Draai `npm run verhaalcontrole`. Die zegt wat er fout is, met bestand, regel, scène en keuze.

## De delen

| Deel | Wat het is |
|---|---|
| `id` | De naam van het verhaal: kleine letters en streepjes |
| `quest` | De taak in het dagboek: `id`, `title`, `type`, `where`, `glyph`, `colour`, `text`, `steps`, `choices`, `reward` |
| `addTo` | Keuzes in een scène die al bestaat, zoals `w_ysmund`. Ze komen vóór de uitgang. Met `{ text: [...], choices: [...] }` komt er ook een regel onder de tekst van die scène: iets in de stad dat anders blijft |
| `names` | Stukjes tekst die vaak terugkomen: `names: { seeker: { if: '...', text: 'Runa', else: 'Doran' } }`. In de tekst schrijf je dan `{seeker}` |
| `fights` | Eigen gevechten: `fights: { st_porters: { enemies: ['lampwarden'], win: { go: 'st_letter', effect: { ... } }, lose: { ... } } }` |
| `scenes` | De scènes: `title`, `art`, `text`, `choices`, en soms `enter` (een effect bij binnenkomst), `when` en `redirect` |
| `chapter` | Alleen voor hoofdstuk 1: `chapter: 1`. Zonder dit speelt het verhaal in de open wereld |
| `title` | De naam op de verhaalkaart, als er geen taak is |

## Een gebeurtenis

Een gebeurtenis is een scène met `deck`: de stapel waar het spel hem uit trekt. `deck: 'road'` komt onderweg, `deck: 'city'` in de stad (in de open wereld heeft elke stad een eigen stapel, zoals `city_ysmund`).

- `when` zegt wanneer hij kan komen, `starts: true` dat hij een taak begint.
- `go: '@after'` brengt je naar waar je heen ging. Dat kan ook na een gevecht: `win: { go: '@after' }`.
- In hoofdstuk 1 komt elke gebeurtenis één keer. In de open wereld wordt een lege stapel opnieuw geschud.

## Een keuze

| Woord | Wat het doet |
|---|---|
| `id` | Vaste naam, zoals `'ask-rurik'`. Nooit meer veranderen: helden onthouden hem |
| `title` | Wat er op de knop staat |
| `show` | Voorwaarde: anders zie je de keuze niet |
| `need`, `needText` | Voorwaarde: anders staat de keuze op slot, met deze uitleg |
| `price` | Kost kronen. `{price}` in de tekst wordt het bedrag, en te weinig geld zet de keuze op slot |
| `text`, `effect`, `xp`, `go` | Wat je leest, wat er verandert, de ervaring en waar je heen gaat |
| `check`, `success`, `failure` | Een test: `check: { skill: 'persuasion', level: 3, bonus: { if: '...', add: 1 } }`. Tekst, effect, xp en go staan dan in `success` en `failure` |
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
- `{name}` is de naam van de held, `{crew.scout}` de naam van je scout, `{flag.stake}` wat er in een vlag staat.

## Voorwaarden

| Voorbeeld | Waar als |
|---|---|
| `flag.coffin_open` | de vlag aan staat |
| `flag.coffin_end is up` · `flag.outcome is "The True Light"` | de vlag deze waarde heeft; bij meer woorden met dubbele aanhalingstekens |
| `quest.q_coffin is active` (of `done`, `started`, `not started`) | het zo met de taak staat |
| `item.firepot` · `item.firepot >= 2` · `material.salt` · `recipe.fish_stew` | je dat hebt of kent |
| `learned.velvet_purse` · `skill.lore >= 3` · `rep.watch >= 1` · `condition.wounded` · `known.ruin` | |
| `gold >= 10` · ook `health`, `max_health`, `level`, `act`, `nights`, `day`, `journeys`, `blessings` | met `>=`, `<=`, `>`, `<` of `is` |
| `class is mage` · `race is felari` · `background is hunter` · `place is ysmund` | |
| `morning` · `midday` · `evening` · `night` · `time >= evening` | het nu dat deel van de dag is, of later |
| `rurik in crew` · `guard is here` · `crew is here` | iemand bij je crew hoort, of er nu echt bij is |
| `number of [flag.a, flag.b, flag.c] >= 2` | er genoeg waar zijn |
| `chapter 4 exists` · `always` · `never` | |

Achter `>=` en `<` kan ook iets anders van de held staan: `flag.wed_salt > flag.wed_snow`. Wat er nog niet is, telt als 0.

Verbinden met `and`, `or`, `not` en haakjes. `and` gaat voor `or`.

## Effecten

| Voorbeeld | Wat het doet |
|---|---|
| `gold: 10` · `gold: -5` | kronen, nooit onder 0 |
| `health: -4` · `health: 3` · `health: 'full'` | gezondheid; je gaat er nooit van neer |
| `damage: 2` | schade waar je wel van neer kunt gaan |
| `xp: 5` | ervaring als deel van het effect. De speler merkt geen verschil met `xp` bij de keuze zelf; gebruik dat laatste, tenzij een effect alleen soms gebeurt |
| `flag: 'a'` · `flag: ['a', 'b']` · `flag: { end: 'up', a: false, n: { add: 1 }, wed_day: { inDays: 2 } }` | aan, een waarde, uit, tellen, een dag onthouden |
| `quest: { q_coffin: 'active' }` | een taak begint of is klaar (`'done'`) |
| `item: 'firepot'` · `item: { firepot: 2, rope: -1 }` · `material: { salt: 1 }` · `rep: { watch: 1 }` | erbij of eraf |
| `recipe: 'fish_stew'` · `card: 'blessing'` · `condition: 'wounded'` · `condition: { well_fed: 3 }` (dagen) · `cure: 'wounded'` · `known: 'ruin'` · `join: 'rurik'` | |
| `deck: { city: 'ev_oskar' }` | de gebeurtenis gaat terug in de stapel, zodat hij nog eens kan komen |
| `time: 'next morning'` · `time: 'sleep'` · `time: 'night'` · `time: 1` · `rest: true` | tijd en rust |
| `do: 'naam'` | de nooduitgang: code met een naam in `js/story-code.js` |

Een getal kan ook `{ if: '...', is: 30, else: 20 }` zijn. Een lijst van effecten gebeurt op volgorde, en `{ if: '...', gold: 5, else: { gold: 1 } }` gebeurt alleen soms. Van `{ first: [ { if: '...', gold: 5 }, { gold: 1 } ] }` gebeurt alleen het eerste dat past.

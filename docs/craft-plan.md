# Craften los van de code

Het vervolg, met 50 recepten per vak, staat in [crafting-plan.md](crafting-plan.md).

Doel: elk vak in één eigen bestand (`data/crafts/`), met elk recept als één compleet blok: wat het vraagt, wat het maakt, wat dat voorwerp doet en waar je het leert. Daarna kunnen we verdieping aanbrengen: tussenproducten, recepten die op elkaar volgen en vakken die elkaar nodig hebben. Het hele plan met voorbeelden: https://claude.ai/artifact/GsDd3Cc3tGyqKfwxJ5vN1f

**Tijdens de ombouw** veranderen we geen balans en geen teksten van recepten. Ideeën gaan op een lijst, een echte fout krijgt een eigen PR.

## Stand
- [x] PR 1: opname van het craften
- [x] PR 2: de vorm (`RECIPES()`, `MATERIALS()`) en `npm run receptcontrole`
- [x] PR 3: materialen naar `data/crafts/materials.js`
- [x] PR 4: koken
- [x] PR 5: alchemie
- [x] PR 6: smeden en leerbewerking
- [x] PR 7: runen en de trucs van de Rogue
- [x] PR 8: opruimen en de receptenkaart

## De vorm
Een vak staat in `data/crafts/<vak>.js` en begint met `RECIPES({ craft: 'cooking', recipes: { ... } })`. Materialen staan in `data/crafts/materials.js`, in `MATERIALS({ ... })`. Welke woorden een recept heeft en wat ze doen, staat bovenin `js/crafts.js`. Een woord dat daar niet staat, of een recept zonder `needs`, `test` of `makes`, geeft meteen een fout met vak en recept.

`data/crafting.js` houdt de regels van de werkplaats: werkplekken per plaats, craftlevels, hoe prijzen dalen. Aan het eind voegt het de bestanden in `data/crafts/` samen tot wat de engine leest.

`npm run receptcontrole` leest alles en meldt per recept wat niet klopt (FOUT) of wat je even moet bekijken (LET OP): een materiaal dat niet bestaat of nergens te krijgen is, een voorwerp zonder naam of beeld, een recept dat geen verhaal leert, materialen die meer waard zijn dan wat je maakt. `npm run snel` draait hem vanzelf als je iets aan het craften verandert.

Craften v3 ([crafting-plan.md](crafting-plan.md)) voegt twee woorden toe. `unlock` zegt hoe je een recept leert (`start`, `class`, `rogue`, `story`, `master`, `level`, `apart`, `blueprint`, `experiment`); de receptcontrole kijkt of dat klopt. `makes: { mat: 'iron_bar', count: 1 }` maakt een materiaal voor je voorraad; dat materiaal krijgt `made: true` in `materials.js`.

Nieuw in de taal van de verhalen: `made.lockpicks >= 3` (zo vaak goed gemaakt) en `craft.smithing >= 2` (je craftlevel in dat vak).

## Een nieuw recept maken
1. Zet een blok in het bestand van het vak, bijvoorbeeld `data/crafts/cooking.js`. Neem een recept dat erop lijkt als voorbeeld.
2. Maakt het iets nieuws dat geen winkel verkoopt, zet het voorwerp dan in het recept (`item: { name, text, kind, ... }`) en `makes: 2`. Verkoopt een winkel het al, dan `makes: { item: 'firepot' }`.
3. Laat een verhaal het leren (`recipe: 'naam'`), of geef het `known`, `takeApart` of `rogue: true`.
4. `npm run receptcontrole`, dan `npm run receptenkaart` om het te zien, dan `npm run craft-record` (je hebt craften bewust veranderd).

## De opname
`tests/craft-record.json` onthoudt per recept wat het vraagt, maakt en waard is, wat het voorwerp doet en heet, waar materialen vandaan komen, de regels van de werkplaats, en wat er gebeurt als je elk recept maakt: goed, extra goed (een ×2), met een extra stuk door je craftlevel, en mislukt. `npm test` speelt de opname af (`tests/craft-record.test.js`).

| Wat | Commando |
|---|---|
| Craften bewust veranderd: nieuwe opname maken (een paar seconden) | `npm run craft-record` |
| Alleen de opname afspelen | `node --test tests/craft-record.test.js` |

- **Ombouwen:** maak géén nieuwe opname. Faalt de test, dan zit de fout in de ombouw.
- **Craften bewust veranderd:** maak een nieuwe opname en zet hem in dezelfde PR.

## Wat de opname niet ziet
De volgorde van de lijsten waaruit je materialen trekt telt wél mee: een worp kiest een plek in de lijst, dus een andere volgorde geeft een andere vondst. Die volgorde volgt sinds de ombouw het materialenbestand.

- **De volgorde van recepten tussen vakken.** Binnen een vak telt de volgorde wel: de eerste passende hint bij experimenteren hangt ervan af. Na de ombouw staan de vakken achter elkaar, in plaats van door elkaar.
- **De volgorde van de Rogue-trucs.** Het spel vraagt alleen óf iets een truc is.
- **Het scherm** van de werkplaats en het Recipe Book: daar hebben andere tests (`crafting`, `recipes`, `class-crafts`) het over.

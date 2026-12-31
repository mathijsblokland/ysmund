# De motor in delen

`js/engine.js` was op 31 december 2026 331 kB, de helft van alle JavaScript, en werd in bijna de helft van alle commits geraakt. Daar botsten chats dus het vaakst. We halen er delen uit, en splitsen elk deel in **regels** (wat er gebeurt) en **schermen** (wat je ziet).

**Tijdens de ombouw** verandert er niets aan het spel: geen teksten, geen balans, geen uiterlijk. Code verhuist zoals hij is. Een echte fout krijgt een eigen PR. De opnames (`story-record`, `craft-record`) worden niet opnieuw gemaakt: faalt er een, dan zit de fout in de ombouw.

## Stand
- [x] Stap 1: opruimen. `npm run check` leest ook `data/crafts/`, één plan voor craften, een prijs die niemand las is weg.
- [x] Stap 2: craften (`js/craft-rules.js`, `js/craft-view.js`)
- [x] Stap 3: karavaan, crew en zoektochten (`js/caravan-rules.js`, `js/caravan-view.js`)
- [x] Stap 4: reparaties van oude saves (`js/old-saves.js`)
- [x] Stap 5: skillpagina en account (`js/tree-view.js`, `js/account-view.js`). De motor is nu 196 kB.
- [x] Stap 6: vijanden als één blok (`data/enemies.js`, gelezen door `js/enemies.js`)
- [x] Stap 7: de kroegspellen, wakker worden na een val en de Still Pool zijn verhaalbestanden (`data/story/open-world/places/`). De regels staan in `js/tavern.js` en `js/world-rules.js`, de cijfers in `data/tavern.js` en `data/world.js`.
- [x] Stap 8: laden. `tools/build.mjs` zet alle scripts achter elkaar in één `game.js`. In de repo blijft alles in losse bestanden; `index.html` bepaalt de volgorde.
- [ ] Later: opmaak uit de code, per scherm

## Hoe een deel werkt
Een deel is een functie in `window.PARTS`, net als `js/trade.js`. Het krijgt van de motor `E`: alles wat het mag gebruiken (`PART`, onderaan `js/engine.js`). Wat het teruggeeft, kunnen de motor en de delen erna gebruiken.

- `E.S` is de held. Ook andere dingen die veranderen, zoals `E.VIEW` en `E.SCREEN`, lees en schrijf je altijd via `E`.
- Heeft een deel iets nodig uit een deel dat later start, dan staat dat bovenin als `const gname = (...a) => E.gname(...a);`.
- Regels weten niets van schermen. Een scherm mag de regels gebruiken, andersom niet.
- Nieuwe code over een onderwerp komt in het deel van dat onderwerp, niet in `js/engine.js`.

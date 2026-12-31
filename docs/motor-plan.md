# De motor in delen

`js/engine.js` was op 31 december 2026 331 kB, de helft van alle JavaScript, en werd in bijna de helft van alle commits geraakt. Daar botsten chats dus het vaakst. We halen er delen uit, en splitsen elk deel in **regels** (wat er gebeurt) en **schermen** (wat je ziet).

**Tijdens de ombouw** verandert er niets aan het spel: geen teksten, geen balans, geen uiterlijk. Code verhuist zoals hij is. Een echte fout krijgt een eigen PR. De opnames (`story-record`, `craft-record`) worden niet opnieuw gemaakt: faalt er een, dan zit de fout in de ombouw.

## Stand
- [x] Stap 1: opruimen. `npm run check` leest ook `data/crafts/`, één plan voor craften, een prijs die niemand las is weg.
- [ ] Stap 2: craften
- [ ] Stap 3: karavaan en crew
- [ ] Stap 4: reparaties van oude saves
- [ ] Stap 5: skill tree en account
- [ ] Later: de teksten van de taveerne en `data/world.js`, vijanden als één blok, opmaak uit de code

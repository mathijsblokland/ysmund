# Craften los van de code

Doel: elk vak in één eigen bestand (`data/crafts/`), met elk recept als één compleet blok: wat het vraagt, wat het maakt, wat dat voorwerp doet en waar je het leert. Daarna kunnen we verdieping aanbrengen: tussenproducten, recepten die op elkaar volgen en vakken die elkaar nodig hebben. Het hele plan met voorbeelden: https://claude.ai/artifact/GsDd3Cc3tGyqKfwxJ5vN1f

**Tijdens de ombouw** veranderen we geen balans en geen teksten van recepten. Ideeën gaan op een lijst, een echte fout krijgt een eigen PR.

## Stand
- [x] PR 1: opname van het craften
- [ ] PR 2: de vorm (`CRAFT()`, `MATERIALS()`) en `npm run receptcontrole`
- [ ] PR 3: materialen naar `data/crafts/materials.js`
- [ ] PR 4: koken
- [ ] PR 5: alchemie
- [ ] PR 6: smeden en leerbewerking
- [ ] PR 7: runen en de trucs van de Rogue
- [ ] PR 8: opruimen en de receptenkaart

## De opname
`tests/craft-record.json` onthoudt per recept wat het vraagt, maakt en waard is, wat het voorwerp doet en heet, waar materialen vandaan komen, de regels van de werkplaats, en wat er gebeurt als je elk recept maakt: goed, extra goed (een ×2), met een extra stuk door je craftlevel, en mislukt. `npm test` speelt de opname af (`tests/craft-record.test.js`).

| Wat | Commando |
|---|---|
| Craften bewust veranderd: nieuwe opname maken (een paar seconden) | `npm run craft-record` |
| Alleen de opname afspelen | `node --test tests/craft-record.test.js` |

- **Ombouwen:** maak géén nieuwe opname. Faalt de test, dan zit de fout in de ombouw.
- **Craften bewust veranderd:** maak een nieuwe opname en zet hem in dezelfde PR.

## Wat de opname niet ziet
- **De volgorde van recepten tussen vakken.** Binnen een vak telt de volgorde wel: de eerste passende hint bij experimenteren hangt ervan af. Na de ombouw staan de vakken achter elkaar, in plaats van door elkaar.
- **De volgorde binnen de lijsten waaruit je materialen trekt.** Hoe vaak elk materiaal voorkomt telt wel.
- **Het scherm** van de werkplaats en het Recipe Book: daar hebben andere tests (`crafting`, `recipes`, `class-crafts`) het over.

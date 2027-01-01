# Verhalen los van de code

Doel: elk verhaal in één eigen bestand zonder code (`data/story/`), zodat verhaallijnen en effecten makkelijk te zien zijn en nieuwe verhalen makkelijk toe te voegen. Het hele plan met voorbeelden: https://claude.ai/artifact/MUpKYhrytmRhkJTFY4Ghgp

**Verhaalstop:** tot en met PR 12 komen er geen nieuwe verhalen bij. We mergen tot die tijd ook geen andere pull requests (afgesproken op 29 december 2026). Tijdens het ombouwen veranderen we geen teksten en geen balans; ideeën gaan op een lijst, een echte fout krijgt een eigen PR.

**Eerst `develop`:** er gaat niets naar `main` tot alles over is (afgesproken op 29 december 2026).

## Stand
- [x] PR 1: opname van het hele verhaal
- [x] PR 2: verhaalkaart
- [x] PR 3: vaste namen voor keuzes (saves gaan mee)
- [x] PR 4: de taal voor verhalen en `npm run verhaalcontrole`
- [x] PR 5: proef met The Wrong Coffin; besloten op 29 december 2026: we gaan zo door
- [x] PR 6: de andere kleine verhalen
- [x] PR 7: gebeurtenissen van hoofdstuk 1
- [x] PR 8: hoofdstuk 1
- [x] PR 9: open wereld
- [x] PR 10: hoofdstuk 2
- [x] PR 11: hoofdstuk 3
- [x] PR 12: opruimen
- [x] PR 13: handleiding en `npm run nieuw-verhaal`. Het nieuwe verhaal (Somebody's Egg) is klaar maar geparkeerd: tak `parked/somebodys-egg`

**Over in de nieuwe vorm:** 214 van de 218 scènes, 4 nooduitgangen (`js/story-code.js`). De vier andere blijven code: zie "Wat code blijft".


## De taal en de controle
Een nieuw verhaal in zes stappen: [nieuw-verhaal.md](nieuw-verhaal.md). Alle woorden: [story-language.md](story-language.md). `js/story.js` maakt van een verhaalbestand scènes en keuzes voor het spel. `npm run verhaalcontrole` leest alle bestanden in `data/story/` en zegt per fout in welk bestand, welke regel, welke scène en welke keuze hij zit. `npm test` doet hetzelfde.

Wat geen woorden heeft, krijgt een naam in `js/story-code.js` (`do: 'naam'`). Zijn dat er na de ombouw meer dan 40, dan is de taal te klein.

### Geen code in een verhaal
In `data/story/` staat alleen tekst, getallen, lijsten en `{ ... }`. Staat er toch code, dan is dat een fout in `npm run verhaalcontrole` en in `npm test`. Een scène, taak of gevecht buiten `data/story/` mag ook niet meer, behalve wat een spelregel is (winkels, kroegspellen, dreigingen en wat hieronder staat).

## Hoe de motor verdeeld is
| Bestand | Wat erin staat |
|---|---|
| `js/story.js` | Maakt van een verhaalbestand scènes en keuzes |
| `js/scenes.js` | Het verloop: welke scène, welke keuzes je ziet, wat een keuze brengt, welke gebeurtenis er komt en wat de held onthoudt |
| `js/old-saves.js` | Oude helden herstellen als je ze opent, en nieuwe gebeurtenissen in lopende werelden |
| `js/crew-view.js` | Iemand bekijken voor die meegaat, en je crew op de karavaanpagina |
| `js/caravan-rules.js`, `js/caravan-view.js` | Kar, voorraad, crew en zoektochten: de regels en de schermen |
| `js/craft-rules.js`, `js/craft-view.js` | Craften: de regels en de schermen (zie [motor-plan.md](motor-plan.md)) |
| `js/create-view.js` | Een held maken: volk, afkomst, klasse, naam |
| `js/tree-view.js`, `js/account-view.js` | De skillpagina, en de schermen van je account |
| `js/fights.js` | De gevechten, met hun scherm en verslag |
| `js/trade.js` | Winkels en markten |
| `js/map.js` | De kaart, reizen en dreigingen |
| `js/engine.js` | De andere regels en schermen. Start de delen hierboven en leent ze wat ze nodig hebben |

## Vaste namen voor keuzes
Het spel onthoudt een keuze op zijn naam (`id: 'ask-rurik'`), niet meer op zijn Engelse zin. Een tekst verbeteren of een keuze ertussen zetten kan dus zonder dat een held een keuze opnieuw krijgt.

- Een naam is kort, in het Engels, met streepjes, en maar één keer gebruikt in een scène.
- Verander een naam nooit meer: opgeslagen helden kennen hem.
- Oude helden gaan over zodra je ze opent (`nameChoices` in `js/old-saves.js`, met de lijst in `data/choice-names.js`). Die lijst verandert niet meer. Wat er eerst stond, blijft nog een paar versies bewaard in `memOld`.
- De save heeft nu versie 4. Een ouder spel laat zo'n held staan en zegt dat er een update nodig is.

## De verhaalkaart
`npm run verhaalkaart` maakt `verhaalkaart.html` en opent die in je browser. Je ziet per verhaal een tekening van hoe het loopt, en van elke scène de tekst, de keuzes, de tests, de voorwaarden en de effecten. Je kunt zoeken op een naam, taak, vlag of zin.

- De kaart leest de verhalen zoals ze nu in de code staan en vertelt ze in de woorden van de nieuwe vorm: `flag.coffin_open and gold >= 10`. Wat (nog) niet in woorden kan, staat er als code, tussen ‹ ›.
- Hij staat ook op https://mathijsblokland.github.io/ysmund/verhaalkaart/, elke keer opnieuw gemaakt van `develop`. Je hebt er dus geen computer voor nodig.
- Hij verklapt alles. Daarom staat hij alleen daar en op je eigen computer, nooit op ysmund.app. Hij gaat niet mee in het spel, nergens staat een link en zoekmachines wordt gevraagd hem over te slaan. Wie het adres kent, kan hem wel openen.
- De tests vergelijken de voorwaarden op de kaart met wat het spel echt doet.

### Losse eindjes, gevonden op 29 december 2026
Nog niets aan veranderd: dat doen we na de ombouw.

| Vlag | Wat er aan de hand is |
|---|---|
| `coffin_lied`, `coffin_said` | Brask voorliegen, of iets zeggen bij de kist, komt nergens terug |
| `double_paid` | Betalen voor de tweede schaduw wordt onthouden, maar niet gebruikt |
| `heard_knocking` | De mijnwerkers over het kloppen horen maakt later niets uit |
| `pell_lost` | Pell verliezen in een gevecht wordt onthouden, maar niemand heeft het erover |
| `recipe_fish_stew`, `recipe_smoked_whale`, `ruin_known` | Restjes: het recept en de kaart worden al op een andere manier onthouden |

### Fouten voor een eigen PR, gevonden op 30 december 2026
- **De aanwijzing `c3_ledger`** staat in het dagboek bij de hoofdkaart, en de andere vier bij de taak van hoofdstuk 3.

## De opname
`tests/story-record.json` onthoudt wat elke scène, keuze, quest en elk gevecht doet, voor ruim 80.000 verschillende helden, en wat er op het scherm gebeurt als je op een keuze drukt. `npm test` speelt de opname af.

| Wat | Commando |
|---|---|
| Wat is er anders dan in een oudere versie? | `npm run story-diff -- v0.1.2` (één scène: `-- v0.1.2 c2_heart`) |
| Lange, willekeurige potjes in de oude en de nieuwe versie naast elkaar (± 5 minuten) | `npm run story-side -- origin/develop` |
| Verhaal bewust veranderd: nieuwe opname maken (± 4 minuten) | `npm run story-record` |
| Welke stukken bereikt de opname niet? | `npm run story-gaps` |

- **Ombouwen:** maak géén nieuwe opname. Faalt de test, dan zit de fout in het omgebouwde verhaal.
- **Wat hetzelfde telt:** een vlag die uit staat en een vlag die er nooit was, minder dan 0 kronen en 0 kronen, en de volgorde waarin een bestand dingen noemt.
- **Wat hij overslaat:** helden die niet kunnen bestaan (een teller die "ja" is in plaats van 1, 2 of 3, of meer gezondheid dan het maximum), sinds welke dag je iets hebt dat niet erger wordt, waarom een keuze op slot zit als hij open is, en een lege tekst, want die is hetzelfde als geen tekst.
- **Na het ombouwen van een verhaal:** draai ook `story-side`. Die speelt honderd potjes met hetzelfde toeval in beide versies en vergelijkt elk scherm.
- **Verhaal of balans bewust veranderd:** kijk eerst met `story-diff` of alleen dát anders is, maak dan een nieuwe opname en zet hem in dezelfde PR.
- **Conflict in `story-record.json`:** voeg eerst de code samen en maak dan een nieuwe opname. Kies niet met de hand regels.

## Wat code blijft
In `js/world-rules.js` staan nog vier scènes die de regels zelf vullen: onderweg zijn, mensen inhuren en zoektochten. Hun zinnen staan in `data/lang-en.js`. Vrede sluiten, winkels en dreigingen zijn ook regels.

## Wat de opname niet ziet
- **Oude saves**: die hebben hun eigen test (`tests/saves/`).
- **Vrede sluiten, zoektochten en winkels** maar voor een deel: dat zijn regels van het spel, ze blijven code en hebben hun eigen tests.

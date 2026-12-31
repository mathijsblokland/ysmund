# Een nieuw verhaal toevoegen

Een nieuw verhaal is één nieuw bestand. Aan de motor hoeft niets te veranderen.

## In zes stappen

1. **Begin:** `npm run nieuw-verhaal -- "The Frozen Bell"`. Dat maakt `data/story/open-world/side-quests/frozen-bell.js` met een heel klein verhaal erin dat al werkt, en zet het in `index.html`. Hoort het bij een hoofdstuk, zet er dan `--bij chapter-2` achter.
2. **Schrijf.** Vervang de zinnen door die van jou. In het bestand staat bij elk deel wat het doet. Alle woorden staan in [story-language.md](story-language.md).
3. **Controleer:** `npm run verhaalcontrole`. Bij een fout zie je het bestand, de regel, de scène en de keuze.
4. **Kijk:** `npm run verhaalkaart`. Je ziet een tekening van je verhaal, met elke weg erdoorheen.
5. **Speel het**, op telefoonformaat, met een held die hoofdstuk 1 af heeft. Neem elke weg een keer.
6. **Maak er een PR van:** zie hieronder wat erin hoort.

## Waar staat welk verhaal?

| Map in `data/story/` | Wat erin staat |
|---|---|
| `chapter-1/`, `chapter-2/`, ... | Het hoofdverhaal van dat hoofdstuk |
| `chapter-2/side-quests/` | Zijverhalen die je pas krijgt in of na dat hoofdstuk |
| `chapter-1/events/` | Gebeurtenissen die bij dat hoofdstuk horen: `...-city-events.js` in de stad, `...-road-events.js` onderweg |
| `open-world/towns/` | De steden zelf: één bestand per stad |
| `open-world/places/` | Plekken met eigen regels: de kroegspellen, de Still Pool, wakker worden na een val |
| `open-world/side-quests/` | Zijverhalen die je kunt doen zodra hoofdstuk 1 klaar is |
| `open-world/events/` | Gebeurtenissen in de steden en onderweg, in de hele open wereld |

In welke stad een zijverhaal begint, staat in het bestand bij `where`. Veel verhalen spelen in twee steden, daarom zijn er geen mappen per stad.

## Voor je begint

- Vertel geen soort situatie die het spel al heeft. Op de verhaalkaart staat van elk verhaal in twee zinnen waar het over gaat.
- De tekst is Brits Engels, in korte zinnen. Een scène past op een telefoon: twee of drie alinea's.
- Geef elke keuze een gevolg dat je later terugziet, al is het één zin in een stad.
- Laat geen enkel einde fout zijn. Een test die mislukt is ook een verhaal.

## Vaste afspraken

| Wat | Hoe |
|---|---|
| Namen | Scènes beginnen met `st_`, taken met `q_`. Alle vlaggen van één verhaal beginnen met hetzelfde woord: `coffin_open`, `coffin_told`, `coffin_end` |
| `id` van een keuze | Kort, met streepjes, en daarna nooit meer veranderen: helden onthouden hem |
| Begin van een taak | Zet `starts: 'q_...'` bij de keuze: dan krijgt hij het gouden teken |
| Uitgang | In elke scène is er altijd een keuze om weg te gaan, als laatste |
| Ervaring | Een klein verhaal geeft samen 8 tot 34 ervaring |
| Wat je krijgt | Schrijf het vet in de tekst (`**+4 crowns.**`), in de keuze zelf of in de scène erna. `npm test` controleert of het klopt met het effect |
| Beeld | Gebruik een beeld dat er al is, of zet een nieuw beeld op de lijst in `artwork/` |

## Wat er in de PR hoort

- Het verhaal en de regel in `index.html`.
- Een regel in `data/news.js` (What's new).
- Een nieuwe opname: kijk eerst met `npm run story-diff -- develop` of alleen jouw verhaal anders is, en draai dan `npm run story-record` (± 4 minuten).
- Een test die elk einde een keer speelt. Voorbeeld: `tests/stories2.test.js`.
- `npm run snel -- story` zonder fouten. De rest (`npm run alles`) is voor een release.

## Een voorbeeld

`data/story/open-world/side-quests/wrong-coffin.js` heeft bijna alles wat een klein verhaal nodig kan hebben: tekst die verandert, een prijs, een test met een bonus, keuzes in twee andere plaatsen en meer dan één einde.

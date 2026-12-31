## Wat verandert er?
<!-- Leg in 2–4 zinnen uit wat deze PR doet en waarom. -->


## Soort wijziging
- [ ] Verhaal / content (scènes, events, quests, teksten)
- [ ] Regels / balans (skills, talenten, gevechten, Fate Deck, levels)
- [ ] Ontwerp / UI (schermen, stijl, layout)
- [ ] Afbeeldingen (`data/images.js`)
- [ ] Techniek / opslag (engine, saves, tests, tooling)

## Wijzigingen per bestand
<!-- Kort per bestand of map wat er anders is. -->
- `...`:

## Waar test ik dit?
<!-- Geef precies aan waar je moet zijn om de wijziging te zien. -->
- **Scherm(en):** <!-- bijv. Scène, Toets, Uitkomst, Gevecht, Level up, Skills, Hero, Fate Deck, City/Road event, Hoofdstukeinde, Titel, Held maken -->
- **Plek in het verhaal:** <!-- bijv. Akte II → Het plein → De Bevroren Ketel → "Arm-wrestle the smith" -->
- **Benodigde held / situatie:** <!-- bijv. Rogue met Stealth 2, nacht 3, of: maakt niet uit -->

### Stappen
1. Open de game: de artifact *Ysmund: The Dark Beacon* of lokaal `index.html` in de browser.
2. Maak een nieuwe journal aan of laad een bestaande.
3. ...
4. **Verwacht resultaat:** ...

## Controle
### Automatisch
- [ ] `npm run snel` (met de tests die erbij horen, bijvoorbeeld `npm run snel -- gear`): geen fouten
- [ ] Alleen bij een release of een riskante wijziging (saves, sync, gevechten, engine): `npm run alles`, draait Mathijs op zijn MacBook

### Handmatig (mobiel formaat, ±390 px breed)
- [ ] Het scherm volgt de UI design study (kleuren, lettertypes, afstanden)
- [ ] Teksten in de game zijn Engels (Brits) en hebben geen typfouten
- [ ] **How to play** (`data/help-en.js`) klopt nog: nieuwe regels, iconen en schermen staan erin, oude uitleg is aangepast (of: niet nodig, omdat …)
- [ ] **What's new** (`data/news.js`) noemt wat de speler merkt (of: niet nodig, omdat …)
- [ ] Afbeeldingen zonder bestand tonen een tekstvak ("Watercolour scene: …")
- [ ] Wisselen naar Hero, Skills of Fate Deck tijdens een toets, uitkomst of level up, en terug, houdt je op hetzelfde scherm
- [ ] Een bestaande save laadt nog goed (of: de saveversie is bewust verhoogd)
- [ ] Geen fouten in de browserconsole

## Screenshots
<!-- Voor/na, bij UI-wijzigingen. -->
| Voor | Na |
|------|----|
|      |    |

## Aandachtspunten / open vragen
<!-- Wat moet de reviewer extra goed bekijken? Wat is nog niet af? -->

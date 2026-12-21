# Illustraties voor Ysmund

**Begin met [het promptboek](promptboek.html)**. Download het HTML-bestand via *Download raw file* op GitHub of open het vanuit je lokale checkout. Het werkt offline. Je kunt ook direct een bestandsnaam aan ChatGPT geven als die toegang heeft tot de actuele branch en de benodigde referenties.

De [productielijst](beeldproductie.md) in `develop` is het gedeelde overzicht van alle 93 illustraties. De [masterprompt](masterprompt.md) bevat de stijl en vaste wereldregels. Het boek combineert deze bronnen. De illustratie zelf maak je in een gesprek met beeldgeneratie.

## Eén beeld van aanvraag tot spel

1. **Kies** bijvoorbeeld `intro_beacon.png`. Klik op *Zelfstandig* en *Kopieer prompt*. Plak de tekst in ChatGPT en voeg de goedgekeurde referenties toe. Staat de masterprompt al in het gesprek, gebruik dan *Kort*.
2. **Beoordeel** de eerste versie. Gebruik *Controleer beeld* om lokaal bestandsnaam, afmetingen, bestandsgrootte, transparantie en randen op twee achtergronden te controleren. Bekijk ook de uitsnede in de game. Bewaar het PNG-origineel privé met de exacte naam uit de lijst.
3. **Geef feedback of akkoord**. Bijvoorbeeld “Behoud de compositie, maak de vlam kleiner” of “Ik keur intro_beacon.png goed. Maak een beeld-PR naar develop.” Een gegenereerde versie wacht op jouw akkoord.
4. **Maak een aparte PR** op basis van de nieuwste `develop`. Neem alleen de gekozen spelversie in `images/` op. Koppel de ID in [data/images.js](../data/images.js) en werk de status in de productielijst bij. Neem het gewijzigde promptboek mee. Voeg de schermlocatie, bestandsgroottes en testuitkomsten toe aan de PR.
5. **Controleer de PR**. Voor het eerste beeld kies je een nieuw journaal en ga je twee keer verder naar *The Beacon of Ysmund*. Kijk vooral naar de vuurschaal en de haven bij 390 px breedte. Na de merge en een geslaagde Pages-build kun je het resultaat in de [testversie](https://mathijsblokland.github.io/ysmund/develop/) zien. De release op `main` volgt apart.

De repository is openbaar. De huidige Pages-workflow kopieert alleen `index.html`, `js/`, `data/` en eventueel `images/`. De inhoud van `artwork/` is wel zichtbaar op GitHub. Bewaar ruwe generaties, externe voorbeeldbeelden en afgekeurde varianten buiten de repository.

## Met één klik naar een pull request

Heb je één of meer beelden goedgekeurd, dan kan het script `beelden-naar-pr` stap 4 voor je doen.

**Eenmalig in de projectmap:**

1. Installeer [Node.js](https://nodejs.org) en [GitHub CLI](https://cli.github.com).
2. Log in met `gh auth login`.
3. Draai `npm install`. Daarmee komt ook *sharp* binnen, dat de WebP-bestanden maakt.

**Daarna, per keer:**

1. Zet de goedgekeurde PNG-originelen in `artwork/inbox/`, met precies de naam uit de productielijst. Die map blijft buiten git.
2. Start het script. Op een Mac dubbelklik je `artwork/beelden-naar-pr.command`. Op Windows dubbelklik je `artwork/beelden-naar-pr.bat`. In de terminal gebruik je `npm run beelden`.
3. Het script doet dan het volgende:
   - Het haalt de nieuwste `develop` op en maakt een branch `art/…`.
   - Het controleert naam en verhouding van elk beeld.
   - Het verkleint te grote beelden tot de aanbevolen maat.
   - Het maakt WebP-bestanden. Verliesvrij is de standaard. Kwaliteit 90 wordt gekozen als die minstens 30% kleiner is, en PNG als die het kleinst is.
   - Het koppelt de beelden in `data/images.js`, zet de status op *In de game* en draait `sync.mjs` en de tests.
   - Het commit, pusht en opent een PR naar `develop` met een tabel van de beelden.
   - Het zet je terug op je eigen branch.
4. Verwerkte originelen gaan naar `artwork/inbox/verwerkt/`.

Gaat er iets mis voor de commit, dan zet het script alles terug en blijft de inbox staan. Zonder GitHub CLI wordt de branch wel gepusht. Het script toont dan de link om de PR zelf te openen.

Wil je eerst kijken zonder iets te veranderen? Met `npm run beelden:proef` komen de omgezette bestanden in `artwork/inbox/proef/`.

## PNG en WebP

Begin met een transparante PNG als origineel. Probeer voor de game eerst verliesvrije WebP. Vergelijk bij grote landschappen eventueel ook WebP met kwaliteit 90 en verliesvrije alpha. Vergelijk bij dezelfde afmetingen op lichte en donkere ondergrond, op ware grootte en in de app. Controleer sneeuw, fijne haren, mist en pigmentkorrel. Kies de kleinste versie die de illustratie goed weergeeft. Houd PNG aan als die kleiner is of de gewenste weergave beter bewaart.

Bijvoorbeeld met [cwebp](https://developers.google.com/speed/webp/docs/cwebp) in de lokale werkmap met originelen. Deze twee proeven krijgen tijdelijk verschillende namen.

```sh
cwebp -lossless -m 6 intro_beacon.png -o proef-lossless.webp
cwebp -q 90 -alpha_q 100 -m 6 intro_beacon.png -o proef-q90.webp
```

De game leest de waarde van `window.IMAGES[id]`. Alleen een bestand toevoegen is onvoldoende. Bij keuze voor WebP wordt dit de extra regel binnen het bestaande object.

```js
intro_beacon: 'images/intro_beacon.webp',
```

De naam van de PNG in de productielijst blijft gelijk. De engine gebruikt voor scènes `object-fit: cover`. Controleer bij helden zowel de volledige figuur als het kleine ronde portret.

## Voortgang bijhouden

| Status in de productielijst | Betekenis |
| --- | --- |
| Te maken | Er is nog geen versie om te beoordelen. |
| Gemaakt | Er is een voorbeeld. De beoordeling loopt. |
| Goedgekeurd | De illustratie is akkoord en kan worden toegevoegd als het scherm beschikbaar is. |
| In de game | De spelversie en de koppeling zitten in dezelfde branch en zijn getest. Op `develop` geldt dit na de merge. |

Wijzigingen in het HTML-bestand blijven lokaal. Gebruik **Status exporteren** voor je van versie of apparaat wisselt. Geef het JSON-bestand aan de persoon of assistent die de PR maakt, of geef de bestandsnaam en nieuwe status door. De export bevat alleen statussen en een versiekenmerk. Er is geen toegangstoken of automatische push.

### Voor wie de PR maakt

Werk vanuit de projectmap met Node.js. Bewerk de bronbestanden in deze map. De tabel in `beeldproductie.md` bevat de status. De losse tekstblokken eronder bevatten de prompts. Behoud de kolommen, tekstblokken en verwijzingen naar eerdere nummers.

```sh
# Na handmatige wijzigingen in de Markdown
node artwork/sync.mjs

# Of om een lokale statusexport van dezelfde versie toe te passen
node artwork/sync.mjs --status ~/Downloads/Ysmund-status.json

# Controleer de bestanden voordat je ze commit
node artwork/sync.mjs --check
git diff -- artwork/
```

De synchronisatie vervangt alleen het gemarkeerde gegevensblok in `promptboek.html` en bij een import ook de statussen in de tabel. Een verouderde export wordt geweigerd. Vergelijk dan alleen de afgesproken wijzigingen met de actuele lijst. Controleer de gewijzigde rijen in de PR. Het label *Plek in de game* beschrijft de huidige schermen op basis van categorie en prioriteit. Pas die indeling in `sync.mjs` aan als nieuwe schermen beschikbaar komen.

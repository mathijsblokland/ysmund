# Illustraties voor Ysmund

**[Open de illustratiebibliotheek](https://mathijsblokland.github.io/ysmund/artwork/)** of ga direct naar [01 · Het laatste flakkeren](https://mathijsblokland.github.io/ysmund/artwork/#intro_beacon). Kies bij **Status** de optie **Met afbeelding**. Op mobiel open je de lijst via **Beelden**. Selecteer een miniatuur voor de opdracht, wissel tussen een lichte en donkere achtergrond of open het beeld op ware grootte. De adresbalk geeft de link naar de geselecteerde opdracht.

Gebruik online **Wijzig op GitHub** voor een statuswijziging. Bewerk de statuskolom van de juiste rij en open een PR naar `develop`. Je kunt de wijziging ook in ChatGPT doorgeven met het nummer van de illustratie. Na de merge bouwt GitHub Pages de pagina opnieuw uit de Markdown. Vernieuw de pagina na de publicatie. Er is geen lokale export nodig voor de online weergave.

De [basislijst](beeldproductie.md) en alle bestanden `artwork/nieuwe-beelden-*.md` vormen samen de productielijst. Kies **Aanvraag** voor één uitbreiding of **Zonder afbeelding** voor opdrachten zonder spelbeeld of gedeelde preview. Privébestanden en lokale zipbestanden tellen niet mee. De [masterprompt](masterprompt.md) bevat de stijl en vaste wereldregels. Het boek combineert deze bronnen. De illustratie zelf maak je in een gesprek met beeldgeneratie.

## Eén beeld van aanvraag tot spel

1. **Kies** bijvoorbeeld `intro_beacon.png`. Klik op *Zelfstandig* en *Kopieer prompt*. Plak de tekst in ChatGPT en voeg de goedgekeurde referenties toe. Staat de masterprompt al in het gesprek, gebruik dan *Kort*.
2. **Beoordeel** de eerste versie. Gebruik *Controleer beeld* om lokaal bestandsnaam, afmetingen, bestandsgrootte, transparantie en randen op twee achtergronden te controleren. Bekijk ook de uitsnede in de game, en controleer elke hand (zie *Controle voor goedkeuring* in de [basislijst](beeldproductie.md)). Bewaar het PNG-origineel privé met de exacte naam uit de lijst.
3. **Geef feedback of akkoord**. Bijvoorbeeld “Behoud de compositie, maak de vlam kleiner” of “Ik keur intro_beacon.png goed. Maak een beeld-PR naar develop.” Een gegenereerde versie wacht op jouw akkoord.
4. **Maak een aparte PR** op basis van de nieuwste `develop`. Neem alleen de gekozen spelversie in `images/` op. Koppel de ID in [data/images.js](../data/images.js) en werk de status in de productielijst bij. Neem het gewijzigde promptboek mee. Voeg de schermlocatie, bestandsgroottes en testuitkomsten toe aan de PR.
5. **Controleer de PR**. Voor het eerste beeld kies je een nieuw journaal en ga je twee keer verder naar *The Beacon of Ysmund*. Kijk vooral naar de vuurschaal en de haven bij 390 px breedte. Na de merge en een geslaagde Pages-build kun je het resultaat in de [testversie](https://mathijsblokland.github.io/ysmund/develop/) zien. De release op `main` volgt apart.

De repository is openbaar. De bibliotheek staat los van de game. Pages publiceert de opdrachten, inclusief mogelijke spoilers, met verwijzingen naar dezelfde beelden als de testversie. Het origineel en de spelversie mogen een andere extensie hebben. Bewaar ruwe generaties, externe voorbeeldbeelden en afgekeurde varianten buiten de repository.

### Voorbeelden vóór opname in de game

Alleen als een voorbeeld openbaar gedeeld mag worden, kun je in een PR `artwork/previews/<id>.webp` toevoegen bij **Gemaakt** of **Goedgekeurd**. De bibliotheek toont dit als voorbeeld. De game gebruikt het niet. Zodra de spelversie gekoppeld is, krijgt die voorrang. Verwijder dan de oude preview uit de werkmap. Een bestand dat al op GitHub heeft gestaan, blijft zichtbaar in de geschiedenis.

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

Gelukte beelden gaan altijd mee:

- Een beeld dat niet klopt of niet te lezen is, wordt overgeslagen en blijft in de inbox. De rest gaat door.
- Falen er tests, dan komt er toch een PR, als **concept**. In de tekst staat welke beelden erin zitten en welke tests falen. Merge hem pas als die zijn opgelost.

Gaat er iets anders mis voor de commit, dan zet het script alles terug en blijft de inbox staan. Zonder GitHub CLI wordt de branch wel gepusht. Het script toont dan de link om de PR zelf te openen.

Wil je eerst kijken zonder iets te veranderen? Met `npm run beelden:proef` komen de omgezette bestanden in `artwork/inbox/proef/`.

## PNG en WebP

Begin met een transparante PNG als origineel. Eventbeelden (`event_*`, 16:9) en plaatsbeelden voor de kaart (`place_*`, 1:1) zijn de uitzondering: die zijn dekkend en vullen het hele vlak, zonder getekende rand. Van een plaatsbeeld snijdt de game zelf een cirkel uit en tekent hij de gouden rand. De beeldimport slaat een event- of plaatsbeeld met transparantie over. Probeer voor de game eerst verliesvrije WebP. Vergelijk bij grote landschappen eventueel ook WebP met kwaliteit 90 en verliesvrije alpha. Vergelijk bij dezelfde afmetingen op lichte en donkere ondergrond, op ware grootte en in de app. Controleer sneeuw, fijne haren, mist en pigmentkorrel. Kies de kleinste versie die de illustratie goed weergeeft. Houd PNG aan als die kleiner is of de gewenste weergave beter bewaart.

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
| Te herzien | Een bestaande illustratie moet opnieuw worden gemaakt of aangepast. |
| Ter beoordeling | Er is een nieuwe versie om te beoordelen. De spelversie blijft actief. |
| Vervallen | De game gebruikt dit beeld niet meer. De opdracht blijft in de lijst staan, zodat de nummers kloppen. Maak hem niet meer. |

Zet in [herzieningen.md](herzieningen.md) een rij met de datum, de reden en wat er moet gebeuren. De bibliotheek toont dat boven de opdracht en in de lijst, met of het beeld nog vervangen moet worden. De beeldimport vult de datum van vervanging in. Lost een nieuw beeld de reden niet op, zet dan in die PR de datum terug op een streepje en de status op *Te herzien*.

### Een nieuwe versie vergelijken

Zet de status in de oorspronkelijke tabel op **Te herzien** en werk de opdracht bij. Zodra het voorstel gedeeld mag worden, voeg je het als `artwork/previews/<id>.webp` toe en kies je **Ter beoordeling**. Draai `node artwork/sync.mjs` en neem het promptboek mee in dezelfde PR. De bibliotheek toont dan beide versies. De teller **In de game** volgt de echte spelkoppelingen, ook tijdens een herziening.

Na akkoord kan de PNG via de normale beeldimport naar de game. Die zet de status weer op **In de game**. Verwijder dan de oude preview uit de repository. Bij afwijzing zet je de status terug op **Te herzien**.

### Optioneel offline werken

Open [promptboek.html](promptboek.html) vanuit de lokale projectmap. De illustraties worden uit de naastgelegen bestanden geladen. Een losse download bevat alleen het boek. Wijzigingen in deze offline versie blijven lokaal. Gebruik **Status exporteren** voor je van versie of apparaat wisselt. Geef het JSON-bestand aan de persoon of assistent die de PR maakt, of geef de bestandsnaam en nieuwe status door. De export bevat alleen statussen en een versiekenmerk. Er is geen toegangstoken of automatische push.

### Voor wie de PR maakt

Werk vanuit de projectmap met Node.js. Bewerk de bronbestanden in deze map. De tabel in het betreffende bronbestand bevat de status. De losse tekstblokken eronder bevatten de prompts. Behoud de kolommen, tekstblokken en verwijzingen naar eerdere nummers.

```sh
# Na handmatige wijzigingen in de Markdown
node artwork/sync.mjs

# Of om een lokale statusexport van dezelfde versie toe te passen
node artwork/sync.mjs --status ~/Downloads/Ysmund-status.json

# Controleer de bestanden voordat je ze commit
node artwork/sync.mjs --check
git diff -- artwork/
```

De Pages-workflow maakt met `node develop/artwork/sync.mjs --publish _site/artwork` een losse online editie met de actuele statussen en verwijzingen naar `../develop/images/`. Hiervoor wordt de bronmap niet gewijzigd. Houd bij wijzigingen ook het offline boek actueel met bovenstaande commando’s.

De synchronisatie vervangt alleen het gemarkeerde gegevensblok in `promptboek.html` en bij een import ook de statussen in de tabel. Een verouderde export wordt geweigerd. Vergelijk dan alleen de afgesproken wijzigingen met de actuele lijst. Controleer de gewijzigde rijen in de PR. Het label *Plek in de game* beschrijft de huidige schermen op basis van categorie en prioriteit. Pas die indeling in `sync.mjs` aan als nieuwe schermen beschikbaar komen.

## Nieuwe aanvragen per PR

1. Maak `artwork/nieuwe-beelden-<onderwerp>.md` met een korte naam zonder spaties. Gebruik het [receptenbestand](nieuwe-beelden-recepten.md) als voorbeeld. Nummer vanaf het hoogste nummer op develop plus één. Behoud per bestand dezelfde volgorde voor rijen en opdrachten.
2. Geef elke PNG een unieke naam. Gebruik eerdere nummers als referentie en noem hun bestandsnamen in de prompt. Pas een bestaande opdracht in het oorspronkelijke bestand aan.
3. Draai `node artwork/sync.mjs` en `node artwork/sync.mjs --check`. Commit het aanvraagbestand en het bijgewerkte promptboek samen. De website vindt de aanvragen automatisch. Je kunt een verwijzing toevoegen aan de basislijst.
4. Bewaar het bestand na de merge. De GitHub-link, statusimport en beeldimport gebruiken de oorspronkelijke tabel. Het app-icoon (148) vraagt een vierkante, dekkende PNG van minstens 512 px. De beeldimport maakt daar de drie maten in `icons/` van en geeft het icoon een nieuw versienummer, zodat Safari het oude niet vasthoudt.

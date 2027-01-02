# Ysmund · Campagneatelier

Start vanuit de projectmap met `npm run marketing`. Open de URL uit de terminal en kies de eerste dag. De server probeert vanaf 4178 maximaal 21 opeenvolgende poorten. Kies zelf een beginpoort met `MARKETING_PORT=4280 npm run marketing`. Gebruik steeds dezelfde poort om eerder opgeslagen browserbesluiten terug te zien. Bekijk de 20 Engelse concepten, keur er een goed en klik op **Simuleer 30 dagen**. Alleen goedgekeurde berichten verschijnen in het overzicht. Met **Herstel** zet je een beslissing terug naar concept. Stop met Ctrl+C.

De lokale server leest bij het starten het beeldregister en controleert de selectie uit campaign.mjs tegen de basislijst, alle nieuwe-beelden-*.md, rights.json, open herzieningen, de bestanden en bij gekoppelde scènes de art-verwijzingen in hoofdstuk 1. Herstart na bronwijzigingen en ververs de pagina. Nieuwe beelden komen pas in aanmerking na handmatige selectie en controle van de tekst op spoilers. De technische controle beoordeelt geen verhaalinhoud of beeldkwaliteit.

De browser onthoudt besluiten per startdatum en versie van tekst en beeld. Een andere browser heeft een eigen planning. Wissen van sitegegevens verwijdert de besluiten. Standaard zijn er geen externe verbindingen, publicaties of AI-aanroepen. De kaarten tonen bronbeelden. De editor laat de uiteindelijke export zien.

Gebruik `npm run marketing:simulate` voor de broncontrole zonder browserbesluiten en `node --test tests/marketing.test.js` voor de regressietests. De lokale server is alleen bedoeld voor loopback. De gamebuild bevat deze map niet.

## Roadmap

| Werk | Doel en controle |
| --- | --- |
| YMA-01 | Lokale pilot in deze PR. Controleer kalender, bronverwijzingen en beslissingen. |
| YMA-02 | Importeer ook aanvullende beeldlijsten met expliciete publicatierechten en spoilerniveau per beeld. |
| YMA-03 | Maak bewerkbare concepten en een wijzigingslog. Elke bewerking vereist nieuwe goedkeuring. |
| YMA-04 | Render 4:5 en 9:16 met Sharp en controleer uitsneden en leesbaarheid. |
| YMA-05 | Voeg optionele AI-teksten met bronvermelding, kostenlimiet en lokale terugval toe. |
| YMA-06 | Bouw een afzonderlijke wachtlijst met bevestiging, uitschrijven en campagneherkomst. |
| YMA-07 | Plaats het dashboard achter beheerlogin. Bewaar besluiten in Supabase zonder toegang tot spelersgegevens. |
| YMA-08 | Koppel een eigen professioneel Instagram-account via Meta. Controleer rechten en tokenverloop. |
| YMA-09 | Laat Cron goedgekeurde versies verwerken met pauzeknop, logboek en bescherming tegen dubbele publicaties. Test eerst zonder verzending. |
| YMA-10 | Controleer één expliciet vrijgegeven publicatie, verzamel statistieken en vergelijk websitebezoek per campagne. |
| YMA-11 | Voeg gameplayvideo’s en een afzonderlijke community-save toe na controle op spoilers. |

## YMA-02 · Beeldbibliotheek

Zoek lokaal op nummer, beeld-ID, bronbestand of reden en filter op soort en bruikbaarheid. De catalogus combineert productieopdrachten en geregistreerde beelden op ID. Daardoor kan het aantal afwijken van de registertelling. Ook geblokkeerde beelden zijn intern te bekijken. Open de bibliotheek alleen als je spoilers wilt zien.

Beheer de selectie in `marketing/rights.json` per beeld-ID. Een ontbrekende regel blokkeert gebruik. Voorbeeld voor een interne proef:

```json
{"intro_beacon": {"use":"pilot","spoiler":0}}
```

Gebruik `pilot` voor de interne campagne en reserveer `public` voor uitdrukkelijk vrijgegeven beelden. Alleen niveau 0 (geen spoilers) komt in aanmerking. Ontbrekende en hogere niveaus blokkeren de selectie. De 20 voorbeelden hebben alleen proefstatus. Een bruikbaar beeld wordt nooit automatisch aan de kalender toegevoegd. Ook bij `public` blijft de applicatie een lokale simulatie. Herstart de server en ververs de pagina na wijzigingen.

## YMA-03 t/m 05 · Test de editor

1. Kies een startdatum en open **Nieuw bericht** of kies een bruikbaar beeld in de bibliotheek. Elke startdatum heeft een eigen campagne in deze browser op deze poort.
2. Kies een illustratie, titel, publicatiedag binnen de 30 dagen en formaat. Controleer bij wisseling van beeld of de tekst nog past. **Tekstvoorstel** wisselt tussen lokale varianten en vervangt de tekst in het formulier.
3. Bekijk de uitsnede en download de PNG en de losse tekst. Het voorbeeld gebruikt de actuele formuliervelden, ook voordat je opslaat. De browser tekent het hele beeld op een achtergrond in 1080 × 1350 of 1080 × 1920. Lettertypen kunnen per apparaat verschillen. Gebruik de bestanden alleen voor interne beoordeling.
4. Sla op, keur goed en simuleer. Bewerk vervolgens het bericht en sla opnieuw op. De simulatie moet het bericht overslaan tot je opnieuw goedkeurt.
5. Open **Versiegeschiedenis** en kies een eerdere versie om die in het formulier te laden. Opslaan maakt een nieuwe versie. Per bericht blijven maximaal 20 versies bewaard. Sluiten zonder opslaan verwerpt formulierwijzigingen. Gebruik één tabblad tegelijk.

### Optionele tekstvariant via Ollama

Wie al een lokaal model in Ollama heeft kan op macOS starten met `MARKETING_MODEL=naam-van-je-lokale-model npm run marketing`. Gebruik de geïnstalleerde modelnaam. De knop **Lokale AI** stuurt de gecontroleerde campagnetekst en beschikbare kennisfeiten bij het beeld naar de lokale dienst op 127.0.0.1:11434 (zie YMA-14). Eén aanvraag tegelijk, maximaal 60 seconden. Er is geen betaalde API of automatische terugval naar een cloudmodel ingebouwd. Bij fouten blijft de tekst staan. Controleer gegenereerde inhoud altijd zelf.

## Volksportretten en Road Events

De vijf volksportretten gebruiken de uitsnede uit window.FACES. De eerste vier Road Events uit hoofdstuk 1 staan op dag 2, 9, 16 en 24. Het getal in de cirkel is het volgnummer binnen deze serie. De kaart toont de opening en optioneel de oorspronkelijke keuzetitels. Beschikbaarheid, kosten en uitkomsten hangen af van de spelsituatie en blijven buiten beeld. De schakelaar wijzigt alleen de illustratie. Pas de losse caption zelf aan als je daar ook keuzes wilt weglaten.

De browser laadt de lokale spellettertypen IM Fell English en Alegreya. De voorvertoningen en beide exportformaten gebruiken dezelfde tekenfunctie. Gebruik npm ci als de projectafhankelijkheden (waaronder acorn) nog ontbreken.

## Poster en campagne-export

Kies in de editor **Poster** of **Klassiek**. Beide voorbeelden volgen dezelfde titel, afbeelding en beeldverhouding. Met de schuifregelaar vergroot je het onderwerp in de poster. Controleer bij het inzoomen de bovenrand en oren. In het profielraster zie je een benadering van de uitsnede in drie kolommen, met de nieuwste feedpost eerst. Afgewezen en geblokkeerde berichten en Stories blijven daar buiten. De statusfilter blijft actief.

De nieuwe standaardstijl zet oude beoordelingen terug naar concept. Teksten en opgeslagen versies blijven in de browser. Bij **Goedgekeurd als ZIP** krijg je de goedgekeurde berichten van de gehele campagne, onafhankelijk van de filter. Elke map bevat een PNG en caption.txt. De export blijft een lokale proef. Er wordt niets gepubliceerd.

Road Events gebruiken altijd de spelkaart. Het atelier leest het frame en de keuzes uit renderEvent in js/engine.js en de bijbehorende CSS uit index.html. De illustratie, titel en keuzeteksten worden zonder spelersgegevens ingevuld. Het volgnummer is het nummer in deze serie. De spelerafhankelijke chips, HUD en navigatie ontbreken in de export. De stijlvergelijking en zoom gelden alleen voor andere berichten.

## Maandplanning en 90 dagen vooruitkijken

Kies eerst de startdatum. **Genereer 30 dagen** maakt telkens een apart plan. De voorbeeldcampagne en bestaande plannen blijven via de keuzelijst bij die startdatum bereikbaar. Gebruik dezelfde browser en poort. De planner onthoudt instellingen, concepten en beslissingen in lokale browseropslag.

- Standaard vier berichten per week, omgerekend naar 17 in 30 dagen. Elke derde plaats is een Story. Onderwerpen, frequentie en herhaaltermijn zijn instelbaar.
- De planner kiest uit de 30 gecontroleerde bronberichten met hun eigen beelden. Ontbrekende beelden en open herzieningen vallen af. Per plan komt elk beeld maximaal één keer voor. Bij onvoldoende aanbod blijven plaatsen open. Nieuwe plannen wisselen de volgorde.
- De Engelse basisteksten krijgen hashtags per onderwerp. Bij een ingesteld MARKETING_MODEL kun je een maximumaantal lokale herschrijvingen kiezen. Mislukte aanvragen behouden de lokale tekst. Controleer feiten, spoilers en formulering voor goedkeuring.
- De kalender toont de 30 dagen vanaf de startdatum of één week tegelijk. Klik om een datum te bewerken of sleep naar een dag. Meerdere berichten op één dag zijn toegestaan. Een wijziging vraagt nieuwe goedkeuring.
- De historie begint bij ZIP-exports vanaf deze versie. De planner meet de afstand tot de geplande datum van elk geëxporteerd beeld, ook in andere campagnes. Losse PNG’s worden niet meegeteld. Een export zegt niets over echte Instagram-publicatie.
- **Test 90 dagen** berekent drie opeenvolgende perioden, inclusief de onderlinge herhaaltermijn. De prognose slaat geen berichten op en gebruikt geen AI. De bestaande simulatie controleert de goedgekeurde selectie van het geopende plan. Beide verzenden niets.

## Agentcontrole en carrousels

De voorbeeldcampagne blijft 20 berichten bevatten. De generator heeft daarnaast zes Road Events en vier klassen als reserve. Alle tien extra beelden zijn alleen vrijgegeven voor de interne proef. Het atelier leest van Road Events uit hoofdstuk 1 alleen de introductie en de standaardkeuzes. Vervangende opties met `instead` horen bij specifieke inventarissen. Het atelier laat deze opties en alle uitkomsten weg.

Voor andere afbeeldingen uit het register kun je in `marketing/rights.json` naast `use` en `spoiler` een gecontroleerde Engelse `title` (maximaal 52 tekens) en `caption` (maximaal 1900 tekens) opnemen. Herstart daarna het atelier. Ontbrekende beelden, open herzieningen, niet-vrijgegeven bronnen en onbekende spoilers blijven geblokkeerd.

- **Agentcontrole** toont het aanbod en aandachtspunten. Open bij een bericht **Waarom dit bericht?** voor de bron, variatie en het aantal kandidaten bij de oorspronkelijke selectie.
- Datumbotsingen, herhaald beeld, dezelfde tekst zonder hashtags, lange titels en mogelijke releaseclaims zijn waarschuwingen. Deze controle beoordeelt geen beeldkwaliteit of feitelijke juistheid. Vergelijk de inhoud altijd met de bron.
- De planner probeert per periode één feedcarrousel met drie verschillende klassen of volkeren te maken. Hij reserveert de beelden alleen bij voldoende aanbod. Uitzetten kan onder de planninginstellingen. De vaste reeks is zichtbaar op de kaart. De editor toont het omslagbeeld. De ZIP bevat drie genummerde PNG’s en één caption. De herhaaltermijn geldt voor elk beeld apart.
- De selectie gebruikt vaste regels. Het optionele lokale taalmodel selecteert alleen feiten voor afzonderlijke captions (zie YMA-14). Carrousels hebben een gezamenlijke tekst. Handmatige goedkeuring blijft nodig.

## YMA-12 · Brongebonden kennisbank

Open **Kennisbank** in het atelier. Zoek bijvoorbeeld op `Rurik`, `Hvitmark`, `handcart`, `Greta` of op een bronbestand. Filter op personage, locatie, item, volk, klasse of andere categorieën. Iedere regel toont een gecontroleerd Engels feit, een relatie en de exacte bestand-/veldverwijzing.

De eerste versie bevat 27 expliciet beoordeelde feiten en 35 entiteiten uit `data/intro-en.js`, `data/rules.js`, `data/caravan.js` en de twee openingsverhalen. `marketing/knowledge.mjs` leest alleen de aangegeven literals via Acorn; gamecode wordt nooit uitgevoerd. Er wordt geen verhaalbestand integraal naar het model gestuurd. De vingerafdruk van de volledige geselecteerde literal en de verwachte bewijswaarde moeten overeenkomen. Een ontbrekende/gewijzigde bron of een niet meer bruikbaar beeld laat het bijbehorende feit weg. Nieuwe feiten moeten eerst bewust worden toegevoegd en beoordeeld; het is geen automatische import van alle lore. Gebruik alleen spoilerveilige feiten en koppel ze aan proefbeelden die de bestaande rechtencontrole doorstaan. Werk de `reviewedDigests` uitsluitend bij na inhoudelijke controle van de betreffende literal; wijzig desnoods tegelijk de samenvatting en relaties. Na een bronwijziging moeten betrokken gegenereerde teksten opnieuw worden beoordeeld en opgeslagen voordat goedkeuring mogelijk is. De kennisbank bevat geen verborgen vertakkingen, flags, effecten of uitkomsten.

## YMA-13 · Narratieve campagne

Kies in **Planning en tekstinstellingen** een verhaallijn:

- **The Journey North**: aankomst, haven, reizigers en de weg.
- **Peoples of the North**: volkeren, klassen, het stadsleven en keuzes onderweg.
- **Beyond the Harbour**: voorbereiding, natuur, ontmoetingen en mysteries.
- **Afwisselend**: de oorspronkelijke planner (standaard, ook voor bestaande instellingen).

Elke verhaallijn heeft vier redactionele fases. De planner geeft prioriteit aan beelden binnen de actuele fase, benut waar mogelijk relaties met het vorige bericht en bewaakt de bestaande rechten, onderwerpfilters, herhaaltermijn en carrouselreserveringen. Is geen fasebeeld beschikbaar, dan volgt een gemarkeerde uitwijkpost of een open plaats. Fases zijn een marketingvolgorde, niet de speelvolgorde. Bij grotere frequenties of strenge filters kan een fase dus gedeeltelijk gevuld zijn. **Test 90 dagen** is ook met een verhaallijn een prognose zonder opslag of modelaanroepen. De campagne en motivatie blijven in dezelfde browser opgeslagen. Keuzes zijn reproduceerbaar met dezelfde invoer.

## YMA-14 · Gecontroleerde contentagent

Bij narratieve campagnes kan de gratis lokale planner een caption samenstellen uit een gecontroleerd kennisfeit en een vraag. Ook **Tekstvoorstel** wisselt in de editor tussen de oorspronkelijke brontekst en dergelijke feitencomposities. De optionele Ollama-koppeling werkt nu anders dan de eerdere vrije herschrijffunctie: het model kiest maximaal twee beoordeelde feiten en een vraag uit een JSON-selectie. De server vormt de tekst zelf; vrije modeltekst, onbekende feit-ID's, dubbele ID's en ongeldige vragen worden verworpen. Alleen captions met beschikbare kennisfeiten komen in aanmerking voor modelaanroepen; Road Events behouden hun brontekst/keuzes en carrousels hun gezamenlijke tekst. Bij een fout blijft de bestaande lokale variant behouden. Er is geen cloudmodel of betaalde API.

Agentcontrole toont het bruikbare aanbod, kennisfeiten, narratieve dekking, lokale composities, opgeslagen modelbeslissingen en terugval, en door Ollama gemelde input-/outputtokens. De cijfers hebben betrekking op de huidige opgeslagen berichten, niet op een complete historische modelboekhouding. Lokale stroomkosten worden niet gemeten. Bij iedere post staan bronverwijzingen en geselecteerde feit-ID's. Handmatige wijzigingen en langere captions/sterk ingezoomde portretten geven waar van toepassing extra aandachtspunten; daadwerkelijke beeldkwaliteit, leesbaarheid en vrije handmatige tekst blijven menselijke beoordeling. De afbeeldingen, kaartframes, PNG-/ZIP-export en goedkeuringsflow zijn ongewijzigd. Logo en publicatie vallen buiten deze fase.

### Testen

Na `npm ci`: `node --test tests/marketing*.test.js`. Probeer in het atelier achtereenvolgens kennis zoeken, een 90-dagenprognose, een nieuwe narratieve campagne genereren, een Road Event bewerken/PNG opslaan en goedgekeurde berichten als ZIP exporteren. Schakel desgewenst een lokaal model in met `MARKETING_MODEL=<modelnaam> npm run marketing` en stel een limiet in; controleer de token- en terugvaltelling. Gebruik nooit de simulatie als bewijs van publicatie.

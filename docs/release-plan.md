# Ysmund uitbrengen: plan en besluiten

Hier leggen we vast hoe Ysmund een app wordt, met accounts, betalingen en een plek in de winkels. Wat er al klaarstaat, zie je in hoofdstuk 8.

- **Besloten** staat in het besluitenlog. Alles daarbuiten is een voorstel of een open vraag.
- Laatst bijgewerkt: 28 december 2026. Prijzen en winkelregels veranderen; controleer ze opnieuw vlak voor een stap waarvoor je betaalt.

## 1. Besluitenlog

| Datum | Besluit | Waarom |
|---|---|---|
| 29-12-2026 | Zonder account 1 held, met account 3. Het maximum geldt per account; extra plekken kunnen later te koop zijn | Een reden om in te loggen, en geen pay to win. Heldenplekken verkopen kan alleen als de grens niet te omzeilen is |
| 29-12-2026 | Na verwijderen blijven alleen anonieme, afgeronde cijfers over. Namen van helden zien we alleen vanaf vijf spelers | Juist een weggegooide held vertelt waar het spel niet leuk was. Laten nakijken voor de winkelversie |
| 28-12-2026 | Cijfers zonder account staan standaard aan, met een duidelijke melding en een uitknop | Met een vraag vooraf missen we te veel spelers. Laten nakijken voor de winkelversie, ook voor kinderen |
| 28-12-2026 | Accounts en back-up komen bij Supabase, met de servers in de EU | Inloggen zit er kant-en-klaar in. Cloudflare is goedkoper, maar dan zijn we zelf verantwoordelijk voor het inloggen |
| 28-12-2026 | De mail met de inlogcode gaat via Cloudflare | Het domein staat er al. Gratis naar eigen, bevestigde adressen; naar andere mensen $5 per maand, met 3.000 mails erbij |
| 27-12-2026 | Pushberichten komen later: na het betaalde Apple-account, maar voor de eerste winkelversie | Testen op iPhone kan alleen met dat account, en een live update kan push niet meer toevoegen |
| 27-12-2026 | De eerste release heet 0.1.0 | Er was nog geen echte release; het nummer daarvoor was verzonnen |
| 27-12-2026 | Het domein wordt `ysmund.app`, met `play.` voor de release en `test.` voor de testversie | Vaste adressen voordat we met testers delen, want saves horen bij een adres |
| 27-12-2026 | De game komt op Cloudflare, zonder Docker | Het zijn losse bestanden. Gratis, ook als we gaan verkopen, en de repo kan dan privé worden |
| 27-12-2026 | Elke merge naar `main` is een release met een versienummer en een tag | We weten welke versie iemand speelt en kunnen terug naar een oudere. Straks gaat dezelfde release ook als live update naar de app |
| 27-12-2026 | Kleine updates komen in de app zelf (live updates), grote via de winkel | Een typefout of bug oplossen zonder een nieuwe release |
| 27-12-2026 | Trillen, geluid en meldingen zitten al in versie 1 van de app | Een live update kan geen nieuwe native functies toevoegen |
| 27-12-2026 | Het spel bewaart altijd eerst op de telefoon; de database is een back-up | Offline spelen moet kunnen zonder voortgang te verliezen |
| 27-12-2026 | Er komt een database, ook om te zien hoe mensen spelen | Zonder tellingen weten we niet waar mensen afhaken |
| 24-12-2026 | We beginnen klein: eerst meten en testen, dan pas verkopen | Geen kosten maken voordat we weten of mensen door willen spelen |
| 24-12-2026 | Betalen per seizoen (een aantal hoofdstukken), niet €4,99 voor het hele spel | Past bij een verhaal, en elk nieuw seizoen is iets nieuws om te verkopen |
| 24-12-2026 | Een seizoen kost €1,99 of €2,99 (keuze volgt, zie open vragen) | Voelt goed voor de speler |
| 24-12-2026 | Nooit pay to win | Zie de regel in hoofdstuk 3 |
| 29-12-2026 | Elke update is voorlopig een kleine release: alleen het laatste cijfer gaat omhoog | We zijn nog in ontwikkeling |
| 29-12-2026 | Cloudflare Turnstile controleert of een mens om een inlogcode vraagt | We mailen nu naar iedereen, en een robot kan daar misbruik van maken |
| 29-12-2026 | Elke nacht een versleutelde backup bij Cloudflare R2, 30 dagen bewaard, en een knop om terug te zetten | Het gratis plan van Supabase maakt geen backups |
| 29-12-2026 | Geen tweede database (Cloudflare D1) | Alles staat al in Supabase |
| 30-12-2026 | Het Apple-account voor de winkel is `apple@ysmund.app`, los van het privé-account | Zo blijft het spel gescheiden en is het later over te dragen |
| 30-12-2026 | Inloggen met Apple komt alleen in de iPhone-app; web en Android houden e-mail | Op het web vraagt Apple elk half jaar een nieuwe sleutel. Vergeet je die, dan kan niemand meer inloggen |
| 30-12-2026 | Het app-ID wordt `app.ysmund.beacon` | `app.ysmund.game` zit vast aan het gratis team van Xcode, en er stond nog niets in de winkels |

Nieuw besluit? Zet het bovenaan in deze tabel en haal de vraag weg uit hoofdstuk 2.

## 2. Open vragen

| Vraag | Voorstel | Nodig voor |
|---|---|---|
| €1,99 of €2,99 per seizoen? | Vraag het de testers in fase 1 | Fase 4 |
| Wat is gratis? | Hoofdstuk 1 en een klein stuk open wereld | Fase 4 |
| Wat zit in seizoen 1? | Hoofdstuk 2 en 3 en de hele open wereld | Fase 4 |
| Voor welke leeftijd is het spel? | 12+, met de herbergspellen aangepast (hoofdstuk 7) | Fase 1 |
| Mogen we de plaatjes verkopen? | De voorwaarden nalezen van alles waarmee ze gemaakt zijn (onder andere ChatGPT) | Fase 2 |
| Wordt de repo privé, en waar staat het spel dan online? | Privé, ruim voor de verkoop (hoofdstuk 6) | Fase 2 |
| Wie is de verkoper, en welk adres en telefoonnummer komen in de winkel? | Een postbus en een apart nummer | Fase 5 |
| Vanaf welke leeftijd mag je een account maken? | Vanaf 16 jaar, want daaronder moet een ouder toestemming geven. Jongere spelers spelen zonder account; hun helden staan alleen op hun telefoon. Laten nakijken voor de winkelversie | Fase 3 |
| Komt het verhaal ook in de database? | Nee: het spel moet offline werken, en verhaal en versie moeten bij elkaar passen. Wel het verhaal losmaken van de code, met een proef voor hoofdstuk 4 | Hoofdstuk 4 |
| Welke dienst voor live updates? | Capgo of Capawesome, of zelf hosten; pas kiezen als de app er komt | Fase 5 |
| Wat wordt de vaste naam (app-ID) van de app in de winkels? | `app.ysmund.beacon`, afgeleid van het domein. Na de eerste upload kan dit nooit meer veranderen | Fase 5 |
| Is de naam Ysmund vrij? | Zoeken in beide winkels en het merkenregister | Fase 5 |

## 3. Wat we verkopen

**De regel tegen pay to win:** geld koopt verhaal, ruimte of uiterlijk. Nooit kronen, items, punten, kaarten, betere kansen of tijd.

| Wat | Prijs (voorstel) | Opmerking |
|---|---|---|
| Hoofdstuk 1 en een stukje open wereld | Gratis | Lang genoeg om je held te leren kennen |
| Seizoen 1 | €1,99 of €2,99 | Eenmalig, voor altijd |
| Volgende seizoenen | Zelfde prijs | Pas aankondigen als ze bijna af zijn |
| Extra character slots | Nog te bepalen | De 3 slots van nu blijven gratis |
| De Guild (idee) | Nog te bepalen | Eén uitbreiding, zonder losse aankopen erin |

**Idee: de Guild.** Je sticht een eigen gilde, bouwt een herberg, trekt reizigers aan en verdient reputatie. Aandachtspunten:

- Laat de Guild geen berg kronen of sterke items opleveren. Zodra spelers kunnen ruilen, is dat alsnog pay to win.
- Straf niemand die een dag niet speelt. Dat is vriendelijker, en het verhoogt anders ook de leeftijdskeuring naar 12.

**Niet doen:** reclame, loot boxes of andere betaalde verrassingen, aftelklokken bij aanbiedingen, abonnementen.

## 4. Geld

### Vaste kosten

| Wat | Kosten | Vanaf |
|---|---|---|
| Google Play | $25, eenmalig | Fase 5 |
| Apple | $99 per jaar | Fase 5 |
| Supabase (accounts en database) | Gratis, of $25 per maand | Fase 3 |
| Cloudflare (inlogcodes mailen naar andere mensen) | $5 per maand | Fase 3 |

De gratis versie van Supabase kan 50.000 spelers per maand aan, maar gaat na een week zonder gebruik op pauze. Voor een spel dat verkocht wordt is de betaalde versie dus nodig.

### Wat je per verkoop overhoudt

Gerekend met 21% btw en 15% voor de winkel. Apple rekent 15% als je meedoet aan het Small Business Program. Google rekent in Europa 10%, plus 5% voor het betaalsysteem.

| Prijs | Jij houdt over | Verkopen om €400 per jaar te dekken | Alleen Apple (ongeveer €90) |
|---|---|---|---|
| €1,99 | €1,40 | 286 | 64 |
| €2,99 | €2,10 | 190 | 43 |

Dit is voor belasting. Reken op zakgeld en niet op een inkomen: gevonden worden is moeilijker dan bouwen.

## 5. Fasen

Elke fase begint pas als de vorige goed genoeg was.

### Fase 1. Meten en testen (gratis)

- Anonieme tellingen, zonder account (hoofdstuk 6).
- Een kort feedbackscherm na hoofdstuk 1, met drie vragen: hoe vond je het, wil je door, en wat zou je ervoor betalen?
- 10 tot 20 mensen laten spelen via de link.
- De saves kunnen bewaren als bestand, zodat niemand zijn held kwijtraakt.

**Door naar fase 2 als** minstens de helft van de testers hoofdstuk 1 uitspeelt, en minstens een kwart van die groep wil betalen. (Dit is een eerste schatting; pas hem aan als het niet past.)

### Fase 2. Klaarmaken

- Plaatjes verkleinen bij het publiceren. De originelen in de repo blijven zoals ze zijn. Het spel was op 27 december 118 MB, bijna alles plaatjes. Eerst op een telefoon bekijken of je het verschil ziet.
- De lettertypes in het spel zelf zetten. Nu komen ze van Google: dat werkt niet altijd offline, en Google ziet dan het IP-adres van de speler.
- Repo privé, en alleen het gratis deel openbaar online.
- Rechten op de plaatjes uitzoeken.

### Fase 3. Accounts en back-up

- Een account is altijd vrijwillig. Zonder account speel je gewoon door.
- Inloggen met een code per e-mail, zonder wachtwoord.
- Opslaan: e-mailadres, saves en later wat je gekocht hebt. Meer niet.
- Je account en al je gegevens kunnen verwijderen in de app zelf. Apple eist dit.
- Bij twee verschillende saves kiest de speler zelf welke blijft.

### Fase 4. Betalen

- Seizoen 1 te koop via het betaalsysteem van de winkel. Koop je op een iPhone, dan regelt Apple de betaling.
- Een knop om aankopen terug te zetten op een nieuwe telefoon.
- Het betaalde deel wordt pas gedownload na aankoop. Anders zit het al in het gratis spel en is het zo te openen.
- De server controleert de aankoop, niet de telefoon.

### Fase 5. De winkels

Eerst Google Play, want dat is goedkoper en minder streng.

- Een app-schil om het spel dat er al is, met Capacitor. Het spel hoeft niet opnieuw gebouwd te worden.
- **Google:** een nieuw persoonlijk account heeft eerst 12 testers nodig, die 14 dagen achter elkaar meedoen. De testers uit fase 1 kunnen dit zijn.
- **Apple:** keurt apps af die aanvoelen als een verpakte website. Zorg dat het spel helemaal offline werkt, geen browser laat zien en trilling en meldingen van de telefoon zelf gebruikt.
- Winkelpagina: icoon, schermafbeeldingen, korte tekst, leeftijdskeuring, privacyverklaring.

### Later. Vrienden en ruilen

Pas als er genoeg leuke items te maken zijn. De server moet dan bijhouden wie wat bezit, want een save op je telefoon kun je zelf aanpassen. Klein beginnen: een vriendencode, en een karavaan die één gemaakt item naar een vriend brengt. Geen vrije chat.

## 6. Techniek en gegevens

### Wat we meten

| Moment | Vraag die het beantwoordt |
|---|---|
| Spel gestart, held gemaakt | Haken mensen al af bij het begin? |
| Elk deel van hoofdstuk 1 gehaald | Waar stoppen ze? |
| Verloren gevecht, en welk gevecht | Is iets te moeilijk? |
| Einde hoofdstuk 1, 2 en 3 | Hoeveel spelen door? |
| Terug na 1 dag en na 7 dagen | Is het leuk genoeg om terug te komen? |

Geen naam, geen e-mail, geen locatie en geen advertentie-ID. De naam van de held sturen we ook niet mee, want daar vullen mensen hun eigen naam in. Voor "terug na 7 dagen" onthoudt de telefoon zelf de startdatum en stuurt alleen "dag 7", zodat we geen spelers hoeven te volgen. Het spel vertelt het bij de eerste held, en je zet het uit in het menu. Dan blijven alleen afgeronde cijfers over die niemand aan een speler kan koppelen. Dat geldt ook als iemand een held of een account verwijdert.

### Hoe het in elkaar zit

| Onderdeel | Taak |
|---|---|
| De telefoon | Het hele spel, en als eerste opslaan. Werkt ook offline |
| Cloudflare | Het spel op `play.ysmund.app` en `test.ysmund.app` |
| GitHub Pages | Zoals nu, tot iedereen verhuisd is |
| Supabase | Later: tellingen, account en back-up. Een eigen server is niet nodig |
| Kleine functies bij Supabase | Later: aankopen controleren en ruilen. Dat mag nooit op de telefoon gebeuren |

- **GitHub Pages** mag niet gebruikt worden om een online bedrijf of winkel te draaien, en rekent op hooguit 100 GB verkeer per maand. Voor de verkoop verhuist de webversie dus. Een privé-repo met Pages vraagt een betaald GitHub-account.
- **Openbare repo:** iedereen kan nu het hele spel gratis spelen en alle code, plaatjes en ook dit plan bekijken. Wat al gekopieerd is, halen we niet terug.
- **Sleutels:** de openbare sleutel van Supabase mag in het spel staan, als per tabel geregeld is wie wat mag zien. De geheime sleutel en wachtwoorden komen nooit in de repo.

### Offline spelen en weer online komen

1. Het spel bewaart elke stap op de telefoon.
2. Is er internet, dan gaat de nieuwste save naar de database. Tussenstappen hoeven niet mee.
3. Elke held heeft een eigen nummer, op elk toestel hetzelfde. Elke save heeft een volgnummer. Is er op een ander apparaat ook verder gespeeld, dan kiest de speler zelf: "level 7, dag 41" of "level 6, dag 38". De andere blijft als reserve bewaard. We voegen nooit twee saves samen.
4. Ruilen en kopen kan alleen online. Anders kan iemand hetzelfde item twee keer weggeven.

**Saves horen bij een webadres.** Verhuist het spel of stapt iemand over op de app, dan gaan ze niet vanzelf mee. Daarom is een save als bestand de eerste stap.

### Live updates

| Zonder nieuwe release | Wel een nieuwe release |
|---|---|
| Teksten, plaatjes, bugfixes, balans | Een nieuwe native functie of plugin |
| Kleine verhalen en gebeurtenissen | Icoon, naam of rechten van de app |
| | Betalen, en een nieuw betaald seizoen |

- De speler speelt meteen met de versie op de telefoon. De nieuwe versie komt op de achtergrond en start de volgende keer. Start die niet goed op, dan gaat de app terug naar de vorige.
- Apple staat dit toe zolang de app hetzelfde soort app blijft.
- Een update gaat eerst naar een testgroep en daarna pas naar iedereen.
- Alleen gewijzigde plaatjes downloaden, niet alles opnieuw.
- **Versies:** zolang we in ontwikkeling zijn, krijgt elke update alleen een hoger laatste cijfer (0.1.3, 0.1.4). 1.0.0 is de eerste release in de winkels. Hoe je een release maakt, staat in de README.
- **Saves:** een nieuwe versie leest oude saves altijd. Een oude versie mag een nieuwere save nooit weggooien.
- De plugin hiervoor moet in de app zitten **voor** de eerste release in de winkel.

### Pushberichten (later)

De herinnering die er nu in zit, plant de telefoon zelf, zonder server. Een pushbericht stuur je zelf naar alle spelers.

- **Wanneer:** zodra het Apple-account van $99 er is, en voor de eerste versie in de winkels.
- **Versturen:** bijvoorbeeld met Firebase Cloud Messaging. Gratis, voor iPhone en Android, en je typt het bericht in een webpagina.
- **Waarvoor:** spaarzaam, bijvoorbeeld een nieuw hoofdstuk of seizoen. Nooit om iemand die een dag niet speelt terug te halen.
- **Privacy:** de speler geeft eerst toestemming en kan het in het menu weer uitzetten. Het adres waarop een telefoon berichten krijgt, hoort in de privacyverklaring.

## 7. Regels om rekening mee te houden

Dit is geen juridisch of fiscaal advies. Vraag het na bij de instanties die erbij staan.

- **Leeftijdskeuring (let op):** spellen die gokken nabootsen krijgen in Europa PEGI 18; met alleen een gokthema is het sinds 2026 PEGI 12. Onze herbergspellen (Dragon's Dice, Goblin's Eye, de drinkwedstrijd) gaan om een inzet in kronen. Het is niet zeker welke van de twee het wordt; vooral Dragon's Dice lijkt op een casinospel. Mogelijke oplossing: om eer of een prijs spelen in plaats van om een inzet. De drinkwedstrijd telt misschien ook mee vanwege alcohol. De vragenlijst van de winkel geeft de uitslag.
- **Kinderen:** voor gegevens van spelers onder de 16 is toestemming van een ouder nodig. Dat is een extra reden om zo weinig mogelijk op te slaan.
- **Jouw gegevens in de winkel:** wie in de EU als handelaar verkoopt, staat bij Apple met adres (of postbus), telefoonnummer en e-mailadres op de winkelpagina. Regel dit dus vóór fase 5.
- **KVK en belasting:** KVK en de Belastingdienst bepalen elk op hun eigen manier of je ondernemer bent. Ook zonder inschrijving geef je inkomsten op. Voor kleine ondernemers (tot €20.000 omzet per jaar) is er een btw-regeling, de KOR. Vraag ook na wie de btw afdraagt bij verkoop via de winkels.
- **Privacyverklaring:** nodig vanaf fase 1, zodra we iets meten.

## 8. Waar we staan

Elke stap is een eigen PR.

| Stap | Wat | Stand |
|---|---|---|
| 1 | Save als bestand bewaren en terugzetten | Klaar, in 0.1.0 |
| 2 | Kleinere plaatjes bij het publiceren, niet onnodig opnieuw ophalen, eigen lettertypes | Klaar, in 0.1.0 |
| 3 | Eén laag voor opslaan, trillen, geluid en meldingen | Klaar, in 0.1.0 |
| 4 | De app-schil voor iPhone en Android | Klaar: draait op een echte iPhone, met trillen, geluid en meldingen |
| 4b | Releases met een versienummer, en een test dat oude saves blijven werken | Klaar, in 0.1.0 |
| 4c | Publiceren op `play.ysmund.app` en `test.ysmund.app` | Klaar, beide adressen staan online |
| 5 | Tellingen, met een melding, een uitknop en een korte privacyverklaring | Gebouwd (7g en 7h); de privacyverklaring nog niet |
| 6 | Feedbackscherm na hoofdstuk 1, en testers uitnodigen | Nog niet begonnen |
| 7a | Elke held een eigen nummer | Klaar, in 0.1.3 |
| 7b | Tabellen en beveiliging voor accounts en saves, met tests | Gebouwd; nog op Supabase zetten |
| 7c | Inloggen met een code per mail, uitloggen en account verwijderen | Gebouwd; gaat aan zodra het adres in `data/online.js` staat |
| 7d | Automatisch opslaan en ophalen, kiezen tussen twee saves, en eerdere saves terughalen | Gebouwd; tegelijk met 7c |
| 7g | Het logboek: cijfers over accounts, helden en het verhaal | Gebouwd, met voorbeeldcijfers tot de database er is |
| 7h | Cijfers over helden zonder account, met een melding en een uitknop | Gebouwd; de nieuwe tabel nog naar Supabase sturen |
| 7i | Anonieme cijfers bewaren, heldcode om te helpen, en populaire namen | Gebouwd; de wijziging nog naar Supabase sturen |
| 7j | Fouten in het spel naar het logboek, zonder wie het was | Gebouwd; de wijziging nog naar Supabase sturen |
| 7e | *Log in met Apple* in de iPhone-app | Gebouwd; nog te doen: testen op een iPhone, en een eigen e-mailadres kunnen toevoegen |
| 7f | Privacyverklaring met naam en contactadres | Gebouwd: `data/privacy-en.js`, in het menu en op `/privacy`. Verandert wat het spel bewaart, pas die tekst dan ook aan |
| 8 | Live updates in de app | Wacht op de keuze van een dienst |
| 9 | Pushberichten | Later, na het Apple-account |

**Nog van jou nodig:** de leeftijd kiezen (die bepaalt wat er met de herbergspellen gebeurt), en het betaalde plan van Cloudflare zodra andere mensen een account mogen maken.

## Bronnen (bekeken op 24 en 27 december 2026)

- Google: [kosten per verkoop](https://support.google.com/googleplay/android-developer/answer/112622), [uitleg nieuwe tarieven](https://www.ghacks.net/2026/06/25/google-play-billing-choice-program-goes-live-june-30-with-lower-developer-fees-and-third-party-billing/), [accountkosten en testregel](https://magora-systems.com/google-play-developer-account-cost/)
- Apple: [tarieven in de EU](https://www.macrumors.com/2026/08/18/eu-app-store-fee-change/), [account verwijderen](https://developer.apple.com/support/offering-account-deletion-in-your-app), [gegevens van handelaren](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-eu-digital-services-act-compliance-information)
- [Supabase: prijzen](https://supabase.com/pricing.md)
- PEGI: [nieuwe regels vanaf juni 2026](https://www.gtlaw.com/en/insights/2026/3/pegi-updates-eu-video-game-age-rating-system), [gokken](https://en.wikipedia.org/wiki/PEGI) (via Wikipedia; nog nakijken bij PEGI zelf)
- [Rijksoverheid: gegevens van kinderen](https://www.rijksoverheid.nl/themas/recht-veiligheid-en-defensie/veilige-online-leefomgeving/online-veiligheid-van-kinderen)
- [Ondernemersplein: wanneer ben je ondernemer](https://ondernemersplein.overheid.nl/bedrijf-starten/inschrijven-bij-kvk/wanneer-bent-u-ondernemer/)
- GitHub Pages: [grenzen en gebruik](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits)
- Supabase: [openbare en geheime sleutels](https://supabase.com/docs/guides/api/api-keys)
- Live updates: [wat de winkels toestaan](https://bitrise.io/blog/post/what-app-stores-allow-with-ota-updates-apple-and-google-policy-explained), [vergelijking van diensten](https://capawesome.io/blog/best-ota-update-tools-for-capacitor/) (geschreven door een van de aanbieders)
- Pushberichten: [Capacitor en Firebase](https://capacitorjs.com/docs/guides/push-notifications-firebase)

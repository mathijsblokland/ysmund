# Ysmund · openstaande spelproblemen

Gebruik de vakjes voor de voortgang. Vink een probleem pas af na een hertest of een expliciet ontwerpbesluit. Noteer de commit, seed, uitkomst en eventuele resterende risico’s bij de hertest. Laat de oorspronkelijke waarneming staan.

De nulmeting is `night-1798258370796` op commit `2cdec1d`, game `808d96b6e954`, agent `f780d8a9205b`, Node 26.13.0. De 5.213 simulaties omvatten zowel training als evaluatie. De aantallen zeggen iets over de agents in deze meting. Menselijke spelers kunnen andere keuzes maken.

## BAL-01 · Armworstelen en slapen levert herhaalbaar goud op

**Status** Reproduceerbaar. De ontwerpvraag is hoeveel winst deze activiteit mag opleveren.

- [x] Het patroon teruggevonden bij twee verschillende speelstijlen.
- [x] Beslis of de smid een budget, veranderende moeilijkheid of afnemende beloning moet krijgen. **Besluit (1 januari 2027): niet nodig.** Het is al begrensd (drie keer per week, de inzet verdubbelt) en levert hooguit zo'n 35 kronen per week op. Het probleem was dat hoofdstuk 1 eindeloos kon duren, en dat is opgelost bij BAL-02.
- [ ] Test een sterke en een zwakke held gedurende minstens drie speelweken met winst én verlies. Vervalt: hoofdstuk 1 duurt nu hooguit 15 dagen vóór het feest.
- [x] Controleer of een gewone speler de activiteit nog zinvol kan uitvoeren. Ja, het blijft een kleine gok in de Kettle.
- [x] Sluit af na hertest. Gesloten via BAL-02.

| Taak | Seed | Armworstelpogingen | Bed gehuurd | Eindgoud | Dag |
| --- | ---: | ---: | ---: | ---: | ---: |
| farmer-2-68 | 88014 | 57 | 131 | 480 | 132 |
| hasty-1-17 | 75009 | 57 | 131 | 377 | 134 |

Open de Frozen Kettle en speel tegen de smid voor 10, 20 en 40 kronen. Huur zeven nachten een bed voor telkens 5 kronen. Speel opnieuw. De wachttijd werkt. Drie overwinningen leveren na de overnachtingen 35 kronen op. Verliezen verminderen de opbrengst. Controleer ook XP, zegeningen, andere inkomsten en de gevolgen voor het verhaal. In de eerste trace staan de eerste twee reeksen op stappen 23–37 en 66–76.

Hertest en besluit — nog open.

## BAL-02 · Uitstel vóór Lantern Night

**Status** Dag 132 en 134 zijn waargenomen. De wenselijkheid van onbeperkt uitstel is een ontwerpvraag. Een fout in de zesnachtenteller is hiermee niet aangetoond.

- [x] Onderscheid gemaakt tussen de kalender vóór het feest en de nachten na het doven van de Beacon.
- [ ] Controleer in dezelfde twee traces wanneer het feest beschikbaar wordt en wanneer de speler daadwerkelijk gaat.
- [ ] Stel het feest vanaf dag 3 uit via slapen, winkelen en nevenmissies. Meet goud, XP en dekveranderingen.
- [ ] Controleer na de overgang naar de tweede akte dat de HUD zes nachten toont. Test tijdkosten, knock-out, de laatste nacht en terugkeer naar de stad met en zonder steen of rune.
- [x] Beslis of vrije voorbereiding gewenst is en of de spelers voldoende uitleg krijgen over beide fases. **Besluit (1 januari 2027):** vrij voorbereiden mag van dag 3 tot en met dag 14. Vanaf dag 3 zegt de stad dat je niet te lang moet wachten, vanaf dag 10 wordt men onrustig, en op dag 14 staat er "tomorrow night … with you or without you". Op dag 15 stuurt het plein je naar `lantern_called` en neemt de stad je mee naar de klif.
- [x] Sluit af na hertest. `tests/lantern-night.test.js`.

Besloten en gebouwd (1 januari 2027).

## Hertesten

Gebruik het oorspronkelijke experiment in Game Health om de stappen te bekijken. Voor exacte reproductie zijn de lokale bestanden en de oorspronkelijke spelversie nodig. Voorbeeld vanuit de oorspronkelijke trainingsmap

```sh
node tests/aiplay.js --replay playtests/ai/nights/night-1798258370796/farmer-2-68/trace.json.gz
node tests/aiplay.js --replay playtests/ai/nights/night-1798258370796/hasty-1-17/trace.json.gz
```

Herhaal de handelingen na een spelwijziging ook op de nieuwe versie. Een gewijzigde schermhash kan een bedoeld gevolg van de aanpassing zijn. Vergelijk werkelijke opbrengst, duur en verhaalvoortgang.

## Vervolgonderzoek · night-1798332811280

5.234 sessies op game `808d96b6e954`. Gedeelde seeds en lokale simulaties beperken de bewijskracht. Begin met #109. De overige punten vragen onderzoek vóór aanpassing van de balans.

- [x] [GAME-FARM-01 · Greyhold · XP bij herhaald vluchten](https://github.com/mathijsblokland/ysmund/issues/109)
  Lokale simulatie newcomer-4-64, seed 108005. Run for it gaf steeds +2 XP in c2_descent en c2_deep. Stappen 822 en 849 vielen op dag 13 bij 1 HP zonder verbruik van goud of items. Onbegrensde winst is nog niet bewezen. Controleer showCheck en flee in js/engine.js. Herhaal dezelfde ontmoeting 10 keer, meet tijd, schade, mislukkingen en XP. Begrens zo nodig oefen-XP per ontmoeting. Behoud vluchten en test een nieuwe ontmoeting.

  **Hertest en besluit, 27 december 2026.** Gereproduceerd op develop `873fe6b` en opgelost in de PR *Een gevecht leert je elke les maar één keer*. Zie [Ervaring in gevechten](#ervaring-in-gevechten--game-farm-01-en-game-farm-02).

- [x] [GAME-FARM-02 · Onderzoek herhaalbare combat checks zonder voortgang](https://github.com/mathijsblokland/ysmund/issues/110)
  showCheck kent bij gewone worpen ook bij mislukking XP toe. Controleer of defensieve acties zoals guard dit onbeperkt kunnen benutten. Vluchten valt onder GAME-FARM-01. Test succes, falen, herkansing en lange gevechten. Vergelijk met PRACTICE. Leg netto kosten en beslisregel vast en behoud normale beloning.

  **Hertest en besluit, 27 december 2026.** Gereproduceerd op develop `873fe6b` en opgelost in de PR *Een gevecht leert je elke les maar één keer*. Zie [Ervaring in gevechten](#ervaring-in-gevechten--game-farm-01-en-game-farm-02).

- [x] [GAME-FARM-03 · H2 · herleid XP bij terugkeer in de mijn](https://github.com/mathijsblokland/ysmund/issues/111)
  In Greyhold zijn XP-signalen rond de mijn gemeld. Seed 108005 is een startpunt. Vluchten en eenmalige ontdekkingen kunnen de melding verklaren. Herhaal afdalen en terugkeren met en zonder gevecht. Isoleer XP per bron en controleer tijd, risico en queststatus. Sluit als er geen afzonderlijk lek is.

  **Besluit, 27 december 2026.** Geen apart lek. Zie [XP rond de mijn](#xp-rond-de-mijn--game-farm-03).

- [x] [GAME-UX-01 · H2 · controleer vervolg na The Cold Heart](https://github.com/mathijsblokland/ysmund/issues/112)
  2.284 definitieve uitkomsten bij The Cold Heart. Dat kan een bedoeld verhaalresultaat zijn. Doorloop verlies en succes. Controleer eindtekst, logboek, zichtbare gevolgen en beschikbare vervolgstappen. Documenteer bedoelde eindes en test eventuele onbedoelde blokkades.

  **Besluit, 27 december 2026.** Het einde is bedoeld en blokkeert niets, maar kwam na één tik. Zie [The Cold Heart](#the-cold-heart--game-ux-01).

- [x] [GAME-UX-02 · H3 · controleer herstel na nederlaag](https://github.com/mathijsblokland/ysmund/issues/113)
  Van 1.297 H3-starts waren 927 nog actief bij de staplimiet. Dit bewijst geen blokkade of nederlaag. Controleer na verlies met weinig HP en goud of herstel en vervolg bereikbaar en begrijpelijk zijn. Scheid vrijwillige handel en zijmissies van een echte blokkade.

  **Besluit, 27 december 2026.** Het hoofdverhaal liep niet vast, maar een markt kon voorgoed dichtgaan. Dat is opgelost. Zie [Herstel na een nederlaag](#herstel-na-een-nederlaag--game-ux-02).

- [x] [GAME-BAL-01 · Onderzoek bereikbaarheid en nut van craftingrecepten](https://github.com/mathijsblokland/ysmund/issues/114)
  1.064 keer fish_stew tegenover 94 lockpicks en 3 healing_draught. Agentvoorkeur kan dit verklaren. Vergelijk per ontgrendeld recept vindbaarheid, ingrediënten, prijs en alternatief bij handelaren. Test handmatig met voldoende materialen vóór balanswijzigingen.

  **Besluit, 27 december 2026.** Alle recepten zijn te maken en te vinden. Eén recept was zinloos en is aangepast. Zie [Craftingrecepten](#craftingrecepten--game-bal-01).

- [x] [GAME-BAL-02 · Handel · toets nettowinst na H1](https://github.com/mathijsblokland/ysmund/issues/115)
  80 signalen rond Sell 1 for 5 crowns. Bij merchant-0-28 seed 2147551648 kwam +100 mede door +80 en +30 uit andere keuzes. Geen bewezen duplicatie. Herhaal dezelfde handelsroute zonder questinkomsten. Vergelijk voorraad, inkoop, verkoop, reizen, overnachting en tijd. Controleer toegang na H1. Behoud rendabele reguliere handel.

  **Besluit, 27 december 2026.** Geen duplicatie, geen lek en geen wijziging. Zie [Handel na hoofdstuk 1](#handel-na-hoofdstuk-1--game-bal-02).

## Ervaring in gevechten · GAME-FARM-01 en GAME-FARM-02

### Oorzaak

`showCheck` in `js/engine.js` betaalde per getrokken kaart: 2 XP bij succes, 1 bij falen. Buiten gevechten stopt `PRACTICE` dat bij herhaling. In gevechten was er geen grens, en dat gaf drie lekken:

1. **Vluchten en terugkomen.** `flee()` sluit het gevecht af, en dezelfde keuze start een nieuw gevecht met nieuwe XP.
2. **Bewegingen die niets dichterbij brengen.** Guard, rally en intimidate betaalden elke beurt opnieuw.
3. **Herladen.** De XP werd bewaard bij het trekken van de kaart, dus voor de beurt was uitgevoerd. Na herladen kon de beurt opnieuw.

### Regel

Dezelfde les betaalt één keer, net als buiten gevechten.

- Een **aanval** telt altijd, raak of mis. Hij brengt het einde van het gevecht dichterbij en is daarmee vanzelf begrensd.
- Elke **andere beweging** (guard, rally, intimidate, genezen, vluchten) telt de eerste keer in een gevecht.
- Na vluchten of een nederlaag onthoudt `S.lessons` wat je bij deze ontmoeting al leerde. Een nieuwe poging betaalt alleen wat daar bovenuit komt.
- Winnen sluit de ontmoeting af. Een gebeurtenis die later opnieuw getrokken wordt, is een nieuwe ontmoeting.
- XP komt binnen als de beurt klaar is.

Vluchten, guard, schade, kansen en de 3 XP voor winst zijn niet gewijzigd.

### Metingen

Voor is develop `873fe6b`, na is met de fix. Het zijn nieuwe lokale metingen met vaste seeds, geen replay van de oorspronkelijke trace.

| Situatie | Voor | Na |
| --- | ---: | ---: |
| Hoofdstuk 1, portier van de Sunken Quay: 10 × vluchten, zelfde dag, geen schade (seed 108005) | +22 XP | +2 XP |
| Greyhold te voet, `c2_deep`, rogue level 4: 10 × vluchten in 2,5 dag, −10 HP voor en −13 HP na (seed 108005) | +25 XP | +3 XP |
| Eén gevecht met de ijsbeer, alleen guard, fighter level 1 (hoogste van 6 seeds) | +79 XP | +2 XP |
| Eén gevecht met de ijsbeer, alleen guard, fighter level 10 (hoogste van 6 seeds) | +91 XP | +2 XP |
| 10 × een kaart trekken en herladen | +17 XP | 0 XP |

De XP van het Greyhold-pad bevat 1 of 2 XP voor de eerste, gewone verhaaltest onderweg. Elke afdaling kost daar een dagdeel. Bij de portier in hoofdstuk 1 was er geen enkele rem.

Normaal spel, 96 gevechten per rij op level 5 met drie klassen en vier ontmoetingen, gemiddelde XP van de gewonnen gevechten:

| Speelwijze | Voor | Na |
| --- | ---: | ---: |
| Alleen aanvallen | 16,31 | 16,32 |
| Guard als je gewond bent | 16,79 | 15,78 |
| Eerst intimideren, dan aanvallen | 16,08 | 16,30 |
| Twee klappen, vluchten, rusten, terugkomen en winnen | 23,38 | 17,37 |

Terugkomen na vluchten levert dus evenveel op als meteen winnen, en niet langer meer.

### Regressietests en resterend risico

- `tests/fight-xp.test.js`: 10 tests, waarvan er 8 op develop falen. De andere twee bewaken dat aanvallen gewoon blijven betalen en dat oude saves werken.
- Het aantal missers bij aanvallen is niet begrensd. Een aanval op een gewone vijand is nooit moeilijker dan je vaardigheid +1, dus het gevecht eindigt vanzelf.
- De agent en de playtest-infrastructuur zijn niet aangepast.

### Bijvangst

Bij dit onderzoek bleek dat sluiten van het spel meer kapotmaakte. Zie hieronder.

## Het spel sluiten en verdergaan

### Waarneming

Gereproduceerd op develop `873fe6b`. Op een telefoon gebeurt dit vaak, omdat die apps op de achtergrond afsluit.

| Moment van sluiten | Na openen, voor de fix |
| --- | --- |
| Tijdens een verhaaltest (`c2_deep`, *Call Pell the way his mother does*) | De keuze was weg, zonder uitkomst |
| Op de pagina met de uitkomst | Het vervolg was weg. Een verloren test die tot een gevecht leidt, was zo te ontwijken |
| Onderweg tussen twee steden | Een pagina zonder keuzes |
| Tijdens koken of maken | De ingrediënten waren weg |
| In een scène met iets bij binnenkomst | Dat gebeurde opnieuw: +15 kronen in de kelder, +3 XP en +3 reputatie in het kamp. Na een nederlaag een extra dag, −2 reputatie en een vloek |
| Bij de herberg of de markt | Andere huurlingen, ander nieuws, een andere opdracht |

### Oorzaak en oplossing

Wat er hierna moest gebeuren, stond alleen in het geheugen. En een journal openen liep opnieuw de scène binnen (`go`).

- `S.tests`: de test waar je mee bezig bent, met de getrokken kaart. Opnieuw openen geeft dus geen andere kaart.
- `S.step`: de uitkomst die je nog niet verlaten hebt, en waar je daarna heen gaat.
- `resume()`: opent een journal zonder opnieuw aan te komen. Een stad mag dan wel iets nieuws brengen na een update (`open`), zolang dat niets dubbel geeft.
- Berichten blijven staan tot je ze gelezen hebt. Huurlingen, marktnieuws en opdrachten worden meteen bewaard.
- Haalt een update een keuze weg waar je mee bezig was, dan komt de scène gewoon terug. Een held die door een oudere versie onderweg vastzat, komt weer in de stad.

### Hertest

- `tests/closing.test.js`: 11 tests; de 10 die er waren toen ik de vorige versie controleerde, faalden daar allemaal.
- Willekeurig gespeeld met vijf klassen, waarbij het spel na elke klik werd gesloten en geopend: 840 stappen. In de tests, uitkomsten, gevechten en berichten was geen verschil. In stadsscènes bleven alleen lijstjes over die het spel bij het volgende scherm zelf weer aanvult.
- In Chrome op telefoonformaat gesloten voor de kaart, na de kaart, op de uitkomst en erna.

### Resterend risico

- Een keuze die een oudere versie al kwijt was, komt niet terug: in de save is niet te zien dat er geen uitkomst was.
- Wie tijdens een test of op een uitkomst via de kaart wegreist, laat die test of uitkomst achter. Dat was al zo en is niet veranderd.

## XP rond de mijn · GAME-FARM-03

Onderzocht op develop `279ac2a`, en met dezelfde seed op `873fe6b`, dus voor de fix van GAME-FARM-01. Per proef 30 afdalingen vanuit Greyhold, waarbij elke XP op de scène en de keuze is geboekt.

| Proef | Speeltijd | XP per bron |
| --- | --- | --- |
| Zonder gevecht, fighter, seed 108005 | 18 dagen | 5 bronnen, elk 1 × |
| Met vluchten, rogue, seed 108005 | 17 dagen | 9 bronnen, elk 1 × |
| Met vechten, fighter, seed 108005 | 17 dagen | Eén gewonnen gevecht en 4 bronnen, elk 1 × |
| Met vluchten en graven, fighter, seeds 108005, 7 en 21 | 18 tot 25 dagen | Geen bron vaker dan 1 × |
| Met vluchten, rogue, seed 108005, op `873fe6b` | 15 dagen | 5 bronnen, elk 1 × |

De XP komt van eenmalige gesprekken, Doran redden en de eerste keer dat je een test doet. Na ongeveer de eerste vier afdalingen komt er alleen nu en dan nog 1 of 2 XP bij, van iets wat je nog niet gedaan had. Elke afdaling kost een dagdeel. De meldingen passen bij die eenmalige bronnen en bij het vluchten uit GAME-FARM-01, dat al is opgelost.

**Besluit:** geen wijziging nodig, sluiten.

## The Cold Heart · GAME-UX-01

**Bedoeld.** The Cold Heart is het donkere einde van hoofdstuk 2, zoals The Frost Lord dat van hoofdstuk 1 is. De eindpagina toont het oordeel en de gevolgen. De held blijft op het beginscherm staan met *Lost to the light* en kan zonder hoofdverhaal door de Rimewild blijven zwerven. Bestaande tests bewaken dat (`tests/passed-heroes.test.js`, `tests/chapter2.test.js`). Er is geen blokkade.

**Wel gevonden.** De keuze was één tik, zonder enige waarschuwing, en eindigde de held voorgoed. Het is bovendien een van de twee keuzes die altijd open zijn; de andere is het Gilde laten graven. Dat gold ook voor The Frost Lord. Een bemanningslid opofferen vroeg wel om een bevestiging.

**Oplossing.** Beide keuzes hebben nu eerst een eigen pagina in het verhaal. Die zegt dat het verhaal van je held hier eindigt, en je kunt terug zonder iets te verliezen. Op de pagina waar de keuze staat, waarschuwt een cursieve regel alvast dat sommige keuzes hier een verhaal beëindigen, zonder te zeggen welke. Het einde zelf, de voorwaarden en de gevolgen zijn gelijk gebleven.

**Hertest.** `tests/fatal-choices.test.js`: 4 tests, waaronder een die elke nieuwe keuze meldt die rechtstreeks naar zo'n einde gaat. Het aantal uitkomsten in de playtests kan veranderen, maar dat is geen doel: de agent is niet aangepast.

## Herstel na een nederlaag · GAME-UX-02

**Onderzocht op** `1da447a`, met een held van 1 leven, zonder kronen en spullen, in alle vier de plaatsen, 's ochtends en 's nachts, bij reputatie 0 en −6. Ook hoofdstuk 1 en de gevechten van hoofdstuk 3 zijn nagelopen.

**Geen blokkade.** Een val geeft vol leven en kost geen goud. De gevechten van het hoofdverhaal zijn na verlies opnieuw te proberen, en geen stap van het hoofdverhaal zit vast op een lage reputatie. Bij een open markt is er in elke plaats altijd een bezorgklus (40 van 40 keer, gemiddeld 19 tot 22 kronen) en kun je gratis verzamelen. Handel en zijmissies zijn dus vrijwillig, en 927 actieve sessies bij de staplimiet wijzen op zichzelf niet op vastlopen.

**Wel een blokkade.** Een val kost 2 reputatie in die plaats. Vanaf −3 handelt een markt niet meer met je. Vanaf reputatie 0 gebeurt dat bij de tweede val, en 60 dagen wachten verandert niets. Klussen lopen ook via de markt, dus juist de twee herhaalbare manieren om je naam te herstellen vielen weg. Alleen een paar eenmalige opdrachten bleven over. Bij de clans verloor je ook de slaapplaats. In Saltmere was er zonder goud geen bed en geen werk.

**Onduidelijk.** Nergens stond hoe je een gesloten markt weer open krijgt. En wie blut was, kon zich in de meeste plaatsen het snelst laten genezen door te vallen.

**Oplossing.**

- **De markt weer open.** Onder de gesloten markt staat *Make your peace*. Dat is een puzzel: zet vijf dingen in de goede volgorde met vier of vijf aanwijzingen. Er is altijd precies één oplossing, geen aanwijzing is overbodig, en elke dag is de puzzel nieuw.
- **De inzet.** Een poging kost een halve dag, en je hebt er één per dag. Fout kost verder niets, zodat een markt nooit voorgoed dicht is. Goed geeft hoogstens 2 reputatie, tot −2. De markt is dan net open, met slechte prijzen; de rest win je terug met handel en klussen. Goud of ervaring levert het niet op.
- **Een bed.** Wie de kamer niet kan betalen, werkt een nacht voor zijn bed. Bij de clans geldt dat voor wie niet vertrouwd wordt. Dit herstelt geen reputatie.
- **Een ondergrens.** Een val brengt je reputatie niet lager dan −4. Wie door eigen keuzes lager staat, blijft daar en heeft meer dagen nodig.
- **Uitleg.** De pagina na een val, de gesloten markt en *How to play* vertellen wat je kunt doen.
- **Hoofdstuk 1** heeft hetzelfde bed zonder goud. Het kost een dag, net als een betaald bed, maar geeft geen Blessing.

De straf zelf is gelijk gebleven: −2 reputatie, drie dagen *Brush with Death*, en een markt die na twee keer vallen dichtgaat.

**Verworpen.** Eerst gaf werken voor je bed ook 1 reputatie. Na twee nachten was de markt dan open. Dat kostte te weinig moeite en vroeg niets van de speler.

**Hertest.** `tests/after-defeat.test.js` dekt dit voor alle vier de plaatsen, en controleert 200 puzzels op precies één oplossing.

**Nagekomen: de puzzel in Ysmund was niet te vinden.** De puzzel werkte, maar stond zonder eigen icoon tussen de plaatsen om te bezoeken, ver van de gesloten markt. Ook was niet te zien dat de markt van Ysmund bij de Sunken Quay hoort. Vallen in hoofdstuk 1 kost juist reputatie bij de Watch, en die heeft geen markt. Nu staat de puzzel direct onder de gesloten markt en ook bij de haven, met een handdruk als icoon. Onder *Reputation* staat welke markt dicht is en waar je heen moet.

**Resterend risico.** De 1.297 sessies zelf zijn niet nagespeeld. Of de puzzel de juiste moeilijkheid heeft, blijkt pas uit echt spelen.

## Craftingrecepten · GAME-BAL-01

**Onderzocht op** `7d047f7`. Alle 36 recepten zijn met de echte prijzen vergeleken, en elk recept is met genoeg materiaal echt gemaakt op het scherm.

**Bereikbaar.** Elk recept is te maken, elk ingrediënt is te vinden of te koop, en elk recept heeft een plek waar je het leert.

**Waarom vooral stoofpot.** Dit volgt uit het spel, niet uit een fout. Fish Stew leer je gratis in de eerste opdracht, de test is makkelijk (2), je kunt hem overal koken, en alle ingrediënten zijn in Ysmund te koop.

| | Fish Stew | Lockpicks | Healing Draught |
|---|---|---|---|
| Leren | gratis | 12 kronen in Greyhold | 10 kronen in Saltmere |
| Ingrediënten | Ysmund | Greyhold | moeraskruid bij Saltmere, sneeuwbessen in het noorden |
| Test | 2 | 3 | 2 |
| In de winkel | niet te koop | niet te koop | 9 kronen |
| Zelf maken | 5 kronen voor 2 | 5 kronen | ongeveer 4 kronen |
| Verkoop, hoogste prijs | 5 per stuk | 8 | 8 |

Healing Draught is dus nuttig, maar vraagt een reis. Dieven kennen Lockpicks en alchemisten kennen Healing Draught vanaf het begin.

**Wel gevonden.** Alleen de kist gezouten vis was zinloos. De ingrediënten zijn los 6 kronen waard en de kist bracht hoogstens 8 op, terwijl de test bij een vaardigheid van 2 in 35% van de gevallen mislukt. Dezelfde kist koop je in Ysmund voor 4. Eén keer zouten levert nu twee kisten op. De andere recepten zijn niet aangepast. Bij de zeldzame recepten verlies je geregeld duur materiaal, maar die maak je om te dragen of te gebruiken.

**Bijvangst.** In het receptenboek stond *only a Alchemist*. De zin is herschreven.

## Handel na hoofdstuk 1 · GAME-BAL-02

**Onderzocht op** `7d047f7`. Elke route is 40 keer herhaald met de echte markt: 30 kronen, een handkar voor 6 kisten, een kamer bij elke stop en geen opdrachten. Gebeurtenissen onderweg zijn niet meegerekend.

| Route | Dagen | Inkoop | Verkoop | Overnachten | Netto | Per dag |
|---|---|---|---|---|---|---|
| Ysmund, Saltmere | 56 | 605 | 1142 | 82 | 455 | 8,1 |
| Ysmund, Greyhold | 60 | 842 | 1676 | 104 | 730 | 12,2 |
| Ysmund, Hvitmark | 80 | 1613 | 2374 | 97 | 664 | 8,3 |
| Hvitmark, Greyhold | 60 | 1121 | 1997 | 55 | 822 | 13,7 |
| Greyhold, Saltmere | 56 | 641 | 914 | 81 | 192 | 3,4 |
| Rondreis langs alle vier | 65 | 720 | 1206 | 92 | 395 | 6,1 |

**Geen duplicatie.** Het aantal gekochte kisten is gelijk aan het aantal verkochte plus wat nog op de kar ligt. Op dezelfde plek kopen en terugverkopen kost altijd minstens 1 kroon, ook met goede reputatie, een handelaar en marktnieuws.

**Verkopen voor 5 kronen.** Dat is de hoogste prijs voor zelfgemaakte Fish Stew bij Greta, dus dit verklaart de signalen waarschijnlijk. Ingrediënten kopen, koken en verkopen levert minder dan 1 kroon per dag op, ook als er nooit iets mislukt. De prijs zakt namelijk per stuk en herstelt langzaam.

**Toegang na hoofdstuk 1.** Je begint met een handkar en alle vier de plaatsen op de kaart. Ysmund en Hvitmark leveren samen in de eerste weken weinig op (0,6 per dag), tot de clans je frostkristallen verkopen.

**Besluit.** Niets aangepast. Gewone handel blijft lonend en vraagt reistijd.

**Hertest van beide punten.** `tests/worth.test.js`: 5 tests. **Resterend risico.** De oorspronkelijke sessie met seed 2147551648 is niet exact nagespeeld.

## Voor later · beelden die er zijn maar niet worden getoond

Vastgelegd op 1 januari 2027 (#236). Geen fout, wel iets om later op te pakken.

- [ ] **Portretten van personages.** Vijftien portretten staan in de game, maar worden nergens getoond: Greta, Hedda, Mira, Jorik, Jorik (zuid), Ottelien, Brann, Ada, Edda, Hesk, Ismay, Orsa, Ottar, Siv en Wenna. Alleen je crew krijgt een gezicht (Rurik, Lies, Aslak, straks de huurlingen). Idee: een scène zegt wie er spreekt, en dan staat er een rond portret bij de tekst. Nog niet besloten hoe we de personages inzetten.
- [ ] **Speelkaarten.** `card_back`, `card_blessing` en `card_curse` bestaan, maar de kaarten van het Fate Deck worden getekend. Besluit (1 januari): de getekende achterkant is voorlopig goed genoeg.
- [ ] **Hoofdstuk 4.** `scene_murkwater`, `enemy_bog_lurker` en `enemy_silence_wisp` zijn gemaakt voor Murkwater en komen met hoofdstuk 4 in beeld.

# Ysmund · openstaande spelproblemen

Gebruik de vakjes voor de voortgang. Vink een probleem pas af na een hertest of een expliciet ontwerpbesluit. Noteer de commit, seed, uitkomst en eventuele resterende risico’s bij de hertest. Laat de oorspronkelijke waarneming staan.

De nulmeting is `night-1798258370796` op commit `2cdec1d`, game `808d96b6e954`, agent `f780d8a9205b`, Node 26.13.0. De 5.213 simulaties omvatten zowel training als evaluatie. De aantallen zeggen iets over de agents in deze meting. Menselijke spelers kunnen andere keuzes maken.

## BAL-01 · Armworstelen en slapen levert herhaalbaar goud op

**Status** Reproduceerbaar. De ontwerpvraag is hoeveel winst deze activiteit mag opleveren.

- [x] Het patroon teruggevonden bij twee verschillende speelstijlen.
- [ ] Beslis of de smid een budget, veranderende moeilijkheid of afnemende beloning moet krijgen.
- [ ] Test een sterke en een zwakke held gedurende minstens drie speelweken met winst én verlies.
- [ ] Controleer of een gewone speler de activiteit nog zinvol kan uitvoeren.
- [ ] Sluit af na hertest.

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
- [ ] Beslis of vrije voorbereiding gewenst is en of de spelers voldoende uitleg krijgen over beide fases.
- [ ] Sluit af na hertest.

Hertest en besluit — nog open.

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

- [ ] [GAME-FARM-03 · H2 · herleid XP bij terugkeer in de mijn](https://github.com/mathijsblokland/ysmund/issues/111)
  In Greyhold zijn XP-signalen rond de mijn gemeld. Seed 108005 is een startpunt. Vluchten en eenmalige ontdekkingen kunnen de melding verklaren. Herhaal afdalen en terugkeren met en zonder gevecht. Isoleer XP per bron en controleer tijd, risico en queststatus. Sluit als er geen afzonderlijk lek is.

- [ ] [GAME-UX-01 · H2 · controleer vervolg na The Cold Heart](https://github.com/mathijsblokland/ysmund/issues/112)
  2.284 definitieve uitkomsten bij The Cold Heart. Dat kan een bedoeld verhaalresultaat zijn. Doorloop verlies en succes. Controleer eindtekst, logboek, zichtbare gevolgen en beschikbare vervolgstappen. Documenteer bedoelde eindes en test eventuele onbedoelde blokkades.

- [ ] [GAME-UX-02 · H3 · controleer herstel na nederlaag](https://github.com/mathijsblokland/ysmund/issues/113)
  Van 1.297 H3-starts waren 927 nog actief bij de staplimiet. Dit bewijst geen blokkade of nederlaag. Controleer na verlies met weinig HP en goud of herstel en vervolg bereikbaar en begrijpelijk zijn. Scheid vrijwillige handel en zijmissies van een echte blokkade.

- [ ] [GAME-BAL-01 · Onderzoek bereikbaarheid en nut van craftingrecepten](https://github.com/mathijsblokland/ysmund/issues/114)
  1.064 keer fish_stew tegenover 94 lockpicks en 3 healing_draught. Agentvoorkeur kan dit verklaren. Vergelijk per ontgrendeld recept vindbaarheid, ingrediënten, prijs en alternatief bij handelaren. Test handmatig met voldoende materialen vóór balanswijzigingen.

- [ ] [GAME-BAL-02 · Handel · toets nettowinst na H1](https://github.com/mathijsblokland/ysmund/issues/115)
  80 signalen rond Sell 1 for 5 crowns. Bij merchant-0-28 seed 2147551648 kwam +100 mede door +80 en +30 uit andere keuzes. Geen bewezen duplicatie. Herhaal dezelfde handelsroute zonder questinkomsten. Vergelijk voorraad, inkoop, verkoop, reizen, overnachting en tijd. Controleer toegang na H1. Behoud rendabele reguliere handel.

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

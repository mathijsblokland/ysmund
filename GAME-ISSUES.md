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

- [ ] [GAME-FARM-01 · Greyhold · XP bij herhaald vluchten](https://github.com/mathijsblokland/ysmund/issues/109)
  Lokale simulatie newcomer-4-64, seed 108005. Run for it gaf steeds +2 XP in c2_descent en c2_deep. Stappen 822 en 849 vielen op dag 13 bij 1 HP zonder verbruik van goud of items. Onbegrensde winst is nog niet bewezen. Controleer showCheck en flee in js/engine.js. Herhaal dezelfde ontmoeting 10 keer, meet tijd, schade, mislukkingen en XP. Begrens zo nodig oefen-XP per ontmoeting. Behoud vluchten en test een nieuwe ontmoeting.

- [ ] [GAME-FARM-02 · Onderzoek herhaalbare combat checks zonder voortgang](https://github.com/mathijsblokland/ysmund/issues/110)
  showCheck kent bij gewone worpen ook bij mislukking XP toe. Controleer of defensieve acties zoals guard dit onbeperkt kunnen benutten. Vluchten valt onder GAME-FARM-01. Test succes, falen, herkansing en lange gevechten. Vergelijk met PRACTICE. Leg netto kosten en beslisregel vast en behoud normale beloning.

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

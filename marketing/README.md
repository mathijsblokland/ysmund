# Ysmund · Campagneatelier

Start vanuit de projectmap met `npm run marketing`. Open de URL uit de terminal en kies de eerste dag. De server probeert vanaf 4178 maximaal 21 opeenvolgende poorten. Kies zelf een beginpoort met `MARKETING_PORT=4280 npm run marketing`. Gebruik steeds dezelfde poort om eerder opgeslagen browserbesluiten terug te zien. Bekijk de 16 Engelse concepten, keur er een goed en klik op **Simuleer 30 dagen**. Alleen goedgekeurde berichten verschijnen in het overzicht. Met **Herstel** zet je een beslissing terug naar concept. Stop met Ctrl+C.

De lokale server leest bij het starten het beeldregister en controleert de selectie uit campaign.mjs tegen de basislijst, alle nieuwe-beelden-*.md, rights.json, open herzieningen, de bestanden en bij gekoppelde scènes de art-verwijzingen in hoofdstuk 1. Herstart na bronwijzigingen en ververs de pagina. Nieuwe beelden komen pas in aanmerking na handmatige selectie en controle van de tekst op spoilers. De technische controle beoordeelt geen verhaalinhoud of beeldkwaliteit.

De browser onthoudt besluiten per startdatum en versie van tekst en beeld. Een andere browser heeft een eigen planning. Wissen van sitegegevens verwijdert de besluiten. Er is geen externe verbinding, publicatie of AI-aanroep. De weergave toont bronbeelden, geen afgewerkte Instagram-exports.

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

Gebruik `pilot` voor de interne campagne en reserveer `public` voor uitdrukkelijk vrijgegeven beelden. Alleen niveau 0 (geen spoilers) komt in aanmerking. Ontbrekende en hogere niveaus blokkeren de selectie. De 16 voorbeelden hebben alleen proefstatus. Een bruikbaar beeld wordt nooit automatisch aan de kalender toegevoegd. Ook bij `public` blijft de applicatie een lokale simulatie. Herstart de server en ververs de pagina na wijzigingen.

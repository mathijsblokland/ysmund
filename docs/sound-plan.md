# Geluid en stemmen in Ysmund: plan

Voorstel, 28 december 2026. De geluidsbibliotheek is er; in het spel zelf is nog niets veranderd. De lijst met alle geluiden en opdrachten staat in [soundwork/geluidsproductie.md](../soundwork/geluidsproductie.md).

## 1. Wat er nu mis is

De telefoon rekent nu zes geluiden zelf uit, uit losse tonen. Daardoor klinkt alles als een piep:

- Een munt is een toon van 1760 en 2349 Hz.
- Na het omdraaien van een kaart volgen twee tonen voor geslaagd of mislukt. Die hoor je beter dan het ritselen zelf.
- Elk wapen en elke vijand klinkt hetzelfde: er is maar één geluid voor een klap.

Beter afstellen lost dit niet op. Er zijn echte opnames of gemaakte geluiden nodig.

## 2. Wat we maken: 62 geluiden

| Groep | Aantal | Regel |
|---|---:|---|
| Kaarten, munten en menu | 8 | Droog en van dichtbij: papier, leer, metaal. Nooit een toon |
| Achtergrond | 12 | Eén per soort plek. Elk scènebeeld krijgt er één van de twaalf |
| Aanvallen | 15 | Per soort wapen of kracht |
| Inslag | 3 | Op een lichaam, op pantser en op ijs of steen |
| Vijanden | 24 | Acht soorten, elk met een aanval, een kreet van pijn en een einde |

- **Man en vrouw:** menselijke vijanden krijgen een mannen- en een vrouwenstem. Bij een groep wisselt het spel af. Dieren en de Silence hebben geen geslacht.
- **Afwisseling:** van korte geluiden bewaren we drie versies, zodat dezelfde aanval niet steeds gelijk klinkt.
- **Grootte:** naar schatting 5 MB samen. De beelden zijn 116 MB.

## 3. Hoe we ze maken

Met **Stable Audio 3 Small SFX**, een vrij te downloaden model dat op je eigen computer draait. Het kost niets en vraagt geen account.

1. `npm run studio` opent de geluidsbibliotheek op je computer, met een maakknop bij elk geluid.
2. Je luistert en kiest *Goed* of *Anders*.
3. De knop *Zet op GitHub* opent een PR met de geluiden.

Zonder computer in de buurt maakt GitHub ze, met een label op een PR. Alles staat in [soundwork/README.md](../soundwork/README.md).

| Weg | Waarom wel of niet |
|---|---|
| Stable Audio 3 Small SFX | Gekozen. De geluiden zijn van jou en je mag ze verkopen tot $1 miljoen omzet per jaar |
| ChatGPT, geluid in de Work-modus | Tweede keus, bijvoorbeeld voor mensenstemmen. Vraagt een betaald abonnement |
| Mixen van losse opnames | Alleen als proef, om mee te vergelijken |
| ElevenLabs | Kost elke maand geld |
| AudioGen van Meta | Verbiedt commercieel gebruik |

## 4. In het spel

- **Drie schakelaars:** effecten, achtergrond en stem. Alles blijft uit tot je het aanzet.
- **Achtergrond:** loopt door zolang je op dezelfde soort plek bent en gaat bij een nieuwe plek in twee seconden over.
- **Gevecht:** het wapen klinkt als je slaat, de inslag als het raak is, en dan de vijand. Dat volgt het rode knipperen dat er al is.
- **Kaart:** je hoort alleen papier. Goed of fout hoor je aan wat erna gebeurt.
- **Zonder internet:** de geluiden zitten bij het spel.
- **Ontbreekt een geluid,** dan blijft het stil. Geen piep meer.

## 5. Voorlezen

Het verhaal is ongeveer 171.000 tekens lang. Dat is bijna drie uur luisteren.

| | Stem van de telefoon | Opgenomen AI-stem |
|---|---|---|
| Klinkt | redelijk, soms vlak | als een luisterboek |
| Kosten | gratis | ongeveer $14 voor alles, bij $0,08 per 1.000 tekens |
| Ruimte | niets | ongeveer 60 MB |
| Tekst aangepast | werkt meteen | opnieuw opnemen |
| Naam van je held | wordt uitgesproken | kan niet vooraf worden opgenomen |
| Teksten die per speler verschillen | geen probleem | alle varianten apart opnemen |

**Voorstel: allebei, in deze volgorde.**

1. Een knop **Read aloud** met de stem van de telefoon. Dat werkt meteen voor elke tekst en helpt ook spelers die moeite hebben met lezen.
2. Een proef met een opgenomen verteller voor het begin van hoofdstuk 1. Bevalt dat, dan volgt de rest per hoofdstuk, als de tekst vaststaat. Waar geen opname is, leest de telefoon voor.

Aparte stemmen per personage komen pas daarna. Eén goede verteller past ook bij een voorleesverhaal.

**Voor de app:** in een Android-app werkt voorlezen alleen met een extra native plugin. Die moet erin zitten **voor** de eerste versie in de winkel, want een live update kan hem niet toevoegen.

## 6. Volgorde

| Stap | Wat | Wie |
|---|---|---|
| 1 | Geluid uit bestanden, drie schakelaars, en de 8 geluiden voor kaarten en munten. De piepen verdwijnen | Claude bouwt, jij maakt of kiest de geluiden |
| 2 | De 12 achtergronden | Samen in de studio, Claude koppelt |
| 3 | Aanvallen, inslagen en vijanden | Samen in de studio, Claude koppelt |
| 4 | De knop Read aloud, met de plugin voor de app | Claude |
| 5 | Proef met een opgenomen verteller | Samen |

De stappen 1 en 4 hangen niet van elkaar af.

## 7. Jouw keuzes

| Vraag | Voorstel |
|---|---|
| Mag de held ook geluid maken? | Ja, maar het spel vraagt nu niet of je held man of vrouw is. Laat de speler kiezen: lage stem, hoge stem of geen |
| Muziek? | Nog niet. Eerst de achtergronden |
| Welke verteller? | Een rustige, oudere stem met een Brits accent, want de tekst is Brits Engels |

## Bronnen

Bekeken op 28 december 2026. Prijzen veranderen, dus kijk ze na voordat je betaalt.

- [ElevenLabs, prijzen voor de API](https://elevenlabs.io/pricing/api)
- [ElevenLabs, plannen](https://elevenlabs.io/pricing)
- [Stable Audio 3](https://stability.ai/news-updates/meet-stable-audio-3-the-model-family-built-for-artistic-experimentation-with-open-weight-models) en de [licentie](https://stability.ai/license)
- [Voorlezen in Android WebView](https://docs.responsivevoice.org/guides/browser-support/) en [een plugin voor Capacitor](https://www.npmjs.com/package/@capacitor-community/text-to-speech)

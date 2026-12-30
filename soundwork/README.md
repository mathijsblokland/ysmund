# Geluiden voor Ysmund

De geluidsstudio is een editor op je eigen computer. Je maakt er geluiden met [ElevenLabs](https://elevenlabs.io), stapelt ze op de proefmixen, en maakt ze warmer en voller. Wat je goedkeurt, gaat in een PR.

## Starten

1. Typ `npm run studio`, of dubbelklik op `soundwork/studio.command`. De studio opent op http://localhost:8123.
2. Klik op **Instellingen** en plak je sleutel van ElevenLabs. Geef die sleutel daar alleen het recht *Sound Effects*, en *User* (lezen) als je je tegoed wilt zien.

De sleutel staat in `soundwork/werk/` op je eigen computer. Die map gaat nooit naar GitHub.

## Een geluid maken

1. Kies links een geluid. Bovenaan staat wanneer je het in het spel hoort.
2. Pas de opdracht aan en klik op **Maak dit geluid**. Op de knop staat wat het kost.
3. Kies **Alleen deze**: je hoort het geluid zoals ElevenLabs het maakte. Met **Erbij** stapel je het op een andere bron.
4. Wil je het voller? Klik op **Warm en vol** of schuif zelf. **Zoals gemaakt** zet alles terug op nul.
5. Klik op **Goedkeuren**. Met **Zet in een PR** gaan alle goedgekeurde geluiden in één keer naar `sounds/`.

Een bestand van een andere site kan ook: **Bestand kiezen**.

## De opdracht

ElevenLabs krijgt drie stukken tekst, samen hoogstens 450 tekens:

1. **De opdracht:** wie of wat, wat er gebeurt, en het gevoel erbij.
2. **De soort:** een korte regel voor voorwerpen, magie, mensen, monsters of achtergronden.
3. **De wereld:** voor welk spel het is, en hoe dat klinkt.

De laatste twee zijn de masterprompt. Je past hem aan met de knop **Masterprompt**. Onder *Dit gaat naar ElevenLabs* lees je de hele tekst voordat je betaalt.

## Credits

- De studio vraagt altijd om een vaste lengte: 40 credits per seconde. Een kort geluid kost dus 20 tot 100 credits, een achtergrond van 20 seconden 800.
- Er wordt nooit vanzelf iets gemaakt, en altijd één geluid tegelijk.
- De daglimiet staat op 1.000 credits. Je past hem aan bij *Instellingen*.
- Luisteren, stapelen en schuiven kost niets.

## Rechten

Geluiden van het gratis plan zijn niet voor commercieel gebruik en vragen om naamsvermelding. De studio zet dat erbij, ook in de PR. Maak ze opnieuw met een betaald plan voordat Ysmund verkocht wordt.

De proefmixen komen uit vrije opnames. Zie [proef/herkomst.md](proef/herkomst.md) voor wat nog nagekeken moet worden.

## Wat staat waar

| Bestand | Wat |
|---|---|
| `geluidsproductie.md` | de 62 geluiden met hun opdracht |
| `bron.mjs` | leest de lijst; hier staat ook de masterprompt |
| `elevenlabs.mjs` | de enige plek die ElevenLabs aanroept, met de rem op de credits |
| `studio.mjs` en `studio.html` | de studio |
| `proef/` | de mixen uit de luisterproef |
| `werk/` | jouw bronnen, mixen en sleutel; alleen op deze computer |
| `../sounds/` | goedgekeurde geluiden, met in `index.json` waar ze van gemaakt zijn |

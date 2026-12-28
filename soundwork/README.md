# Geluiden voor Ysmund

De geluidsstudio is een editor op je eigen computer. Je maakt er geluiden met [ElevenLabs](https://elevenlabs.io), stapelt ze op de proefmixen, en maakt ze warmer en voller. Wat je goedkeurt, gaat in een PR.

## Starten

1. Typ `npm run studio`, of dubbelklik op `soundwork/studio.command`. De studio opent op http://localhost:8123.
2. Klik op **Instellingen** en plak je sleutel van ElevenLabs. Geef die sleutel daar alleen het recht *Sound Effects*, en *User* (lezen) als je je tegoed wilt zien.

De sleutel staat in `soundwork/werk/` op je eigen computer. Die map gaat nooit naar GitHub.

## Een geluid maken

1. Kies links een geluid. De proefmix staat al in de mix.
2. Pas de opdracht aan en klik op **Maak dit geluid**. Op de knop staat wat het kost.
3. Zet het nieuwe geluid **In de mix**, los of boven op de proefmix.
4. Schuif aan *Warmte*, *Volheid* en *Ruimte* tot het klopt.
5. Klik op **Goedkeuren**. Met **Zet in een PR** gaan alle goedgekeurde geluiden in één keer naar `sounds/`.

Een bestand van een andere site kan ook: **Bestand kiezen**.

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
| `bron.mjs` | leest de lijst en voegt de vaste stijl toe |
| `elevenlabs.mjs` | de enige plek die ElevenLabs aanroept, met de rem op de credits |
| `studio.mjs` en `studio.html` | de studio |
| `proef/` | de mixen uit de luisterproef |
| `werk/` | jouw bronnen, mixen en sleutel; alleen op deze computer |
| `../sounds/` | goedgekeurde geluiden, met in `index.json` waar ze van gemaakt zijn |

# Geluiden voor Ysmund

**[Open de geluidsbibliotheek](https://mathijsblokland.github.io/ysmund/soundwork/)** om te luisteren en te beoordelen. Nieuwe geluiden maak je zelf, gratis, met [Stable Audio 3 Small SFX](https://huggingface.co/stabilityai/stable-audio-3-small-sfx).

## Zelf geluiden maken

Nodig: een Mac of Linux, [Node.js](https://nodejs.org) en git.

1. Haal de nieuwste `develop` op.
2. Dubbelklik op `soundwork/studio.command`, of typ `npm run studio` in de projectmap. De pagina opent op http://localhost:8123.
3. Tik bij een geluid op **Maak 3 versies**. De eerste keer haalt de studio het model op, ongeveer 1,2 GB. Dat komt in `.cache/` en gaat niet naar GitHub.
4. Luister en kies **Goed** of **Anders**.
5. Klik op **Zet op GitHub**. De nieuwe geluiden en je oordeel gaan naar een PR.

Zonder pagina kan ook: `npm run geluid -- card_flip coins`.

Er zijn geen sleutels of accounts nodig. Gaat het ophalen langzaam, dan helpt een gratis token van huggingface.co met alleen leesrechten: `export HF_TOKEN=…`.

## Laten maken door GitHub

Zet de ID's in [bestelling.txt](bestelling.txt) en geef de PR het label **maak-geluid**. GitHub maakt van elk drie versies en zet ze in de PR. Voor een openbare repo is dat gratis.

## Wat staat waar

| Bestand | Wat |
|---|---|
| `geluidsproductie.md` | de 62 opdrachten; hier pas je een opdracht aan |
| `bron.mjs` | leest de lijst, zet de vaste stijl om elke opdracht en maakt de openbare pagina |
| `maak.mjs` en `bewerk.py` | maken een geluid, en knippen en verkleinen het |
| `gemaakt/` | de gemaakte geluiden, met in `index.json` het startgetal en je oordeel |
| `proef/` | mixen van losse opnames, alleen om mee te vergelijken; ze komen niet in het spel |

## Rechten

Volgens de [Community License](https://stability.ai/license) van Stability AI zijn de gemaakte geluiden van jou, en mag je er geld mee verdienen zolang je omzet onder $1 miljoen per jaar blijft. Lees de licentie voordat Ysmund verkocht wordt.

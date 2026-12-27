# Ysmund op ysmund.app

| Adres | Branch | Dienst |
|---|---|---|
| `ysmund.app` | nog te maken: uitleg, privacyverklaring, contact | GitHub Pages of Cloudflare |
| `play.ysmund.app` | `main`, de release | Cloudflare |
| `test.ysmund.app` | `develop`, de testversie | Cloudflare |

`.github/workflows/cloudflare.yml` bouwt en publiceert het spel na elke merge. Hij doet niets zolang hij niet is aangezet. GitHub Pages blijft gewoon werken.

## Eenmalig aanzetten

1. **Account:** maak een gratis account op cloudflare.com en zet inloggen in twee stappen aan.
2. **Domein:** koop `ysmund.app` bij Cloudflare zelf (Domain Registration). Dan is het meteen gekoppeld. Heb je het ergens anders gekocht, voeg het dan toe aan Cloudflare en zet daar de twee nameservers in die Cloudflare je geeft.
3. **Token:** maak in Cloudflare een API-token met de rechten **Edit Cloudflare Workers**, alleen voor jouw account en voor `ysmund.app`.
4. **GitHub**, in deze repo onder Settings > Secrets and variables > Actions:
   - Secrets: `CLOUDFLARE_API_TOKEN` en `CLOUDFLARE_ACCOUNT_ID`
   - Variables: `CLOUDFLARE` met de waarde `on`
5. De eerstvolgende merge naar `develop` publiceert `test.ysmund.app`, en de eerstvolgende release `play.ysmund.app`. Ging er iets mis, los het dan op en kies onder Actions bij die run **Re-run all jobs**.

De knop om de workflow zelf te starten (**Run workflow**) verschijnt pas als dit bestand ook op `main` staat, dus na de eerste release.

Maak zelf geen DNS-regels voor `play` en `test`; dat doet Cloudflare bij de eerste publicatie. Staat er al een CNAME voor zo'n naam, haal die dan eerst weg.

**Zet het token nergens anders neer:** niet in de repo, niet in een PR en niet in een chat. Is het toch gebeurd, trek het dan in bij Cloudflare en maak een nieuw.

## Helden verhuizen

Saves horen bij een webadres. Op het nieuwe adres begint iedereen zonder helden. Neem ze mee met **Keep a copy of this hero** in het menu van de oude versie, en **Bring back a hero from a file** op het titelscherm van de nieuwe.

Speel je op je iPhone vanaf het beginscherm? Die app heeft zijn eigen helden, los van Safari. Zet dus eerst het nieuwe adres op je beginscherm en haal je held daar terug.

Helden uit de oude release kun je pas meenemen als 0.1.0 ook daar online staat; oudere versies hebben de knop niet.

Deel daarom pas een link met testers als dit adres werkt.

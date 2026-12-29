# Backups en terugzetten

Elke nacht maakt GitHub een backup van de database en zet die versleuteld bij Cloudflare (R2). Elke backup wordt meteen geprobeerd: hij wordt geopend en in een lege database gezet. Lukt dat niet, dan krijg je een mail van GitHub.

Een backup blijft 30 dagen staan. Er zitten e-mailadressen en helden in, dus zet er nooit een in de repo of in een chat.

## Er ging iets mis: wat doe ik?

| Wat is er gebeurd? | Wat doe je? |
|---|---|
| Eén speler wil een eerdere save | Geen backup nodig. De speler vindt die in het spel bij *Your account → Earlier saves* |
| Helden of accounts zijn per ongeluk gewist | **Restore** met *Aanvullen wat ontbreekt* |
| Helden zijn beschadigd, bijvoorbeeld door een fout van ons | Los eerst de fout op. Daarna **Restore** met *Helden terug naar de backup* |
| Het hele project is weg | Zie *Een nieuw project* hieronder |
| Supabase heeft het project gepauzeerd | Geen backup nodig. Klik in Supabase op *Restore project* |

## Terugzetten

1. Ga op GitHub naar *Actions → Restore → Run workflow*.
2. Kies de database en laat *Alleen bekijken* staan. Je ziet daarna welke backups er zijn en wat erin zit. Er verandert niets.
3. Start hem nog eens met de keuze die je nodig hebt. Vul de backup in, bijvoorbeeld `2026-12-29-0317`, en typ als laatste de naam van de database.
4. Kijk in het verslag van de run hoeveel er per tabel was en nu is.
5. Open het spel en het logboek, en kijk of het klopt.

| Keuze | Wat er gebeurt |
|---|---|
| Alleen bekijken | Laat zien wat erin zit. De database blijft zoals hij is |
| Aanvullen wat ontbreekt | Zet alleen terug wat er nu niet meer is |
| Helden terug naar de backup | Zet ook bestaande helden en profielen terug naar hoe ze toen waren |

Zo blijft het veilig:

- Vlak voor het terugzetten maakt hij een backup van hoe het nu is. Die eindigt op `-voor-herstel`. Was het toch fout, dan zet je die terug.
- Het lukt helemaal of er verandert niets.
- Accounts en helden van na de backup blijven staan.
- Wie zijn account verwijderde, komt niet terug. Daarvoor bewaart de database 45 dagen alleen het nummer van dat account.
- Speelde iemand verder dan de backup, dan wint de save op zijn telefoon. De teruggezette save staat daarna bij *Earlier saves*.
- Een held die een speler zelf verwijderde na de backup, komt bij *Helden terug naar de backup* wel weer terug.

## Een nieuw project

1. Maak in Supabase een nieuw project en stel het in zoals in [README.md](README.md), stap 1 tot en met 5. Vergeet Turnstile niet.
2. Zet in GitHub het nieuwe adres in `DATABASE_TEST` (of `DATABASE_LIVE`) en het nieuwe wachtwoord in `DATABASE_PASSWORD_TEST` (of `_LIVE`).
3. Start **Restore** met *Aanvullen wat ontbreekt*. In een lege database komt dan alles terug, ook de cijfers.
4. Publiceer het spel met het nieuwe adres. Spelers loggen één keer opnieuw in met hetzelfde e-mailadres.

**Is de nieuwste backup te oud of leeg?** GitHub kiest de nieuwste. Ging het mis vóór die nacht, vul dan een oudere in.

## Oefenen

Doe dit één keer op de testdatabase voordat er echte spelers zijn, en daarna een paar keer per jaar:

1. Start **Backup** met *Run workflow*.
2. Gooi in Supabase bij *SQL Editor* je eigen testheld weg: `delete from public.heroes where name = 'Naam van je held';`
3. Start **Restore** met *Aanvullen wat ontbreekt*, en kijk of de held er weer is.

## Eenmalig instellen

**1. De opslag bij Cloudflare**

1. Ga naar *R2 Object Storage* en maak een bucket `ysmund-backups`. Kies bij de locatie *Specify jurisdiction → European Union*. Laat openbare toegang uit.
2. Open de bucket, ga naar *Settings → Object lifecycle rules* en voeg toe: verwijder objecten na **30 dagen**.
3. Ga terug naar het overzicht van R2 en kies *Manage API tokens*. Maak een token met *Object Read & Write*, alleen voor `ysmund-backups`. Laat het scherm open: je hebt drie gegevens nodig.

**2. Een wachtwoord voor de backups**

Laat je wachtwoordkluis een wachtwoord van 40 tekens maken en bewaar het daar. **Ben je dit kwijt, dan gaat geen enkele backup meer open.** Verander je het, bewaar het oude dan nog 30 dagen.

**3. GitHub**

In deze repo, onder *Settings → Secrets and variables → Actions*.

Op het tabblad **Variables**:

| Naam | Waarde |
|---|---|
| `DATABASE_TEST` | In Supabase: *Connect → Session pooler*. Plak de regel zoals hij daar staat, met `[YOUR-PASSWORD]` er nog in |
| `R2_ENDPOINT` | Het adres bij je R2-token dat eindigt op `.eu.r2.cloudflarestorage.com` |

Op het tabblad **Secrets**:

| Naam | Waarde |
|---|---|
| `DATABASE_PASSWORD_TEST` | Het databasewachtwoord van `ysmund-test` |
| `BACKUP_PASSWORD` | Het wachtwoord van stap 2 |
| `R2_ACCESS_KEY_ID` | De *Access Key ID* van het token |
| `R2_SECRET_ACCESS_KEY` | De *Secret Access Key* van het token |

Voor het echte spel komen er later `DATABASE_LIVE` en `DATABASE_PASSWORD_LIVE` bij.

**4. Proberen**

Start *Actions → Backup → Run workflow*. De knoppen **Backup** en **Restore**, en de backup elke nacht, werken pas als deze bestanden op `main` staan. Dat is dus na de eerstvolgende release.

## Goed om te weten

- GitHub zet een nachtelijke taak in een openbare repo uit als er 60 dagen niets in de repo gebeurt. Je krijgt dan een mail.
- In het verslag van een run staan aantallen, geen namen of adressen. De repo is openbaar, dus die aantallen kan iedereen zien.
- Instellingen van Supabase zelf (mail, sjablonen, Turnstile) zitten niet in de backup. Die staan in [README.md](README.md).
- Komt er een tabel bij, zet die dan ook in `TABLES` in [tools/database.mjs](../tools/database.mjs). Anders stopt de backup met een melding, en faalt `tests/backup.test.js`.
- Op je eigen computer kan het ook. Bovenaan `tools/database.mjs` staat hoe.

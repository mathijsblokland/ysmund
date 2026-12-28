# De database

Hier staan de tabellen voor accounts en de online kopie van je helden. De telefoon bewaart altijd eerst; de database is een back-up. Zolang er in `data/online.js` geen adres staat, laat het spel niets van accounts zien.

## Wat staat erin?

| Tabel | Inhoud |
|---|---|
| `auth.users` | E-mailadres en inloggen. Beheert Supabase zelf |
| `profiles` | Wanneer het account is gemaakt, en de bevestiging van 16+ en de privacyverklaring |
| `heroes` | Per held één rij: naam, level, dag en hoofdstuk voor de lijst, en de hele save |
| `hero_backups` | Per held hoogstens vijf dagelijkse kopieën, en vijf saves die de speler niet koos |

## Wat kan het spel?

Een speler mag alleen zijn eigen rijen lezen. Schrijven kan niet rechtstreeks, alleen met deze functies:

| Functie | Wat het doet |
|---|---|
| `start_account` | Maakt het account compleet, met 16+ en de privacyverklaring |
| `save_hero` | Bewaart een held. Speelde een ander toestel verder, dan komt die save terug en kiest de speler |
| `keep_other` | Bewaart de save die de speler niet koos |
| `delete_hero` | Wist een held en zijn kopieën. Alleen het nummer blijft, zodat een ander toestel hem niet terugzet |
| `delete_account` | Wist het account en alles wat erbij hoort |

Een save van een oudere versie overschrijft nooit een save van een nieuwere versie.

## Hoe het opslaan werkt

- Het spel bewaart elke stap op de telefoon. Twintig seconden later, of als je het spel verlaat, gaat de nieuwste save online.
- Op het titelscherm en als je terugkomt in het spel kijkt het of een ander toestel verder speelde.
- Speelde alleen het andere toestel verder, dan komt die save op deze telefoon. Speelden ze allebei verder, dan kiest de speler.
- Is er geen leeg journal, of is de save van een nieuwere versie, dan blijft de held online wachten.
- Bij *Earlier saves* haalt de speler een eerdere save terug, behalve van een held van wie het verhaal voorbij is.

## Eenmalig instellen

**1. Supabase**

1. Maak een account op [supabase.com](https://supabase.com) en een project `ysmund-test`, regio **Frankfurt**.
2. Zet *Automatically expose new tables* uit.
3. Bewaar het databasewachtwoord in je wachtwoordkluis.

**2. Resend**

1. Maak een account op [resend.com](https://resend.com).
2. Voeg bij *Domains* `mail.ysmund.app` toe. Zet de regels die Resend toont in Cloudflare, bij DNS. Klik daarna op *Verify*.
3. Koppel Supabase bij *Settings → Integrations*, met afzender `beacon@mail.ysmund.app` en naam `Ysmund`. Dat vult de mailinstellingen van Supabase voor je in.

**3. De mail met de code**

Ga in Supabase naar *Authentication → Emails*. Plak [templates/code.html](templates/code.html) in **twee** sjablonen: *Confirm signup* en *Magic link*. Onderwerp: `Your code for Ysmund`.

**4. De tabellen**

Doe dit op je eigen computer, in de map van het spel. De *project ref* is het stukje voor `.supabase.co` in de Project URL.

```bash
npx supabase login
npx supabase link --project-ref <project ref>
npx supabase db push
```

Kijk daarna in Supabase bij *Advisors → Security*. Daar mag geen fout staan. Een waarschuwing dat ingelogde spelers de functies hierboven mogen gebruiken klopt: dat is de bedoeling.

**5. Aanzetten in het spel**

Zet de *Project URL* en de *publishable key* in [data/online.js](../data/online.js), bij `test`. De testversie, de app en het spel op je eigen computer gebruiken `test`. De release op `play.ysmund.app` gebruikt `live`; dat project maken we pas vlak voor er echte spelers komen. Voor de winkelversie van de app bouw je met `--app --live`.

**6. Het logboek (dashboard)**

Log één keer in op het spel of op `test.ysmund.app/dashboard/`. Voer daarna dit uit in Supabase, bij *SQL Editor*, met je eigen adres:

```sql
insert into private.admins
select id from auth.users where email = 'jouw@adres.nl';
```

Alleen accounts in die lijst zien de cijfers. De database geeft nooit namen, e-mailadressen of nummers van spelers mee.

## Sleutels

- **Mag in het spel en in de chat:** de *Project URL* en de *publishable key*.
- **Nooit in de repo of in de chat:** de *secret key*, het databasewachtwoord en de sleutel van Resend.

## Iets veranderen

Maak een nieuw bestand in `migrations/`, met datum en tijd ervoor. Pas een bestand dat al in Supabase staat niet meer aan. `node --test tests/database.test.js` test alles in een echte Postgres op je eigen computer, zonder Supabase.

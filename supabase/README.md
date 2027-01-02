# De database

Hier staan de tabellen voor accounts en de online kopie van je helden. De telefoon bewaart altijd eerst; de database is een back-up. Zolang er in `data/online.js` geen adres staat, laat het spel niets van accounts zien.

## Wat staat erin?

| Tabel | Inhoud |
|---|---|
| `auth.users` | E-mailadres en inloggen. Beheert Supabase zelf |
| `profiles` | Wanneer het account is gemaakt, en de bevestiging van 16+ en de privacyverklaring |
| `heroes` | Per held één rij: naam, level, dag en hoofdstuk voor de lijst, en de hele save |
| `hero_backups` | Per held hoogstens vijf dagelijkse kopieën, en vijf saves die de speler niet koos |

Spelers zonder account hebben geen rij in deze tabellen. Van hen staan er alleen cijfers per held in `private.guests`, met een willekeurig nummer en zonder naam. Het spel vertelt dat bij de eerste held. Zetten ze het uit in het menu, dan worden die cijfers losgemaakt: zonder nummer, afgerond en alleen met de week erbij, in `private.leftovers`. Hetzelfde blijft over als iemand een held of een account verwijdert.

## Wat kan het spel?

Een speler mag alleen zijn eigen rijen lezen. Schrijven kan niet rechtstreeks, alleen met deze functies:

| Functie | Wat het doet |
|---|---|
| `start_account` | Maakt het account compleet, met 16+ en de privacyverklaring |
| `save_hero` | Bewaart een held. Speelde een ander toestel verder, dan komt die save terug en kiest de speler |
| `keep_other` | Bewaart de save die de speler niet koos |
| `my_places` | Zegt hoeveel plekken het account heeft, en geeft een vrije plek aan een rustende held |
| `delete_hero` | Wist een held en zijn kopieën. Alleen het nummer blijft, zodat een ander toestel hem niet terugzet |
| `tally`, `tally_off`, `tally_left`, `tally_forget` | Cijfers over een held zonder account bewaren, losmaken (uitgezet of held verwijderd) en wissen. Ook zonder in te loggen |
| `is_admin` | Zegt of je een beheerder bent. Alleen dan toont het spel de knoppen om een held als bestand te bewaren en terug te halen |
| `report_fault` | Een fout in het spel melden, zonder wie het was. Ook zonder account |
| `faults`, `fault_solved` | De fouten bekijken en weghalen. Alleen voor beheerders |
| `dashboard`, `find_hero` | De cijfers, en één held opzoeken met zijn heldcode. Alleen voor beheerders |
| `delete_account` | Wist het account en alles wat erbij hoort |

Een save van een oudere versie overschrijft nooit een save van een nieuwere versie.

## Hoe het opslaan werkt

- Het spel bewaart elke stap op de telefoon. Twintig seconden later, of als je het spel verlaat, gaat de nieuwste save online.
- Op het titelscherm en als je terugkomt in het spel kijkt het of een ander toestel verder speelde.
- Uitloggen zet alle helden eerst online en haalt ze daarna van de telefoon. Inloggen haalt ze weer op. Lukt het online zetten niet, dan blijft die held op de telefoon, apart gehouden voor zijn eigen account.
- Helden die je zonder account maakte, gaan mee naar het account waarmee je inlogt.
- Speelde alleen het andere toestel verder, dan komt die save op deze telefoon. Speelden ze allebei verder, dan kiest de speler.
- Zonder account heb je 1 heldenplek, met account 3. Het maximum geldt voor het hele account, dus ook voor helden die je van een toestel haalde. Een held van wie het verhaal voorbij is telt niet mee.
- Past een held er niet bij, dan rust hij online tot er een plek vrij is. Er gaat niets verloren.
- Met het kruisje op het titelscherm haal je een held alleen van dit toestel. Hij blijft online staan, tot je hem bij *Your account* terughaalt.
- Is er geen leeg journal, of is de save van een nieuwere versie, dan blijft de held online wachten.
- Bij *Earlier saves* haalt de speler een eerdere save terug, behalve van een held van wie het verhaal voorbij is.

## Eenmalig instellen

**1. Supabase**

1. Maak een account op [supabase.com](https://supabase.com) en een project `ysmund-test`, regio **Frankfurt**.
2. Zet *Automatically expose new tables* uit.
3. Bewaar het databasewachtwoord in je wachtwoordkluis.

**2. Mail via Cloudflare**

1. Ga naar *Compute → Email Service → Email Sending*, kies *Onboard Domain* en dan `ysmund.app`.
2. Voeg bij *Email Routing → Destination addresses* je eigen e-mailadres toe en bevestig het. Met het gratis plan kun je alleen naar zulke adressen mailen; naar andere mensen kan het met het plan van $5 per maand.
3. Maak een API-token met alleen het recht *Email Sending: Edit*.
4. Vul in Supabase bij *Authentication → Emails → SMTP Settings* in:

| Veld | Waarde |
|---|---|
| Sender email | `beacon@ysmund.app` |
| Sender name | `Ysmund` |
| Host | `smtp.mx.cloudflare.net` |
| Port | `465` |
| Username | `api_token` |
| Password | het API-token |

**3. De mail met de code**

Ga in Supabase naar *Authentication → Emails*. Plak [templates/code.html](templates/code.html) in **twee** sjablonen: *Confirm signup* en *Magic link*. Onderwerp: `Your code for Ysmund`.

**4. De tabellen**

Doe dit op je eigen computer, in de map van het spel. De *project ref* is het stukje voor `.supabase.co` in de Project URL.

```bash
npx supabase login
npx supabase link --project-ref <project ref>
npx supabase db push --remote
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

Alleen accounts in die lijst zien de cijfers. De database geeft nooit e-mailadressen of nummers van spelers mee. Een naam zie je alleen als vijf spelers hem kozen, of als je een held opzoekt.

**Fouten in het spel:** gaat er bij een speler iets stuk, dan staat dat bij *Fouten in het spel*, met de plek in de code, de scène en het soort telefoon. Je ziet niet bij wie. Is een fout opgelost, haal hem dan weg; anders verdwijnt hij 30 dagen nadat hij voor het laatst gebeurde. De fouten zitten niet in de backup.

**Een speler helpen:** vraag om de heldcode, die onderaan in het menu van het spel staat, en zoek hem op in het logboek. Van een speler met een account kun je de held downloaden en in je eigen spel openen met *Bring back a hero from a file*. Die knop zien alleen beheerders.

**7. Turnstile: alleen mensen krijgen een code**

Zonder dit kan een robot duizenden codes laten mailen, naar wie hij wil en op jouw kosten. Je speler merkt er bijna nooit iets van.

1. Kijk of `https://test.ysmund.app/check` opent. Je ziet een lege pagina, en dat klopt.
2. Ga in Cloudflare naar *Turnstile* en kies *Add widget*. Naam: `ysmund-test`. Hostname: alleen `test.ysmund.app`. Mode: *Managed*.
3. Zet de **Site Key** in [data/online.js](../data/online.js) bij `test`, achter `human`. Die mag openbaar zijn.
4. Wacht tot die versie op `test.ysmund.app` staat, en log daar één keer in.
5. Zet pas daarna de controle aan in Supabase: *Authentication → Attack Protection → Enable Captcha protection*, kies *Turnstile* en plak daar de **Secret Key**. Zet die nergens anders neer.
6. Log nog een keer in, op het web, in het logboek en in de app.

Doe je stap 5 te vroeg, dan kan niemand een code krijgen. Zet de controle in Supabase dan weer uit. Het spel op je eigen computer en in de app gebruikt dezelfde pagina op `test.ysmund.app`. Zet daarom geen slot (Cloudflare Access) op `/check`.

**8. Inloggen met Apple (alleen in de iPhone-app)**

Nodig: het betaalde Apple-account, en het lidmaatschap moet actief zijn.

*Bij Apple*, op [developer.apple.com/account](https://developer.apple.com/account):

1. Schrijf je **Team ID** op (*Membership details*).
2. Ga naar *Certificates, Identifiers & Profiles → Identifiers*. Staat `app.ysmund.beacon` er nog niet, kies dan *+ → App IDs → App*, met *Explicit* en `app.ysmund.beacon`.
3. Zet bij die App ID **Sign in with Apple** aan en sla op.
4. Ga naar *Keys → +*. Naam: `Ysmund Sign in with Apple`. Vink *Sign in with Apple* aan, kies bij *Configure* `app.ysmund.beacon` en sla op.
5. Schrijf de **Key ID** op en download het `.p8`-bestand. Dat kan maar **één keer**. Bewaar het in je wachtwoordkluis, nooit in de repo of in een chat.

*In Supabase*, in `ysmund-test`:

6. *Authentication → Sign In / Providers → Apple*: zet aan, en vul bij **Client IDs** `app.ysmund.beacon` in. De *Secret Key* blijft leeg: die is alleen voor inloggen op het web.
7. *Edge Functions → Secrets*: voeg toe `APPLE_TEAM_ID`, `APPLE_KEY_ID` en `APPLE_PRIVATE_KEY`. In de laatste plak je de hele tekst van het `.p8`-bestand.
8. Zet op je Mac de functie erop: `npx supabase functions deploy apple-revoke`. Die laat Apple weten dat iemand zijn account verwijderde.

Daarna de app opnieuw op je iPhone zetten, met het nieuwe team: zie [app/README.md](../app/README.md).

Goed om te weten:

- Hetzelfde e-mailadres is hetzelfde account, of je nu met een code of met Apple inlogt.
- Verbergt een speler zijn adres bij Apple, dan komt hij alleen in de iPhone-app bij zijn account. Voor het web en Android moet er nog een knop komen om een eigen adres toe te voegen.
- Na een wijziging in `supabase/functions/` zet je de functie opnieuw online met de opdracht van stap 8. `git pull` alleen doet dat niet.
- Kan de functie Apple niet bereiken, dan wordt het account toch verwijderd. De speler leest dan hoe hij Ysmund zelf bij Apple weghaalt.
- Voor het echte project herhaal je stap 6 tot en met 8. Dezelfde sleutel kan.

**9. Backups**

Zie [BACKUP.md](BACKUP.md).

## Zie je een speler zonder account niet in het logboek?

Open het menu in de testversie. Onderaan staat na *Test:* waar de held blijft:

| Tekst | Betekenis |
|---|---|
| `guest · sent` | Verstuurd. Klik in het logboek op *Ververs* |
| `guest · counting is off` | *Count my heroes* staat uit, of de melding is nog niet gezien |
| `guest · other: ...` | De database weigert het. Meestal is `npx supabase db push --remote` nog nodig |
| `guest · offline` | Geen verbinding |
| `signed out: ...` | De held staat al bij een account en telt niet dubbel |

## Iemand extra heldenplekken geven

Kan nu met de hand, bijvoorbeeld voor testers. Later doet de aankoop in de winkel dit.

```sql
update public.profiles set extra_places = 2
where user_id = (select id from auth.users where email = 'iemand@adres.nl');
```

Bij de volgende keer dat het spel online kijkt, zijn de plekken er.

## Sleutels

- **Mag in het spel en in de chat:** de *Project URL* en de *publishable key*.
- **Mag ook:** de *Site Key* van Turnstile.
- **Nooit in de repo of in de chat:** de *secret key*, het databasewachtwoord, het API-token van Cloudflare, de *Secret Key* van Turnstile, het `.p8`-bestand van Apple, de sleutels van R2 en het wachtwoord van de backups.

## Iets veranderen

Maak een nieuw bestand in `migrations/`, met datum en tijd ervoor. Pas een bestand dat al in Supabase staat niet meer aan. `node --test tests/database.test.js` test alles in een echte Postgres op je eigen computer, zonder Supabase.

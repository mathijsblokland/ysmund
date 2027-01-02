# Ysmund als app

De game uit deze repo in een schil voor iPhone en Android, met [Capacitor](https://capacitorjs.com). De game zelf staat hier niet: `npm run build` haalt hem uit de map erboven, met kleine plaatjes.

## Op je iPhone zetten (Mac)

Nodig: Xcode uit de App Store, Node 24 of nieuwer, en je Apple ID. Een betaald account is pas nodig voor TestFlight en de App Store.

```sh
npm ci              # in de hoofdmap, een keer
cd app
npm ci              # een keer
npm run ios         # bouwt de game en opent Xcode
```

In Xcode:

1. Klik links op **App**, dan **Signing & Capabilities**, en kies bij **Team** je eigen naam.
2. Sluit je iPhone aan en kies hem bovenin.
3. Zet op je iPhone de ontwikkelaarsmodus aan: Instellingen > Privacy en beveiliging > Ontwikkelaarsmodus. De optie verschijnt pas als hij met Xcode verbonden is geweest.
   Kies het team van het **betaalde** Apple-account (`apple@ysmund.app`), niet *Personal Team*: inloggen met Apple werkt alleen daarmee. Staat het er niet bij, voeg het account dan toe onder *Xcode → Settings → Accounts*. Je iPhone zelf hoeft niet met dat account ingelogd te zijn.
4. Druk op de afspeelknop. De eerste keer vraagt je iPhone om de ontwikkelaar te vertrouwen: Instellingen > Algemeen > VPN en apparaatbeheer.

Een app die met een ander team is gemaakt, wil iOS soms niet vervangen. Verwijder hem dan eerst. **Log vooraf in**, want met de app verdwijnen ook de saves die niet online staan.

Kies altijd **eerst** het betaalde team en bouw dan pas. Bouw je een keer met *Personal Team*, dan legt Xcode de naam daar vast en kan het betaalde team hem niet meer gebruiken. Zo is `app.ysmund.game` verloren gegaan; daarom heet de app nu `app.ysmund.beacon`.

Staat de oude app (`app.ysmund.game`) nog op je iPhone? Log daar in, zodat je helden online staan. Verwijder hem pas als je ze in de nieuwe app ziet.

### Simulator en meldingen in Xcode

De simulator kan niet trillen; test dat op een echte iPhone. Staat er `To Native -> Haptics impact` in de log, dan heeft het spel wel om een tik gevraagd.

Deze regels in de log zijn ruis van Apple en geen fout in het spel: `UIKBDynamicRenderFactory`, `Unable to simultaneously satisfy constraints` (het toetsenbord), `Couldn't open ... .plist`, `WebPrivacy` en `makeImagePlus ... 'WEBP'` (de plaatjes verschijnen gewoon). Wel melden: `WebView process terminated`, of een regel die met `[error]` begint.

## Android

Nodig: Android Studio. `npm run android` bouwt de game en opent het project. Kies je telefoon en druk op de afspeelknop.

## Na een wijziging in de game

Draai `npm run ios` of `npm run android` opnieuw. Nieuw icoon? Draai eerst `node pictures.mjs`.

## Werkt hij nog?

Zet het label **build-app** op een PR. GitHub bouwt dan de app voor iPhone en Android en start hem in een iPhone-simulator. Een foto van het scherm staat bij die run onder **Artifacts**.

Het versienummer van de app is dat van het spel; `npm run next` past beide aan.

## Wat er in versie 1 zit

| Functie | Plugin |
|---|---|
| Saves ook bij de telefoon bewaren | Preferences |
| Trillen | Haptics |
| Een herinnering na drie dagen, als de speler dat wil | Local Notifications |
| Een held delen als bestand | Filesystem, Share |
| Inloggen met Apple, alleen op de iPhone | Eigen plugin in `CapacitorView.swift` |
| De terugknop van Android | App |

Geluid zit in de game zelf en heeft geen plugin nodig. Alles loopt via `js/device.js`.

## Voor de eerste release in een winkel

- [ ] Het app-ID nog een keer bevestigen: `app.ysmund.beacon`, van het domein `ysmund.app`; na de eerste upload kan het nooit meer veranderen. Het staat in `capacitor.config.json`, het Xcode-project, `android/app/build.gradle` en `strings.xml`.
- [ ] Een dienst voor live updates kiezen en de plugin inbouwen. Dat kan niet meer met een live update zelf.
- [x] Het havenicoon is gemaakt met de bron van 1024 pixels. Genereer de native iconen en opstartschermen met `node pictures.mjs` vanuit `app/`.
- [ ] De live database aanmaken, invullen in `data/online.js`, en bouwen met `--app --live`. Nu gebruikt de app de testdatabase.
- [ ] Privacyverklaring op de website, met een link in het spel (*What we keep*) en in beide winkels.
- [ ] iPhone: vooraf toestemming vragen voor *Count my heroes*. Apple vraagt dat ook voor anonieme gegevens (richtlijn 5.1.1). Op het web is het nu een melding.
- [ ] `PrivacyInfo.xcprivacy` en de privacylabels van Apple, en *Data safety* van Google: e-mailadres, spelgegevens en gebruikers-ID.
- [ ] Een testaccount voor de keuring, met een vaste code. De keurders kunnen de mail met de inlogcode niet lezen.
- [ ] Google: een webpagina waar je zonder de app je account kunt laten verwijderen.
- [ ] Android: de app een keer bouwen en op een echte telefoon inloggen, synchroniseren en offline spelen. Op de iPhone ook.
- [ ] De rest staat in `docs/release-plan.md`.

# Craften v3: vakken uitwerken

Craften moet een reden zijn om te reizen, te zoeken en te leren, en niet iets wat je op de markt koopt. Elk vak krijgt 50 recepten, verdeeld over craftlevel 1 tot 25. Een recept leer je door beter te worden, door een verhaal of door iets uit elkaar te halen. Gemaakte uitrusting krijgt een kwaliteit, van common tot legendary.

- Het hele plan, met tekeningen en commentaar: https://claude.ai/artifact/ETiKzd4VtvndezPJV2XyK9
- De recepten per vak: [cooking](recepten/cooking.md), [alchemy](recepten/alchemy.md), [smithing](recepten/smithing.md), [leatherwork](recepten/leatherwork.md), [runecraft](recepten/runecraft.md)
- Hoe recepten in de code staan, een recept maken en de opname: onderaan dit bestand. Het oude plan daarvoor: https://claude.ai/artifact/GsDd3Cc3tGyqKfwxJ5vN1f

Dit bestand houdt bij wat besloten is en hoe ver we zijn. Werk de stand bij in dezelfde PR als de stap zelf.

## Stand
- [x] PR 1 (#181): prijzen en kratten. Losse grondstoffen iets duurder, met prijs en voorraad die meebewegen met de markt. Losse grondstoffen uit een krat verkoop je niet met winst terug. De krat gezouten vis vraagt meer kabeljauw.
- [x] PR 2 (#184): de vorm in de data. Recepten krijgen `unlock` (level, master, story, apart, blueprint, experiment). Bewerkte materialen en onderdelen worden materialen met `made: true`. De receptcontrole controleert dat elk materiaal te krijgen is.
- [x] PR 3: bewerkte materialen (iron bar, cured leather, tallow, glass vial, rune chalk, silver blank). Bestaande recepten gaan ze vragen.
- [x] PR 4: levelkeuze en geruchten. Geruchten en de levelkeuze zijn klaar (#185); de levels tot 25 en het pad per vak zijn klaar (4b). Bij elk craftlevel kies je één van twee recepten die je nog niet kent; de ander wordt een gerucht. Het Recipe Book toont geen onbekende recepten meer met hoe je ze leert, maar drie stappen: nog nooit van gehoord (alleen geteld), gerucht (naam en per manier die je kent één vage hint) en bekend. Ontwerp: pagina "Recepten: geruchten" op het canvas (R1, R2).
- [x] PR 5: uit elkaar halen, versie 2. Elk wapen en harnas kan het, met een onderdeel als opbrengst. Blauwdrukken als vondst.
- [x] PR 6: kwaliteit (common tot epic) op wapens, gear, sieraden en gereedschap. Hier ligt het meeste risico voor saves: `npm run alles`.
- [x] PR 7: vijanden en plekken. Elke vijand laat iets vallen; voorraad per plek die bijvult. De 26 nieuwe grondstoffen.
- [x] PR 8: Koken gevuld (48 recepten, reisvoedsel voor de crew), proeven (stalletje, herders, pelgrims) en het verhaalwoord `rumour`.
- [x] PR 8b: nieuwe effecten. Uitrusting, gereedschap in je Pack, condities en werk aan je kar geven `passive` zoals een talent; `vs` (meer schade tegen beesten, mensen of de Stilte); gereedschap (`kind: 'tool'`: +1 op een vak, één vondst meer, epic zonder zeldzaam materiaal); 13 nieuwe condities (stoneskin, fortune, phoenix…); nieuwe passives `twoCards`, `cleave`, `phoenix`; een drankje met een conditie werkt ook in een gevecht; kar-werk (`makes: { cart }`).
- [x] PR 9: Alchemie gevuld (49 recepten): distilled spirit, lamp oil en sulphur powder als bewerkt materiaal; bommen, ijs- en stormflessen, drankjes met de nieuwe condities, en drie gereedschappen.
- [x] PR 10: Smeden gevuld (49 recepten): rivets, blade blank, shield boss, steel bar, mail rings, copper wire en frost steel als bewerkt materiaal; wapens en harnas met een eigen karakter, gereedschap en drie keer werk aan je kar.
- [x] PR 11: Leerwerk gevuld (54 recepten): leather straps, bowstring, waxed cord, parchment en hard leather als bewerkt materiaal; bogen, stille kleding, gereedschap, een grotere Pack (passive `packRoom`) en vier keer werk aan je kar.
- [x] PR 12: Runen gevuld (54 recepten): rune stone, rune inlay, rune paper en spell glass als bewerkt materiaal; runen om voor te lezen, staven voor de Mage, bedels met een eigen effect, gereedschap en drie keer werk aan je kar.
- [x] PR 13: antwoorden van 31 december verwerkt. Bewerkte materialen geven er 1 (reisvoedsel niet); kortere reizen van wat je maakte tellen samen hoogstens 1 dag; proeven geeft een gerecht van de streek (`taste` in data/crafting.js). IJzeren wielen en de herstelrune slijten wel, maar langzamer: `sturdy: 0.5`, je kar slijt half zo snel (de slijtage uit #203).

Besluiten van 31 december:
- Level 25 voor 348 ervaring blijft. Slopen kan overal. Vijanden laten alleen materialen achter.
- Wapens tot +3 schade, harnas tot armour 3: hogere recepten verschillen door hun effect. Bommen tot 10 schade blijven.
- Later: echte eigenschappen (passives) bij rare en epic, in plaats van +1 op een skill.
- Later: voorwerpen die in een verhaal iets openen (Watch Seal, Spirit Rune, Gate Key).
- Eerst mergen en spelen; daarna verhalen die recepten leren of er een gerucht over geven, en de meesters.
- [x] PR 14: verhalen met recepten (31 december). 17 city- en road events: 9 leren een recept, 9 geven een gerucht, 6 brengen iets om uit elkaar te halen. Slopen is geen toets meer, en de game toont de kansen niet (`scrap` in data/crafting.js). Het lukt met 65% (+5% per punt Craft, hoogstens 90%): dan houd je elk onderdeel met 70% kans (minstens één), en leer je het recept met 35% (+5% per Craft, hoogstens 60%). Mislukt het, dan houd je één onderdeel. Wat je niet leerde, blijft een gerucht. Minder events: onderweg 15 / 25 / 40% (+10% 's nachts, `roadEvent` in data/world.js), in de stad 20%.
- [x] Condities voor jou en vijanden (1 januari): Wounded, Poisoned, Frostbitten, Blinded, Disarmed, Sundered, Marked (`foe` in data/rules.js); wapens, bommen en vijanden geven ze (`causes`).
- [x] Eigenschappen (1 januari): rare en epic gear krijgt een willekeurige eigenschap die bij het slot past (`quality.traits` en `traitsFor` in data/crafting.js), in plaats van +1 op een skill. Nieuwe passives `critDmg`, `leech`, `sureHit`.
- [x] D (1 januari): voorwerpen in verhalen. Het keuzewoord `uses` toont een keuze alleen als je het voorwerp bij je hebt (ook rare/epic), met "With your …". Zeven keuzes: Watch Seal, spirit rune/bell, reading rune/Elder Script, Gate Key, seeing stone/Seer's Circlet, Tide Charm, Diplomat's Chain. `item.x` telt finere versies mee.
- [x] Meesters (1 januari, #227): vijf meesters (smid in Greyhold, Greta, Old Hakon in Hvitmark, Sister Maren en Brother Tomas in Saltmere). Drie lessen voor crowns (25 tot 110, vanaf een craftlevel), het mooiste recept voor een gunst. Recepten krijgen `unlock: 'master'`.
- [x] Recepten minder makkelijk (1 januari): werk op de kade, bij de bonthandelaar en aan het gilde-aambeeld leert het recept pas na twee dagen werk (`shifts_*`, één dienst per dag). Geen losse recepten meer op de markt: mulled wine leert Greta, de healing draught Sister Maren, en de blauwdrukken voor lockpicks en het kar-harnas liggen te koop aan de bar (Lamp and Pick, Frozen Kettle; lezen is een Lore-toets). Het verband van de jagers alleen voor vrienden (rep). Drie events zijn een toets: mislukt geeft een gerucht.
- [ ] Daarna: de legendes (H4), met beacon ash en de legend-kwaliteit; ze hangen aan hoofdstuk 4.

## Besluiten

| Datum | Besluit | Waarom |
|---|---|---|
| 30-12-2026 | 50 recepten per vak, op craftlevel 1 tot 25 | Met 20 ben je snel klaar als je je op één vak richt |
| 30-12-2026 | Geen rangen, alleen een minimaal craftlevel per recept. Legend-recepten hangen aan een verhaal | Een nieuw hoofdstuk kan op elk level recepten bijzetten, zonder dat je in hoofdstuk 4 al "klaar" bent |
| 30-12-2026 | Bij een nieuw craftlevel kies je één van twee recepten die je nog niet kent; de ander kun je later nog vinden. Geen aparte craftboom | Groei die je merkt, zonder een tweede boom naast de klassenboom. Het Recipe Book toont je pad |
| 30-12-2026 | Kwaliteit (common, uncommon, rare, epic, legendary) alleen op wapens, gear, sieraden en gereedschap | Bij voedsel en drankjes telt een extra stuk al |
| 30-12-2026 | Een seizoen voegt recepten, grondstoffen, plekken en meesters toe, geen sterkere voorwerpen. Legend is niet sterker dan epic | Alles groeit mee met je heldenlevel. Zo blijft het binnen de regel tegen pay to win |
| 30-12-2026 | Basisgrondstoffen blijven los te koop, iets duurder. Prijs en voorraad volgen wat er in de stad speelt (geen vis als de haven dicht ligt) | Nooit vastlopen, en zelf zoeken loont toch |
| 30-12-2026 | Een krat opent tot 10 losse | Eén getal dat je kunt onthouden |
| 30-12-2026 | Het Recipe Book verraadt niet meer waar je een recept leert. Een recept is onbekend (alleen geteld), een gerucht (vage hint per manier die je tegenkwam) of bekend. De hint wordt concreter als je de plek kent; te hoog level geeft "Too hard for you yet" | Ontdekken moet ontdekken blijven, ook als er meerdere manieren zijn |
| 30-12-2026 | Crew die voor je craft komt later | Eerst de recepten. Het idee staat in het plan |

## Hoe je recepten leert
Het Recipe Book toont alleen recepten waarvan je hebt gehoord. Elke manier hieronder kan een gerucht geven (je ziet het voorwerp, iemand noemt het, het was de andere kaart bij een levelkeuze); het boek toont dan alleen de hint van die manier.

1. **Levelkeuze:** bij elk nieuw craftlevel twee recepten, je kiest er één.
2. **Een meester** in de stad: crowns voor eenvoudige recepten, een gunst of quest voor zware.
3. **Uit elkaar halen** bij de juiste werkplek: je leert het recept en houdt een onderdeel over.
4. **Blauwdrukken:** een vondst bij vijanden, kisten en zoektochten. Lezen vraagt Lore.
5. **Verhalen en events:** elk hoofdstuk heeft er een paar, en de legend-recepten.
6. **Experimenteren:** voor eenvoudige recepten.

## Van grondstof tot eindproduct
Grondstof → bewerkt materiaal → onderdeel → eindproduct. Een zwaard vraagt een blade blank (smid, uit iron bar) en een hilt (leerbewerker, uit cured leather). Vakken hebben elkaar dus nodig. Wie het zwaard sloopt, leert het recept en krijgt een onderdeel terug.

## Kwaliteit
| Kwaliteit | Hoe | Extra |
|---|---|---|
| Common | Toets gehaald | Het basisvoorwerp |
| Uncommon | 2 boven de moeilijkheid, of een ×2 | +1 op één getal |
| Rare | 4 boven, of ×2 met craftlevel 8+ | +1 en één eigenschap |
| Epic | Rare + een zeldzaam onderdeel + craftlevel 15 en meestergereedschap | +2 en een eigenschap |
| Legendary | Alleen een legend-recept uit een verhaal | Eigen naam, uiterlijk en effect; niet sterker dan epic |

Het slechtste onderdeel is het plafond. In de data krijgt een voorwerp een achtervoegsel (`silver_blade~rare`), zodat een oude save gewoon laadt.

## Nieuwe grondstoffen (26)
wood, stone, barley, honey, reindeer milk, venison, bone, sinew, feather, seabird eggs, eel, seal hide, seal oil, bear meat, bear hide, bear heart, wolf pelt, ice bear pelt, copper ore, lead, sulphur, nightshade, snake venom, quicksilver, gold leaf, beacon ash (hoofdstuk 4). Waar je ze vindt, staat in het plan.

## Hoe recepten in de code staan
Een vak staat in `data/crafts/<vak>.js` en begint met `RECIPES({ craft: 'cooking', recipes: { ... } })`. Materialen staan in `data/crafts/materials.js`, in `MATERIALS({ ... })`. Welke woorden een recept heeft en wat ze doen, staat bovenin `js/crafts.js`. Een woord dat daar niet staat, of een recept zonder `needs`, `test` of `makes`, geeft meteen een fout met vak en recept.

`data/crafting.js` houdt de regels van de werkplaats: werkplekken per plaats, craftlevels, hoe prijzen dalen. Aan het eind voegt het de bestanden in `data/crafts/` samen tot wat de engine leest.

`npm run receptcontrole` leest alles en meldt per recept wat niet klopt (FOUT) of wat je even moet bekijken (LET OP): een materiaal dat niet bestaat of nergens te krijgen is, een voorwerp zonder naam of beeld, een recept dat geen verhaal leert, materialen die meer waard zijn dan wat je maakt. `npm run snel` draait hem vanzelf als je iets aan het craften verandert.

`unlock` zegt hoe je een recept leert (`start`, `class`, `rogue`, `story`, `master`, `level`, `apart`, `blueprint`, `experiment`); de receptcontrole kijkt of dat klopt. `makes: { mat: 'iron_bar', count: 1 }` maakt een materiaal voor je voorraad; dat materiaal krijgt `made: true` in `materials.js`.

Nieuw in de taal van de verhalen: `made.lockpicks >= 3` (zo vaak goed gemaakt) en `craft.smithing >= 2` (je craftlevel in dat vak).

## Een nieuw recept maken
1. Zet een blok in het bestand van het vak, bijvoorbeeld `data/crafts/cooking.js`. Neem een recept dat erop lijkt als voorbeeld.
2. Maakt het iets nieuws dat geen winkel verkoopt, zet het voorwerp dan in het recept (`item: { name, text, kind, ... }`) en `makes: 2`. Verkoopt een winkel het al, dan `makes: { item: 'firepot' }`.
3. Laat een verhaal het leren (`recipe: 'naam'`), of geef het `known`, `takeApart` of `rogue: true`.
4. `npm run receptcontrole`, dan `npm run receptenkaart` om het te zien, dan `npm run craft-record` (je hebt craften bewust veranderd).

## De opname
`tests/craft-record.json` onthoudt per recept wat het vraagt, maakt en waard is, wat het voorwerp doet en heet, waar materialen vandaan komen, de regels van de werkplaats, en wat er gebeurt als je elk recept maakt: goed, extra goed (een ×2), met een extra stuk door je craftlevel, en mislukt. `npm test` speelt de opname af (`tests/craft-record.test.js`).

| Wat | Commando |
|---|---|
| Craften bewust veranderd: nieuwe opname maken (een paar seconden) | `npm run craft-record` |
| Alleen de opname afspelen | `node --test tests/craft-record.test.js` |

- **Ombouwen:** maak géén nieuwe opname. Faalt de test, dan zit de fout in de ombouw.
- **Craften bewust veranderd:** maak een nieuwe opname en zet hem in dezelfde PR.

## Wat de opname niet ziet
De volgorde van de lijsten waaruit je materialen trekt telt wél mee: een worp kiest een plek in de lijst, dus een andere volgorde geeft een andere vondst. Die volgorde volgt sinds de ombouw het materialenbestand.

- **De volgorde van recepten tussen vakken.** Binnen een vak telt de volgorde wel: de eerste passende hint bij experimenteren hangt ervan af. Na de ombouw staan de vakken achter elkaar, in plaats van door elkaar.
- **De volgorde van de Rogue-trucs.** Het spel vraagt alleen óf iets een truc is.
- **Het scherm** van de werkplaats en het Recipe Book: daar hebben andere tests (`crafting`, `recipes`, `class-crafts`) het over.

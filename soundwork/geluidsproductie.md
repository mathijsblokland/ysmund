# Geluidsproductie: 62 geluiden

De lijst achter de [geluidsstudio](README.md). Eén rij is één geluid.

- **Moment** vertelt wanneer je het in het spel hoort, en wat je dan moet voelen.
- **Opdracht** gaat in het Engels naar ElevenLabs. Beschrijf wie, wat en waar, in de volgorde waarin het gebeurt, met het gevoel erbij.
- **Soort** bepaalt welke regel van de [masterprompt](bron.mjs) erachter komt. Samen is het hoogstens 450 tekens.

## Kaarten, munten en menu (8)

| Nr | ID | Waar | Moment | Soort | Sec | Opdracht |
|---:|---|---|---|---|---:|---|
| 01 | `card_flip` | Kaart omdraaien | Je draait een Fate Card om. Heel vaak te horen, dus kort en prettig. | kort | 0.6 | A heavy gilded tarot card flipped over on an old oak table: crisp paper snap, soft slide, and the faintest sparkle of magic as it lands. |
| 02 | `card_shuffle` | Kaarten schudden | Je lotsdek wordt geschud, aan het begin van een gevecht. | kort | 1.8 | An enchanted deck of thick old tarot cards shuffled by skilled hands on an oak table, a fast paper flutter ending in one neat tap. |
| 03 | `test_good` | Test geslaagd | Je haalt een vaardigheidstest. Een klein geluksmoment: helder, licht en trots. | magie | 1.2 | Success reward: a bright, high, ascending sparkle of three crystal bell notes in a major key over a soft warm harp shimmer, joyful, hopeful and gentle on the ears. |
| 04 | `test_bad` | Test mislukt | Je haalt een test net niet. Jammer, maar niet zwaar: je mag verder. | magie | 1 | Failure cue: two soft descending wooden marimba notes in a minor key, a spark of magic fizzling out like a candle, a gentle and slightly playful let-down. |
| 05 | `coins` | Goud erbij of eraf | Je verdient of betaalt kronen. | kort | 0.9 | A handful of old gold and silver crowns poured into a leather pouch, rich satisfying metallic clinks with a warm jingle, treasure found on an adventure. |
| 06 | `level_up` | Nieuw level | Je held stijgt een level. Het grootste feestmoment van het spel. | magie | 2.8 | Triumphant level up: a rising swirl of golden magic, a warm horn and harp swell in a major key, blooming into a bright shimmering bell chord, heroic and proud. |
| 07 | `drink` | Drankje of eten | Je drinkt een toverdrank of eet iets. | kort | 1.6 | A cork pops from a small glass potion bottle, two quick gulps, then a soft bubbling magical shimmer as the potion starts to work. |
| 08 | `page` | Bladzijde of paneel | Je bladert in je dagboek of opent een ander scherm. | kort | 0.7 | One large parchment page turned in an ancient leather-bound spellbook, a soft crisp rustle with a light airy finish. |

## Achtergrond (12)

| Nr | ID | Waar | Moment | Soort | Sec | Opdracht |
|---:|---|---|---|---|---:|---|
| 09 | `amb_harbour` | Haven, Sunken Quay, wrak, Skerry Point, zoutvlakte | Je loopt door de haven van Ysmund. | lang | 20 | A frozen fantasy harbour at dusk: dark waves lapping against wooden longships, ropes and masts creaking, ice floes knocking together, distant gulls and a faraway ship bell. |
| 10 | `amb_town` | Plein, wachttoren, Hvitmark, straten van Greyhold en Saltmere | Je bent buiten in een stad of kamp. | lang | 20 | A small medieval fantasy town in snow: a distant blacksmith, a creaking inn sign, a cart on cobbles, muffled murmuring townsfolk, a raven and a cold breeze between the houses. |
| 11 | `amb_tavern` | Herbergen, dobbelen, armworstelen, bruiloft | Je zit veilig binnen, bij het vuur. | lang | 20 | A cosy crowded fantasy tavern on a winter night: a big crackling hearth, warm murmuring adventurers, clinking tankards, soft laughter, chairs creaking and wind outside the shutters. |
| 12 | `amb_icewood` | IJswoud en sneeuw | Je reist door het betoverde ijswoud. | lang | 20 | An enchanted frozen pine forest at twilight: soft wind in snowy branches, trees cracking with frost, an owl, a distant wolf, and faint glassy whispers of old magic in the air. |
| 13 | `amb_coast` | Kustweg | Je reist langs de kliffen. | lang | 20 | A wild northern cliff road: huge waves booming on rocks far below, salty gusts of wind, a sea eagle crying, and a lonely, adventurous feeling of a long journey. |
| 14 | `amb_pass` | Bergpas | Je steekt de bergen over in de sneeuwstorm. | lang | 20 | A high mountain pass in a blizzard: deep howling wind rising and falling between the peaks, snow hissing over ice, a distant avalanche rumble, epic and dangerous. |
| 15 | `amb_mine` | Mijn, kristalgalerij, The Singing Deep | Je daalt af in de oude mijn, waar de kristallen zingen. | lang | 20 | An ancient dwarven-style mine deep under a mountain: echoing water drops, groaning timber, a low rumble from below, and glowing crystals humming softly like a distant choir. |
| 16 | `amb_ruin` | Drowned Spire, ijsschrijn, kelders | Je verkent een verdronken toren of ruïne. | lang | 20 | Inside a half-drowned haunted wizard tower: water dripping and sloshing in the dark, wind moaning through broken walls, chains swaying, ghostly echoes far away, mysterious. |
| 17 | `amb_hall` | Abdij, leeszaal, stille huizen | Je bent op een stille, oude plek. | lang | 20 | A silent candlelit abbey library full of old spellbooks: soft candle flames, a slow wooden creak, a page turning far away, quiet wind behind stained glass, peaceful and sacred. |
| 18 | `amb_forge` | Smederij | Je bent bij de smid of maakt zelf iets. | lang | 20 | A busy fantasy blacksmith forge: roaring coals, big leather bellows breathing, a hammer ringing in steady rhythm on an anvil in the back, hot metal hissing in water. |
| 19 | `amb_beacon` | Vuurbaken, kampvuur, goede eindes | Het baken brandt weer. Hoop en warmte. | lang | 20 | A great magical beacon fire burning on top of a lighthouse: strong warm flames, a soft golden hum of ancient magic, wind and sea far below, hopeful and majestic. |
| 20 | `amb_silence` | Pale Silence, Heartstone, donkere eindes | De grote dreiging is dichtbij. Kippenvel. | lang | 20 | The lair of an ancient ice spirit: a deep cold breathing drone, ice slowly cracking, faint ghostly voices whispering backwards, a chilling and beautiful sense of dread. |

## Aanvallen (15)

| Nr | ID | Waar | Moment | Soort | Sec | Opdracht |
|---:|---|---|---|---|---:|---|
| 21 | `atk_blade` | Zwaard, Silver Blade, Oathblade | Jij slaat toe met een zwaard. Alleen de zwaai. | kort | 0.8 | A heroic knight's longsword drawn through the air in one powerful swing: a clear steel ring and a sharp full whoosh. |
| 22 | `atk_dagger` | Dolk, stiletto, aanval uit de schaduw | Jij steekt snel en stil toe. | kort | 0.6 | A rogue strikes from the shadows: a quick cloak rustle and a fast thin dagger slash, sharp and sneaky. |
| 23 | `atk_axe` | Bijl en War Axe | Jij haalt uit met een zware bijl. | kort | 1 | A huge viking war axe swung with both hands: a slow heavy whoosh building in power, leather grip creaking. |
| 24 | `atk_spear` | Speer | Jij stoot met een speer. | kort | 0.7 | A long war spear thrust forward by a warrior: a fast piercing whoosh with a short wooden shaft vibration. |
| 25 | `atk_blunt` | Pestle Mace en blote handen | Jij haalt uit met een knots of je vuist. | kort | 0.8 | A heavy iron mace swung in a wide arc: a deep, weighty, rolling whoosh. |
| 26 | `atk_bow` | Bogen en alle schoten | Jij schiet een pijl af. | kort | 1.1 | An elven-style longbow: the wood tightens, the string snaps loose with a strong twang, and the arrow whistles away. |
| 27 | `atk_magic` | Staf, Ash Wand, gewone spreuk | Jij spreekt een spreuk uit. | magie | 1.3 | A wizard casts an arcane bolt: magic energy gathers in a rising glowing hum, then bursts out with a bright crackling whoosh and a sparkling tail. |
| 28 | `atk_throw` | Vial Launcher en gegooide flesjes | Jij gooit een flesje van de alchemist. | kort | 1.2 | An alchemist throws a glass vial: a short spinning whoosh, glass shattering on stone, and a bubbling hiss of magical acid. |
| 29 | `atk_fire` | Vuurspreuken en Ember Breath | Jij gooit vuur, of spuwt het als een draak. | magie | 1.4 | A roaring fireball spell: flames ignite with a deep whoof, rush forward like dragon breath, and leave crackling embers. |
| 30 | `atk_frost` | Vorstspreuken en Frost Flask | Jij bevriest een vijand. | magie | 1.4 | An ice spell freezes everything: a glittering blast of cold wind, then crystals growing fast with bright glassy crackles. |
| 31 | `atk_blast` | Firepot en Grand Detonation | Een grote ontploffing. | kort | 2 | A magical fire bomb explodes: a huge deep boom with a punchy shockwave, roaring flames, and burning debris raining down on stone. |
| 32 | `atk_block` | Verdedigen en schild | Je heft je schild. | kort | 0.7 | A sturdy round viking shield raised and braced: solid wood and iron thunk, strong and safe. |
| 33 | `atk_miss` | Mis | Een klap die naast gaat. | kort | 0.7 | A weapon swings and misses: one empty light whoosh passing close by, then a quick boot slide in snow. |
| 34 | `atk_smoke` | Rook, afleiden, vluchten | Je verdwijnt in de rook. | kort | 1.4 | A rogue's smoke bomb: a soft pop, a thick magical puff of smoke, and light footsteps running away through snow. |
| 35 | `heal` | Genezen | Je krijgt leven terug. | magie | 1.8 | A healing spell: a warm golden glow rising with soft harp notes and gentle sparkles, like sunlight and a relieved breath, comforting. |

## Inslag (3)

| Nr | ID | Waar | Moment | Soort | Sec | Opdracht |
|---:|---|---|---|---|---:|---|
| 36 | `hit_body` | Raak op mens of dier, en op je held | Een klap is raak. | kort | 0.5 | A powerful fantasy combat hit on a body in leather and fur: a deep punchy thud with a short snappy attack. |
| 37 | `hit_armour` | Raak op pantser of schild | Een klap op metaal. | kort | 0.7 | A sword strikes heavy plate armour: a strong metallic clang with a deep punch and a few bright sparks. |
| 38 | `hit_ice` | Raak op de Silence en op schubben | Een klap op betoverd ijs. | kort | 0.9 | A weapon smashes into enchanted ice armour: a hard crystal crack, then glittering shards tinkling onto stone. |

## Vijanden (24)

| Nr | ID | Waar | Moment | Soort | Sec | Opdracht |
|---:|---|---|---|---|---:|---|
| 39 | `foe_wolf_attack` | Frost Wolf: aanval | De vijand valt je aan. | wezen | 1.2 | A giant frost wolf lunges: a savage deep snarl and a snapping bite, icy breath. |
| 40 | `foe_wolf_hurt` | Frost Wolf: geraakt | Jij raakt de vijand. | wezen | 0.8 | A giant frost wolf is wounded: a sharp angry yelp turning into a growl. |
| 41 | `foe_wolf_end` | Frost Wolf: einde | De vijand is verslagen. | wezen | 2 | A giant frost wolf is defeated: a fading howl, then its heavy body drops into soft snow and turns to frost. |
| 42 | `foe_bear_attack` | Great White Bear: aanval | De vijand valt je aan. | wezen | 1.2 | A monstrous white bear attacks: a massive chest-shaking roar and a heavy paw swipe. |
| 43 | `foe_bear_hurt` | Great White Bear: geraakt | Jij raakt de vijand. | wezen | 0.8 | A monstrous white bear is wounded: a short furious bellow of pain. |
| 44 | `foe_bear_end` | Great White Bear: einde | De vijand is verslagen. | wezen | 2 | A monstrous white bear is defeated: a long tired groan and an enormous body crashing down in the snow. |
| 45 | `foe_crawler_attack` | Deepcrawler: aanval | De vijand valt je aan. | wezen | 1.2 | A giant armoured cave insect attacks: clicking mandibles, rushing legs on stone and a wet hiss. |
| 46 | `foe_crawler_hurt` | Deepcrawler: geraakt | Jij raakt de vijand. | wezen | 0.8 | A giant armoured cave insect is wounded: a harsh screech and a cracking shell. |
| 47 | `foe_crawler_end` | Deepcrawler: einde | De vijand is verslagen. | wezen | 2 | A giant armoured cave insect is defeated: a dying hiss, legs curling and scraping, and its shell collapsing on stone. |
| 48 | `foe_man_attack` | Doorman, Jorik, en mannen onder rovers, smokkelaars, speerdragers en Lampwardens: aanval | De vijand valt je aan. | stem | 1.2 | A tough male bandit attacks: a short fierce battle shout with full strength. |
| 49 | `foe_man_hurt` | Doorman, Jorik, en mannen onder rovers, smokkelaars, speerdragers en Lampwardens: geraakt | Jij raakt de vijand. | stem | 0.8 | A tough male bandit is hit: a short deep grunt of pain, breath knocked out. |
| 50 | `foe_man_end` | Doorman, Jorik, en mannen onder rovers, smokkelaars, speerdragers en Lampwardens: einde | De vijand is verslagen. | stem | 2 | A tough male bandit is defeated: a low groan, his weapon clatters down, and he drops to his knees in snow. |
| 51 | `foe_woman_attack` | Vrouwen in dezelfde groepen, en bij Mira's Crew: aanval | De vijand valt je aan. | stem | 1.2 | A fierce female pirate attacks: a short strong battle shout with full strength. |
| 52 | `foe_woman_hurt` | Vrouwen in dezelfde groepen, en bij Mira's Crew: geraakt | Jij raakt de vijand. | stem | 0.8 | A fierce female pirate is hit: a short grunt of pain through clenched teeth. |
| 53 | `foe_woman_end` | Vrouwen in dezelfde groepen, en bij Mira's Crew: einde | De vijand is verslagen. | stem | 2 | A fierce female pirate is defeated: a tired groan, her blade clatters down, and she drops to her knees in snow. |
| 54 | `foe_hollow_attack` | Hollowed, Hollowed Miner en Barrow Shade: aanval | De vijand valt je aan. | wezen | 1.2 | A frozen undead warrior attacks: a hollow ghostly moan rising into a rasping scream, ice cracking in its joints. |
| 55 | `foe_hollow_hurt` | Hollowed, Hollowed Miner en Barrow Shade: geraakt | Jij raakt de vijand. | wezen | 0.8 | A frozen undead warrior is hit: a hollow rasp and brittle ice splitting. |
| 56 | `foe_hollow_end` | Hollowed, Hollowed Miner en Barrow Shade: einde | De vijand is verslagen. | wezen | 2 | A frozen undead warrior is defeated: a long last breath as its spirit escapes in a soft whisper, and icy bones crumble. |
| 57 | `foe_silence_attack` | The Pale Silence: aanval | De vijand valt je aan. | magie | 1.2 | An ancient ice god strikes: all sound is sucked away in a reverse swell, then a colossal freezing shockwave. |
| 58 | `foe_silence_hurt` | The Pale Silence: geraakt | Jij raakt de vijand. | magie | 0.8 | An ancient ice god is wounded: an unearthly wail like a choir in a storm, and deep ice cracking. |
| 59 | `foe_silence_end` | The Pale Silence: einde | De vijand is verslagen. | magie | 3 | An ancient ice god is defeated: a mountain of ice shatters slowly, a spirit sighs, and warm light and birdsong return. |
| 60 | `foe_lamplighter_attack` | The Lamplighter: aanval | De vijand valt je aan. | stem | 1.2 | A mad old cult leader raises a cursed black lamp: a hoarse furious cry and a dark pulsing hum of evil magic. |
| 61 | `foe_lamplighter_hurt` | The Lamplighter: geraakt | Jij raakt de vijand. | stem | 0.8 | A mad old cult leader is hit: a pained gasp while the magic of his cursed lamp flickers and buzzes. |
| 62 | `foe_lamplighter_end` | The Lamplighter: einde | De vijand is verslagen. | stem | 2 | A mad old cult leader is defeated: a last rattling breath, then his cursed lamp shatters and dark magic rushes out. |

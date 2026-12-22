# Ysmund: The Dark Beacon
## Productieboek voor 203 illustraties

**Eerste proef · 01** — Kijk bij het flakkerende baken of de open ijzeren schaal herkenbaar blijft, of het vuur klein genoeg is en of de huizen onder de klif nog leesbaar zijn op telefoonformaat. Gebruik dezelfde kustlijn in 02, nu met een nauwelijks zichtbare flakkering. Met 03 bepaal je de hoogte en schilderstijl van de vijf speelbare figuren.

### Werkwijze

1. Begin per soort beeld een gesprek met de Engelse [masterprompt](masterprompt.md). Gebruik de lijst hieronder als naslag. Stuur steeds één opdracht uit het bijbehorende tekstblok.
2. De voorgestelde volgorde zet bruikbare referenties vooraan binnen elke prioriteit. Geef alleen eerder goedgekeurde beelden mee. Een bestandsnaam op zichzelf levert geen visuele referentie op. Bij de kaart mag je een selectie maken.
3. Bewaar de transparante PNG als origineel. De naam zonder extensie is de beeld-ID. Na goedkeuring komt er één spelbestand in `images/` met een expliciete verwijzing in `data/images.js`. Zie [werkwijze](README.md).
4. De tabel in dit bestand houdt de gedeelde voortgang bij. Bewerk de status op een PR-branch en draai `node artwork/sync.mjs` vanuit de projectmap. De HTML-versie kan ook lokale wijzigingen exporteren.

### Omvang en formaat

| Prioriteit | Inhoud | Aantal | Volgnummer |
| --- | --- | ---: | --- |
| 1 | Hoofdpad, titel, intro en held | 17 | 01–17 |
| 2 | Zijpaden, overige eindes, portretten en vijanden | 31 | 18–48 |
| 3 | Klassen, achtergronden en kaartachterzijde | 12 | 49–60 |
| 4 | Fase B, de caravan en hoofdstuk 2 | 93 | 61–153 |
| 5 | Eigen beelden voor stad- en road events | 50 | 154–203 |

| Toepassing | Verhouding uit de lijst | Voorgestelde export in px | Aantal |
| --- | --- | --- | ---: |
| Intro, scènes en eindes | 16:9 | 1920 × 1080 | 98 |
| Volken, portretten, vijanden en kaarten | 3:4 | 1200 × 1600 | 37 |
| Klassen, achtergronden, voorwerpen en grondstoffen | 1:1 | 1024 × 1024 | 59 |
| Wereldkaart en voertuigen | 4:3 | 1600 × 1200 | 8 |
| Titelbeeld | 9:16 | 1080 × 1920 | 1 |

De verhoudingen en namen liggen vast in de aangeleverde lijst. Pixelmaten, volgorde en details zoals kadrering, slijtage en kijkrichting zijn voorstellen. Voor Rimewild ontbreekt een exacte kaartindeling. Behandel de plaatsing als schets tot de spelgeografie bekend is.

### Inpassing in de game

- Op `develop` hebben 57 van deze beelden een plek in de huidige schermen. Dat zijn de eerste 60 behalve acht losse portretten en één kaartachterzijde, aangevuld met de zes rugzakvoorwerpen. De 36 overige beelden zijn gepland. Een plek in de interface zegt niets over de productiestatus.
- Bij aankomst, op het plein en aan het begin van Lantern Night flakkert het baken volgens de speltekst. De opdrachten volgen hier het verhaal. In `scene_beacon_dark` is de schaal leeg.
- De vijf speelbare volken zijn volledige figuren. De portretten leggen de nadruk op gezicht en houding. Jorik krijgt in dit voorstel een zittend portret om ook zijn laarzen te tonen.
- Het titelbeeld houdt bovenin ruimte voor tekst van de app. Op de kaart staan geen namen. Alleen de speelkaarten krijgen een geschilderde sierrand binnen de kaartvorm. Witte mist is geen monster en een gedoofde vuurschaal blijft donker.

### Controle voor goedkeuring

- Bekijk de PNG op donkerblauw `#101C29` en ivoor `#F5F0E7`. Buiten de verf is het beeld volledig transparant. Zachte pigmentranden houden gedeeltelijke dekking. Wit haar, schuim en sneeuw blijven zichtbaar.
- Controleer de werkelijke uitsnede in de app. Bij een gecentreerde, beeldvullende uitsnede van 16:9 naar 9:16 blijft slechts 31,6% van de breedte over. Gebruik dit als strenge proef. De werkelijke beeldhouder kan breder zijn.
- Bekijk losse symbolen op 64 px, controleer complete voeten, wapens, wielen en oren en vergelijk terugkerende personen met hun goedgekeurde beeld.
- Controleer naam, beeldverhouding en verhaalmoment voor je de status wijzigt. Bij andere bronmaten kun je rondom transparante ruimte toevoegen zonder de tekening uit te rekken.

## Productieoverzicht

De nummers in de laatste kolom verwijzen naar eerdere illustraties. De omschrijving bij de opdracht vertelt welk kenmerk daarvan bruikbaar is.

| Nr. | Prio | Bestand | Soort | Ratio | Status | Referenties |
| ---: | --- | --- | --- | --- | --- | --- |
| 01 | P1 | `intro_beacon.png` | Intro | 16:9 | In de game | — |
| 02 | P1 | `scene_arrival.png` | Scène | 16:9 | In de game | 01 |
| 03 | P1 | `race_human.png` | Volk | 3:4 | In de game | — |
| 04 | P1 | `title.png` | Titelbeeld | 9:16 | In de game | 02, 01 |
| 05 | P1 | `intro_frostsea.png` | Intro | 16:9 | In de game | 01 |
| 06 | P1 | `intro_silence.png` | Intro | 16:9 | In de game | — |
| 07 | P1 | `intro_late_gull.png` | Intro | 16:9 | In de game | 02 |
| 08 | P1 | `scene_ysmund_square.png` | Scène | 16:9 | In de game | 02, 03 |
| 09 | P1 | `scene_watchtower.png` | Scène | 16:9 | In de game | 08 |
| 10 | P1 | `scene_frozen_kettle.png` | Scène | 16:9 | In de game | 08 |
| 11 | P1 | `scene_beacon_dark.png` | Scène | 16:9 | In de game | 01, 02, 06 |
| 12 | P1 | `scene_pale_silence.png` | Scène | 16:9 | In de game | 06 |
| 13 | P1 | `ending_true_light.png` | Einde | 16:9 | In de game | 01, 12 |
| 14 | P1 | `race_rimeborn.png` | Volk | 3:4 | In de game | 03 |
| 15 | P1 | `race_frogfolk.png` | Volk | 3:4 | In de game | 03 |
| 16 | P1 | `race_felari.png` | Volk | 3:4 | In de game | 03 |
| 17 | P1 | `race_drakkin.png` | Volk | 3:4 | In de game | 03 |
| 18 | P2 | `portrait_hedda.png` | Portret | 3:4 | In de game | 09 |
| 19 | P2 | `portrait_mira.png` | Portret | 3:4 | In de game | — |
| 20 | P2 | `portrait_jorik.png` | Portret | 3:4 | In de game | 09 |
| 21 | P2 | `portrait_rurik.png` | Portret | 3:4 | In de game | — |
| 22 | P2 | `portrait_ottelien.png` | Portret | 3:4 | In de game | — |
| 23 | P2 | `portrait_siv.png` | Portret | 3:4 | In de game | 14 |
| 24 | P2 | `portrait_greta.png` | Portret | 3:4 | In de game | 10 |
| 25 | P2 | `portrait_lies.png` | Portret | 3:4 | In de game | — |
| 26 | P2 | `enemy_frost_wolf.png` | Vijand | 3:4 | In de game | — |
| 27 | P2 | `enemy_road_reaver.png` | Vijand | 3:4 | In de game | — |
| 28 | P2 | `enemy_quay_thug.png` | Vijand | 3:4 | In de game | — |
| 29 | P2 | `enemy_rimeborn_spear.png` | Vijand | 3:4 | In de game | 14 |
| 30 | P2 | `enemy_hollowed.png` | Vijand | 3:4 | In de game | 06 |
| 31 | P2 | `enemy_mira_crew.png` | Vijand | 3:4 | In de game | — |
| 32 | P2 | `enemy_jorik.png` | Vijand | 3:4 | In de game | 20 |
| 33 | P2 | `enemy_drowned_thug.png` | Vijand | 3:4 | In de game | — |
| 34 | P2 | `enemy_pale_silence.png` | Vijand | 3:4 | In de game | 12 |
| 35 | P2 | `scene_sunken_quay.png` | Scène | 16:9 | In de game | 28, 31 |
| 36 | P2 | `scene_icewood.png` | Scène | 16:9 | In de game | 26 |
| 37 | P2 | `scene_ice_shrine.png` | Scène | 16:9 | In de game | 22 |
| 38 | P2 | `scene_hvitmark.png` | Scène | 16:9 | In de game | 29, 14 |
| 39 | P2 | `scene_quartermaster.png` | Scène | 16:9 | In de game | 20 |
| 40 | P2 | `scene_battle.png` | Scène | 16:9 | In de game | — |
| 41 | P2 | `scene_road_pass.png` | Scène | 16:9 | In de game | — |
| 42 | P2 | `scene_wreck.png` | Scène | 16:9 | In de game | — |
| 43 | P2 | `scene_harbour.png` | Scène | 16:9 | In de game | 21, 42 |
| 44 | P2 | `scene_cellar.png` | Scène | 16:9 | In de game | 39 |
| 45 | P2 | `scene_lantern_night.png` | Scène | 16:9 | In de game | 11, 01 |
| 46 | P2 | `ending_bitter_flame.png` | Einde | 16:9 | In de game | 01, 38 |
| 47 | P2 | `ending_frost_lord.png` | Einde | 16:9 | In de game | 11, 12 |
| 48 | P2 | `ending_silence.png` | Einde | 16:9 | In de game | 02, 12 |
| 49 | P3 | `class_fighter.png` | Klasse | 1:1 | Te maken | — |
| 50 | P3 | `class_mage.png` | Klasse | 1:1 | Te maken | 49 |
| 51 | P3 | `class_rogue.png` | Klasse | 1:1 | Te maken | 49 |
| 52 | P3 | `class_ranger.png` | Klasse | 1:1 | Te maken | 49 |
| 53 | P3 | `class_alchemist.png` | Klasse | 1:1 | Te maken | 49 |
| 54 | P3 | `origin_sailor.png` | Achtergrond | 1:1 | Te maken | 49 |
| 55 | P3 | `origin_merchant.png` | Achtergrond | 1:1 | Te maken | 49 |
| 56 | P3 | `origin_hunter.png` | Achtergrond | 1:1 | Te maken | 52 |
| 57 | P3 | `origin_acolyte.png` | Achtergrond | 1:1 | Te maken | 49 |
| 58 | P3 | `origin_thief.png` | Achtergrond | 1:1 | Te maken | 51 |
| 59 | P3 | `origin_noble.png` | Achtergrond | 1:1 | Te maken | 55 |
| 60 | P3 | `card_back.png` | Speelkaart | 3:4 | Te maken | 50 |
| 61 | P4 | `scene_greyhold.png` | Scène | 16:9 | Te maken | — |
| 62 | P4 | `scene_greyhold_mine.png` | Scène | 16:9 | Te maken | 61 |
| 63 | P4 | `scene_saltmere.png` | Scène | 16:9 | Te maken | — |
| 64 | P4 | `scene_murkwater.png` | Scène | 16:9 | Te maken | 15 |
| 65 | P4 | `scene_drowned_spire.png` | Scène | 16:9 | Te maken | — |
| 66 | P4 | `cart_handcart.png` | Kar of slee | 4:3 | Te maken | — |
| 67 | P4 | `cart_mule.png` | Kar of slee | 4:3 | Te maken | 66 |
| 68 | P4 | `cart_covered.png` | Kar of slee | 4:3 | Te maken | 67 |
| 69 | P4 | `cart_ox.png` | Kar of slee | 4:3 | Te maken | 68 |
| 70 | P4 | `cart_sledge.png` | Kar of slee | 4:3 | Te maken | 67 |
| 71 | P4 | `cart_forge.png` | Kar of slee | 4:3 | Te maken | 66 |
| 72 | P4 | `cart_alchemist.png` | Kar of slee | 4:3 | Te maken | 66, 53 |
| 73 | P4 | `cart_cold.png` | Kar of slee | 4:3 | Te maken | 66 |
| 74 | P4 | `scene_road_coast.png` | Scène | 16:9 | Te maken | 67, 68 |
| 75 | P4 | `map_rimewild.png` | Wereldkaart | 3:4 | Te maken | 02, 61, 63, 64, 65 |
| 76 | P4 | `enemy_ice_bear.png` | Vijand | 3:4 | Te maken | 26 |
| 77 | P4 | `enemy_bog_lurker.png` | Vijand | 3:4 | Te maken | 64 |
| 78 | P4 | `enemy_deepcrawler.png` | Vijand | 3:4 | Te maken | 62 |
| 79 | P4 | `enemy_silence_wisp.png` | Vijand | 3:4 | Te maken | 34 |
| 80 | P4 | `item_healing_draught.png` | Voorwerp | 1:1 | Te maken | 53 |
| 81 | P4 | `item_smokebomb.png` | Voorwerp | 1:1 | Te maken | 80 |
| 82 | P4 | `item_firepot.png` | Voorwerp | 1:1 | Te maken | 81 |
| 83 | P4 | `item_sparkstone.png` | Voorwerp | 1:1 | Te maken | 80 |
| 84 | P4 | `item_black_shell.png` | Voorwerp | 1:1 | Te maken | 25 |
| 85 | P4 | `item_ice_feather.png` | Voorwerp | 1:1 | Te maken | 83 |
| 86 | P4 | `mat_salt.png` | Grondstof | 1:1 | Te maken | 80 |
| 87 | P4 | `mat_frostcap.png` | Grondstof | 1:1 | Te maken | 85 |
| 88 | P4 | `mat_bog_herb.png` | Grondstof | 1:1 | Te maken | 64 |
| 89 | P4 | `mat_iron_ore.png` | Grondstof | 1:1 | Te maken | 62 |
| 90 | P4 | `mat_frost_crystal.png` | Grondstof | 1:1 | Te maken | 85 |
| 91 | P4 | `mat_whale_oil.png` | Grondstof | 1:1 | Te maken | 82 |
| 92 | P4 | `card_blessing.png` | Speelkaart | 3:4 | Te maken | 60 |
| 93 | P4 | `card_curse.png` | Speelkaart | 3:4 | Te maken | 60, 92 |
| 94 | P4 | `portrait_edda.png` | Portret | 3:4 | Te maken | 03 |
| 95 | P4 | `portrait_ada.png` | Portret | 3:4 | Te maken | 16 |
| 96 | P4 | `portrait_brann.png` | Portret | 3:4 | Te maken | 17 |
| 97 | P4 | `portrait_ottar.png` | Portret | 3:4 | Te maken | 17, 96 |
| 98 | P4 | `scene_beacon_keeper.png` | Scène | 16:9 | Te maken | 13, 94 |
| 99 | P4 | `scene_greyhold_inn.png` | Scène | 16:9 | Te maken | 10, 61 |
| 100 | P4 | `scene_greyhold_forge.png` | Scène | 16:9 | Te maken | 17, 61 |
| 101 | P4 | `scene_saltmere_abbey.png` | Scène | 16:9 | Te maken | 63, 95 |
| 102 | P4 | `scene_saltmere_tavern.png` | Scène | 16:9 | Te maken | 10, 63 |
| 103 | P4 | `scene_spire_stairs.png` | Scène | 16:9 | Te maken | 65 |
| 104 | P4 | `scene_spire_top.png` | Scène | 16:9 | Te maken | 30, 65, 103 |
| 105 | P4 | `item_keepers_lantern.png` | Voorwerp | 1:1 | Te maken | 80, 104 |
| 106 | P4 | `item_sealed_letter.png` | Voorwerp | 1:1 | Te maken | 80 |
| 107 | P4 | `item_keeper_reply.png` | Voorwerp | 1:1 | Te maken | 106 |
| 108 | P4 | `mat_salted_fish.png` | Grondstof | 1:1 | Te maken | 86, 91 |
| 109 | P4 | `mat_furs.png` | Grondstof | 1:1 | Te maken | 86 |
| 110 | P4 | `mat_whalebone.png` | Grondstof | 1:1 | Te maken | 89 |
| 111 | P4 | `mat_tools.png` | Grondstof | 1:1 | Te maken | 89 |
| 112 | P4 | `mat_wine.png` | Grondstof | 1:1 | Te maken | 91 |
| 113 | P4 | `mat_spices.png` | Grondstof | 1:1 | Te maken | 86 |
| 114 | P4 | `mat_cloth.png` | Grondstof | 1:1 | Te maken | 86, 109 |
| 115 | P4 | `mat_cod.png` | Grondstof | 1:1 | Te maken | 86 |
| 116 | P4 | `mat_kelp.png` | Grondstof | 1:1 | Te maken | 88 |
| 117 | P4 | `mat_pearl.png` | Grondstof | 1:1 | Te maken | 90 |
| 118 | P4 | `mat_hide.png` | Grondstof | 1:1 | Te maken | 86 |
| 119 | P4 | `mat_whale_fat.png` | Grondstof | 1:1 | Te maken | 91 |
| 120 | P4 | `mat_snowberries.png` | Grondstof | 1:1 | Te maken | 87 |
| 121 | P4 | `mat_pine_resin.png` | Grondstof | 1:1 | Te maken | 88 |
| 122 | P4 | `mat_coal.png` | Grondstof | 1:1 | Te maken | 89 |
| 123 | P4 | `mat_silver.png` | Grondstof | 1:1 | Te maken | 89 |
| 124 | P4 | `item_fish_stew.png` | Voorwerp | 1:1 | Te maken | 80, 115 |
| 125 | P4 | `item_smoked_whale.png` | Voorwerp | 1:1 | Te maken | 119, 121 |
| 126 | P4 | `item_mulled_wine.png` | Voorwerp | 1:1 | Te maken | 80 |
| 127 | P4 | `item_antidote.png` | Voorwerp | 1:1 | Te maken | 80, 87, 88 |
| 128 | P4 | `item_lockpicks.png` | Voorwerp | 1:1 | Te maken | 89 |
| 129 | P4 | `item_iron_spikes.png` | Voorwerp | 1:1 | Te maken | 118 |
| 130 | P4 | `item_hunters_snare.png` | Voorwerp | 1:1 | Te maken | 118, 121 |
| 131 | P4 | `item_frostward_charm.png` | Voorwerp | 1:1 | Te maken | 90, 123 |
| 132 | P4 | `item_rune_of_light.png` | Voorwerp | 1:1 | Te maken | 90, 117 |
| 133 | P4 | `item_sea_chart.png` | Voorwerp | 1:1 | Te maken | 106 |
| 134 | P4 | `portrait_aslak.png` | Portret | 3:4 | Te maken | 14, 21 |
| 135 | P4 | `scene_hollow_stair.png` | Scène | 16:9 | Te maken | 62 |
| 136 | P4 | `scene_crystal_gallery.png` | Scène | 16:9 | Te maken | 17, 62 |
| 137 | P4 | `scene_singing_deep.png` | Scène | 16:9 | Te maken | 136 |
| 138 | P4 | `scene_heartstone.png` | Scène | 16:9 | Te maken | 136 |
| 139 | P4 | `ending_light_returned.png` | Einde | 16:9 | Te maken | 13 |
| 140 | P4 | `ending_sealed_deep.png` | Einde | 16:9 | Te maken | 17 |
| 141 | P4 | `ending_blue_rush.png` | Einde | 16:9 | Te maken | 62 |
| 142 | P4 | `ending_hollow_wakes.png` | Einde | 16:9 | Te maken | 12 |
| 143 | P4 | `ending_cold_heart.png` | Einde | 16:9 | Te maken | 47 |
| 144 | P4 | `portrait_orsa.png` | Portret | 3:4 | Te maken | 21 |
| 145 | P4 | `portrait_hesk.png` | Portret | 3:4 | Te maken | 17, 21 |
| 146 | P4 | `scene_skerry_point.png` | Scène | 16:9 | Te maken | 05 |
| 147 | P4 | `item_wreckers_ledger.png` | Voorwerp | 1:1 | Te maken | 82 |
| 148 | P4 | `app_icon.png` | App-icoon | 1:1 | Te maken | 01, 04 |
| 149 | P4 | `item_miners_pie.png` | Voorwerp | 1:1 | Te maken | 82 |
| 150 | P4 | `item_frost_salve.png` | Voorwerp | 1:1 | Te maken | 82 |
| 151 | P4 | `item_silver_blade.png` | Voorwerp | 1:1 | Te maken | 82 |
| 152 | P4 | `item_fur_cloak.png` | Voorwerp | 1:1 | Te maken | 14 |
| 153 | P4 | `item_tide_amulet.png` | Voorwerp | 1:1 | Te maken | 83 |
| 154 | P5 | `event_drunk_guard.png` | Scène | 16:9 | Te maken | 08 |
| 155 | P5 | `event_snowball.png` | Scène | 16:9 | Te maken | 08 |
| 156 | P5 | `event_pickpocket.png` | Scène | 16:9 | Te maken | 08 |
| 157 | P5 | `event_peddler.png` | Scène | 16:9 | Te maken | 08 |
| 158 | P5 | `event_bell.png` | Scène | 16:9 | Te maken | 08 |
| 159 | P5 | `event_frozen_well.png` | Scène | 16:9 | Te maken | 08 |
| 160 | P5 | `event_hearth_priest.png` | Scène | 16:9 | Te maken | 10 |
| 161 | P5 | `event_brawl.png` | Scène | 16:9 | Te maken | 10 |
| 162 | P5 | `event_oskar.png` | Scène | 16:9 | Te maken | 43 |
| 163 | P5 | `event_fishwife.png` | Scène | 16:9 | Te maken | 43 |
| 164 | P5 | `event_lantern_maker.png` | Scène | 16:9 | Te maken | 08 |
| 165 | P5 | `event_storm.png` | Scène | 16:9 | Te maken | 12 |
| 166 | P5 | `event_hollowed_edge.png` | Scène | 16:9 | Te maken | 12 |
| 167 | P5 | `event_whispers.png` | Scène | 16:9 | Te maken | 10 |
| 168 | P5 | `event_tracks.png` | Scène | 16:9 | Te maken | 36 |
| 169 | P5 | `event_snared_hunter.png` | Scène | 16:9 | Te maken | 36 |
| 170 | P5 | `event_cold_snap.png` | Scène | 16:9 | Te maken | 36 |
| 171 | P5 | `event_shadowing_wolves.png` | Scène | 16:9 | Te maken | 36 |
| 172 | P5 | `event_roadside_shrine.png` | Scène | 16:9 | Te maken | 36 |
| 173 | P5 | `event_lost_merchant.png` | Scène | 16:9 | Te maken | 36 |
| 174 | P5 | `event_cracking_ice.png` | Scène | 16:9 | Te maken | 12 |
| 175 | P5 | `event_aurora.png` | Scène | 16:9 | Te maken | 38 |
| 176 | P5 | `event_hollowed_road.png` | Scène | 16:9 | Te maken | 12 |
| 177 | P5 | `event_raven.png` | Scène | 16:9 | Te maken | 36 |
| 178 | P5 | `event_ys_song.png` | Scène | 16:9 | Te maken | 08 |
| 179 | P5 | `event_ys_ice.png` | Scène | 16:9 | Te maken | 43 |
| 180 | P5 | `event_ys_debt.png` | Scène | 16:9 | Te maken | 35 |
| 181 | P5 | `event_cp_race.png` | Scène | 16:9 | Te maken | 38 |
| 182 | P5 | `event_cp_aurora.png` | Scène | 16:9 | Te maken | 38 |
| 183 | P5 | `event_cp_spear.png` | Scène | 16:9 | Te maken | 38 |
| 184 | P5 | `event_gh_cart.png` | Scène | 16:9 | Te maken | 61 |
| 185 | P5 | `event_gh_toll.png` | Scène | 16:9 | Te maken | 41 |
| 186 | P5 | `event_gh_crystal.png` | Scène | 16:9 | Te maken | 62 |
| 187 | P5 | `event_sm_cat.png` | Scène | 16:9 | Te maken | 63 |
| 188 | P5 | `event_sm_preacher.png` | Scène | 16:9 | Te maken | 63 |
| 189 | P5 | `event_sm_cutpurse.png` | Scène | 16:9 | Te maken | 63 |
| 190 | P5 | `event_rd_rovers.png` | Scène | 16:9 | Te maken | 41 |
| 191 | P5 | `event_rd_traveller.png` | Scène | 16:9 | Te maken | 74 |
| 192 | P5 | `event_rd_storm.png` | Scène | 16:9 | Te maken | 41 |
| 193 | P5 | `event_rd_shrine.png` | Scène | 16:9 | Te maken | 37 |
| 194 | P5 | `event_rd_axle.png` | Scène | 16:9 | Te maken | 74 |
| 195 | P5 | `event_rd_rain.png` | Scène | 16:9 | Te maken | 74 |
| 196 | P5 | `event_rd_scrap.png` | Scène | 16:9 | Te maken | 74 |
| 197 | P5 | `event_rd_cart.png` | Scène | 16:9 | Te maken | 74 |
| 198 | P5 | `event_rd_wolves.png` | Scène | 16:9 | Te maken | 36 |
| 199 | P5 | `event_sn_tracks.png` | Scène | 16:9 | Te maken | 36 |
| 200 | P5 | `event_ps_rockfall.png` | Scène | 16:9 | Te maken | 41 |
| 201 | P5 | `event_nt_lights.png` | Scène | 16:9 | Te maken | 12 |
| 202 | P5 | `event_nt_hollowed.png` | Scène | 16:9 | Te maken | 12 |
| 203 | P5 | `event_nt_inn.png` | Scène | 16:9 | Te maken | 10 |

## P1 · Hoofdpad, titel, intro en held

### 01 · Het laatste flakkeren

Intro · 16:9 · 1920 × 1080 px aanbevolen

```text
intro_beacon.png · 16:9 · transparent PNG

From a high path, look past the Beacon down into Ysmund’s frozen bay. Set the tower just off the centreline. A tiny wind-bent flame trembles inside the open iron bowl, so low the far lip remains visible. Far below, red, gold and blue paper lanterns thread between crooked roofs. Keep the bowl and the bend of the harbour readable in one vertical glance. Let the black cliff disappear into short strokes of ice.
```

### 02 · Aankomst in Ysmund

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_arrival.png · 16:9 · transparent PNG

At dusk a small fishing ship shoulders through pack ice towards the snowy harbour. Look from just above the water, behind and to one side of the hull. A wedge of cracked ice guides the eye from the ship to the tower high above the town. The tower reads almost black at this distance. Only a pinprick of wavering light breaks the lip of the bowl. One small patch of amber windows marks the way home.

If supplied, use these references only for the indicated details. intro_beacon.png — tower and harbour geometry only.
```

### 03 · Northfolk

Volk · 3:4 · 1200 × 1600 px aanbevolen

```text
race_human.png · 3:4 · transparent PNG

Design one weathered Northfolk adventurer in a practical wool tunic, cropped fur mantle, scuffed leather belt and boots. Show a neutral, balanced stance with arms relaxed and both hands visible. Wind-reddened cheeks bring warmth to the face. Suggest long use with one visibly mended cuff. Keep the outfit class-neutral.
```

### 04 · Titelscherm

Titelbeeld · 9:16 · 1080 × 1920 px aanbevolen

```text
title.png · 9:16 · transparent PNG

Look in from the black water at night. In the lower half, a tall dark tower with an unlit bowl rises from a black headland. Crooked snow-covered houses below hold a few tiny warm windows. A bank of white mist rests far out at sea, separate from the town. Leave the entire upper half visually quiet, with no sparks, birds, lettering or architectural tips crossing it.

If supplied, use these references only for the indicated details. scene_arrival.png — tower shape and coastline only. intro_beacon.png — shape of the bay.
```

### 05 · De Frostsea

Intro · 16:9 · 1920 × 1080 px aanbevolen

```text
intro_frostsea.png · 16:9 · transparent PNG

Open on an immense expanse of grey winter sea. Broken black cliffs recede through blue-grey haze. Drifting slabs of ice make a slow diagonal towards a pale sun barely clear of the horizon. Almost lost beneath it, a pinprick cluster of harbour lights is the only sign of people. Keep the icy foreground large enough to feel the distance.

If supplied, use these references only for the indicated details. intro_beacon.png — distant bay profile.
```

### 06 · Het verlaten dorp

Intro · 16:9 · 1920 × 1080 px aanbevolen

```text
intro_silence.png · 16:9 · transparent PNG

A low white bank rolls in from the dark sea at night towards an empty fishing village. Frame one open doorway with a second, paler doorway behind it. The mist has already erased the threshold of the farther house. Every window and hearth is black. No people, animals, lamps, visible face or glowing eyes. Slight warmth survives only in the exposed wood of the nearest door.
```

### 07 · Aan boord van de Late Gull

Intro · 16:9 · 1920 × 1080 px aanbevolen

```text
intro_late_gull.png · 16:9 · transparent PNG

Stand on the deck of the Late Gull, a small sailing ship pressing through pack ice. One hooded traveller with a small pack stands at the bow, seen from behind. The converging gunwales lead towards the snowy harbour at dusk. Keep the traveller anonymous and the small, warm-lit settlement just above their shoulder. Do not write the name on the hull.

If supplied, use these references only for the indicated details. scene_arrival.png — approach route and dusk colours.
```

### 08 · Het marktplein

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_ysmund_square.png · 16:9 · transparent PNG

Stand at market level at dusk. Crooked wooden gables lean towards a snowy square. Wool-cloaked townsfolk hurry across the light spilling from one cluster of windows. A gap between roofs reveals the near-black Beacon and its weak, flickering flame on the cliff. Keep this gap and the nearest passing figure near the centre. Use fresh overlapping footprints to suggest the bustle.

If supplied, use these references only for the indicated details. scene_arrival.png — tower and dusk lighting. race_human.png — Northfolk textiles.
```

### 09 · De wachttoren

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_watchtower.png · 16:9 · transparent PNG

Paint a squat grey stone watchtower in deep snow. Two guards with long spears stand on either side of one heavy timber door. Red watch banners hang stiff in the cold, their lower edges brushed with snow. Keep the door and both guards together in the centre. The roof carries no fire bowl. This is the town watch post.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — town architecture.
```

### 10 · De Frozen Kettle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_frozen_kettle.png · 16:9 · transparent PNG

Enter a cosy tavern beneath low beams. Hanging lanterns recede above travellers at long tables. At the hearth a stout, rosy-cheeked innkeeper with rolled sleeves turns a cloth inside a mug. Let her hands catch the brightest orange light of the roaring fire. Dark beams and the near ends of benches frame the scene. No readable inn sign.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — timber and winter clothes.
```

### 11 · De gedoofde vuurschaal

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_beacon_dark.png · 16:9 · transparent PNG

Look uphill from the last cliff steps. One small anonymous figure climbs towards the tall black Beacon. Its open iron bowl is visibly empty and cold. Dense white sea fog crawls up the rock and erases the lower path behind the climber. Place the climber almost beneath the bowl so both survive a narrow crop. No flame, embers or face.

If supplied, use these references only for the indicated details. intro_beacon.png — tower construction. scene_arrival.png — bowl shape only. intro_silence.png — motion of the mist.
```

### 12 · De Pale Silence

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_pale_silence.png · 16:9 · transparent PNG

Above a nearly black sea, a vast field of pale mist rises and closes the horizon. Two recesses in overlapping washes might, on a second look, suggest one empty, eyeless face. It must also read simply as weather. Keep the edges unpaired and irregular, without an outlined head. No ship, victim, artificial light or creature.

If supplied, use these references only for the indicated details. intro_silence.png — soft mist edges.
```

### 13 · Einde · Het ware licht

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_true_light.png · 16:9 · transparent PNG

Return to the same cliff and bay. The iron bowl now blazes gold. A single column of light rises vertically into the night sky. White fog pulls back across the sea, exposing the black water between it and the glowing harbour. Align bowl, pillar and a narrow trail of golden reflections. Keep the flame the source of every warm reflection.

If supplied, use these references only for the indicated details. intro_beacon.png — cliff and bay. scene_pale_silence.png — mist texture.
```

### 14 · Rimeborn

Volk · 3:4 · 1200 × 1600 px aanbevolen

```text
race_rimeborn.png · 3:4 · transparent PNG

One tall, slender Rimeborn adventurer stands at ease: one of the ice-folk, with an elven cast. Long, pointed ears taper like icicles and show clearly outside the hair. The face is narrow with high cheekbones and clear glacier-blue eyes. Skin is pale ice blue, turning slightly translucent at the ear tips and fingertips. Fern-shaped frost grows along the cheekbones and the edges of the ears. Straight frost-white hair ends in fine ice crystals. Separate it from the fur collar with cool blue shadow. Dress the figure in worn, practical hide and grey-white fur with a few bone fastenings. This is a living person, calm and alert. No glow, crown, gems or ornate armour. Keep the stance open, hands lowered, bare fingers visible and feet fully shown. The pale skin, hair and fur must remain solid against a dark background.

If supplied, use these references only for the indicated details. race_human.png — figure scale and baseline only.
```

### 15 · Frogfolk

Volk · 3:4 · 1200 × 1600 px aanbevolen

```text
race_frogfolk.png · 3:4 · transparent PNG

One calm, upright Frogfolk adventurer. Show mottled green-brown skin, wide golden eyes and a cloak of overlapping cut reeds. A few reed tips turn up where the cloak brushes the hands. Leave the hands and feet easy to read. Let the modest gold of the eyes carry the warmth. Give the figure a patient, steady posture.

If supplied, use these references only for the indicated details. race_human.png — figure scale and baseline only.
```

### 16 · Felari

Volk · 3:4 · 1200 × 1600 px aanbevolen

```text
race_felari.png · 3:4 · transparent PNG

One lithe Felari traveller stands neutrally in layered merchant clothing. Show soft fur along the jaw, both expressive ears fully clear of the collar and a well-used travel pouch at the belt. Angle one ear slightly towards an unheard sound. Put a small ochre highlight on the worn pouch clasp. Keep the full silhouette clear.

If supplied, use these references only for the indicated details. race_human.png — figure scale and baseline only.
```

### 17 · Drakkin

Volk · 3:4 · 1200 × 1600 px aanbevolen

```text
race_drakkin.png · 3:4 · transparent PNG

One tall, broad Drakkin adventurer in heavy smith’s leathers. Keep both small horns inside the frame. Let a few ember-coloured scales catch the light beside a dark, soot-worn apron. Make the weight of the torso and relaxed hands apparent. Avoid a fighting pose, visible fire or a workshop backdrop.

If supplied, use these references only for the indicated details. race_human.png — figure scale and baseline only.
```


## P2 · Zijpaden, eindes, personages en gevechten

### 18 · Hedda

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_hedda.png · 3:4 · transparent PNG

Hedda, a stern commander in her fifties, holds her shoulders level and looks slightly past the viewer. A tight grey braid lies against a grey watch cloak. A dull steel gorget catches a narrow strip of winter light beneath her chin. Give her a dry, honest expression with one brow just higher than the other. No helmet.

If supplied, use these references only for the indicated details. scene_watchtower.png — watch colours and materials.
```

### 19 · Mira

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_mira.png · 3:4 · transparent PNG

Mira, a smuggler queen in her thirties, watches with sharp amusement. Dark hair opens around a small blue-glowing pouch worn at her throat. Show her ringed fingers resting casually near a dagger hilt. Frame low enough for both hands and the hilt. Let warmth in the skin balance the pouch. No crown or throne.
```

### 20 · Jorik

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_jorik.png · 3:4 · transparent PNG

Jorik is a nervous middle-aged quartermaster with a wine-red nose and a wine-stained coat. Use a seated character portrait, leaning forward on a low plain stool, so one heavy guard boot projects beneath the coat. His anxious fingers pinch a fold just above the stain. Keep his face, coat cut, stain and boots clear for later scenes.

If supplied, use these references only for the indicated details. scene_watchtower.png — watch equipment.
```

### 21 · Rurik

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_rurik.png · 3:4 · transparent PNG

Rurik is a huge, cheerful sailor with a full beard and a knitted wool cap. Draw the portrait down to his crossed forearms so their faded tattoos show. The smile starts at the eyes. His cap presses a crease into his brow, and a few grains of salt catch in his beard. Use abstract shapes for the tattoos.
```

### 22 · Ottelien

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_ottelien.png · 3:4 · transparent PNG

Ottelien, an ancient seer in a grey robe, cradles a single burning candle. Give her milky eyes and a serene mouth. Delicate frost catches in her white hair. Let the candle light travel from the knuckles up to the underside of her cheekbones. Keep the hair opaque and the flame small.
```

### 23 · Siv

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_siv.png · 3:4 · transparent PNG

Siv, an old Rimeborn elder, holds a tall, still posture under a heavy fur mantle. Frame a narrow, deeply lined face with high cheekbones and long, pointed ears. Her ice-blue skin has grown clear with age, like old ice. Dense fern-shaped frost spreads from her cheekbones to her temples and ears. Her frost-white hair ends in fine ice crystals. Keep glacier-blue eyes clear and attentive. A necklace of worn bone rests against the fur. Render its irregular pieces with a few ochre touches. No crown or weapon.

If supplied, use these references only for the indicated details. race_rimeborn.png — Rimeborn ears, skin, frost patterns and materials.
```

### 24 · Greta

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_greta.png · 3:4 · transparent PNG

Greta, the stout, rosy-cheeked innkeeper, has stopped midway through polishing a mug. One hand grips the handle, the other still holds the cloth inside. Both sleeves are rolled. Her mouth is half open and one eyebrow raised in the middle of a familiar complaint. Warm reflected hearth light catches one cheek. Keep both hands visible.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — innkeeper and rolled sleeves.
```

### 25 · Lies

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_lies.png · 3:4 · transparent PNG

Lies, a young hooded smuggler, turns slightly with a sly, restrained smile. Let a little light reach the eyes beneath the hood. Between two fingers, close to the chin, show a small glossy black seashell with a ridged fan shape and one chipped edge. Use a fine cool glint to separate it from the dark fabric.
```

### 26 · Vorstwolf

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_frost_wolf.png · 3:4 · transparent PNG

One lean, hungry frost wolf leans into a low snarl, ribs subtly visible beneath pale grey winter fur. Give the eyes a muted yellow gleam. A short breath cloud leaves the muzzle and breaks into translucent ice flecks. Fit all four paws, ears and the tail into the image. Keep the fur dense and opaque.
```

### 27 · Struikrover

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_road_reaver.png · 3:4 · transparent PNG

One ragged highway bandit in patched furs steps sideways with a hooked axe. A scarf covers the nose and mouth. Leave a narrow gap between the hooked blade and the bent shoulder for an instantly readable threat. The only warm patch is the fraying scarf. Show both boots and the full axe.
```

### 28 · Deurwachter van de kade

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_quay_thug.png · 3:4 · transparent PNG

One huge smuggler doorman stands with arms crossed over a fur vest. His head is shaved. Tuck a heavy cudgel firmly beneath one forearm, its blunt end projecting beyond the elbow. Make his stance as solid as a locked door. Keep the shadow under the brow deep enough to convey suspicion.
```

### 29 · Rimeborn-speervechter

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_rimeborn_spear.png · 3:4 · transparent PNG

One tall, slender Rimeborn warrior braces in a defensive stance. Long, pointed ears taper like icicles beside frost-white hair, tied back. The narrow face has pale ice-blue skin, glacier-blue eyes and fern-shaped frost along high cheekbones. Bone armour overlaps a fur lining, with a thin rime of frost on its edges. Hold one long spear almost upright, its full point and butt visible. Keep the spear clear of the face and both hands gripping the same shaft.

If supplied, use these references only for the indicated details. race_rimeborn.png — Rimeborn anatomy and clothing.
```

### 30 · De verlorene

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_hollowed.png · 3:4 · transparent PNG

Show a single person taken by the mist. A pale, hollow-eyed human face remains beneath a frost-stiff collar. One foot drifts forward while the arms hang loose. Let a few wisps dissolve the hem of the clothing. Keep the body unmistakably human. The surrounding white mist has no face or anatomy of its own.

If supplied, use these references only for the indicated details. intro_silence.png — mist movement.
```

### 31 · Mira’s bemanning

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_mira_crew.png · 3:4 · transparent PNG

Exactly two rough Sunken Quay smugglers in patched coats stand ready to fight. One lifts a green-glowing lantern, the other angles a knife forward. Show a second knife close to the first smuggler’s belt. Separate the heads and weapons in silhouette and arrange the pair as one compact group. Keep the lantern green.
```

### 32 · Jorik in gevecht

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_jorik.png · 3:4 · transparent PNG

Show the same nervous, red-nosed quartermaster Jorik on his feet in his watch boots and wine-stained coat. He swings one short club in panic, shoulders hunched and weight awkwardly on his rear foot. Keep the club clear of his face. Retain the coat stain on the same side. No stool.

If supplied, use these references only for the indicated details. portrait_jorik.png — same face coat stain and boots.
```

### 33 · Doorweekte smokkelaar

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_drowned_thug.png · 3:4 · transparent PNG

A soaked smuggler thug wades forward out of a flooded tunnel. Ice hangs from his beard. He grips a single metal hook low in one hand. Dark wet cloth clings to the legs. Suggest the water with just a broken ripple at the shins, droplets and a thin wash beneath his feet. Omit the tunnel walls.
```

### 34 · De Pale Silence in gevecht

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_pale_silence.png · 3:4 · transparent PNG

A towering surge of white mist, taller than it is wide. A cold internal light reveals crossing layers. One fleeting, hollow, eyeless impression arises only where the washes fail to meet. Keep the mass asymmetrical with no head outline, shoulders, body, limbs or monster pose. Preserve enough dense pale pigment for visibility over navy.

If supplied, use these references only for the indicated details. scene_pale_silence.png — negative space and cold palette.
```

### 35 · De Sunken Quay

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_sunken_quay.png · 16:9 · transparent PNG

Under an old frozen pier at night, timber pilings descend into shadow. Barrels and crates form a path to a heavy door blocked by the huge shaved-headed doorman in a fur vest, cudgel under his folded arms. Green lanterns stain the wet timber. Place the doorman and one green reflection together in the central gap.

If supplied, use these references only for the indicated details. enemy_quay_thug.png — same doorman and cudgel. enemy_mira_crew.png — green lantern design.
```

### 36 · Het Icewood

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_icewood.png · 16:9 · transparent PNG

Silent frozen pines in pale blue light. Near trunks frame a dark opening where exactly three pairs of small yellow wolf eyes show through low mist. Give each pair its own height and leave clear dark gaps between pairs. Conceal the bodies in the brush. Keep all six points of light within the central opening.

If supplied, use these references only for the indicated details. enemy_frost_wolf.png — eye colour only.
```

### 37 · Het ijsheiligdom

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_ice_shrine.png · 16:9 · transparent PNG

Enter a cave of translucent blue ice. Icicles hang over a rough stone altar. Ottelien, the ancient seer with milky eyes, white frosted hair and a grey robe, stands beside it. One candle burns on the altar, her hands empty. Let a single amber reflection tremble across the ice. No additional flame.

If supplied, use these references only for the indicated details. portrait_ottelien.png — Ottelien and her single candle.
```

### 38 · Het kamp in Hvitmark

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_hvitmark.png · 16:9 · transparent PNG

At night on Hvitmark’s white plain, whalebone ribs curve over hide tents. Tall, slender Rimeborn figures holding spears stand a little back from a low campfire. Their long, pointed ears and frost-white hair read clearly in silhouette, and their ice-blue skin catches a little of the firelight. Green and violet northern lights flow in broad, watery strokes above them. Frame an intact tent and campfire together. Leave the outer snowfield spacious and still.

If supplied, use these references only for the indicated details. enemy_rimeborn_spear.png — spear design. race_rimeborn.png — Rimeborn silhouettes.
```

### 39 · De voorraadkamer

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_quartermaster.png · 16:9 · transparent PNG

Inside a cold storeroom stacked with barrels and sacks, Jorik counts casks by one lantern. He hesitates with a finger on the rim, looking back towards the previous barrel. Keep his wine-flushed nose and stained coat recognisable. No tally numbers, visible writing or club. The lantern picks out only his face and the nearest hoops.

If supplied, use these references only for the indicated details. portrait_jorik.png — same Jorik and clothing.
```

### 40 · Schermutseling bij dageraad

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_battle.png · 16:9 · transparent PNG

At first light a brief clash of swords and spears throws sparks into airborne snow. Group the opposing silhouettes around one point of impact, with a warm orange break in the dawn sky directly behind it. Keep the far fighters almost lost in blue-grey snow. Convey movement through bent knees and diagonal weapons. No plate armour.
```

### 41 · De bergpas

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_road_pass.png · 16:9 · transparent PNG

A lone cart struggles uphill between steep rock faces in falling snow. See it from behind on a narrow switchback. A single lantern on its frame casts an oval of amber on the wheel rut. Let one sharp bend lead the eye back to the cart. Keep the upper pass barely visible in snow.
```

### 42 · Het wrak

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_wreck.png · 16:9 · transparent PNG

A mile offshore, a wrecked sailing ship lists steeply, frozen fast into sea ice. Its black, frost-rimmed hull cuts across the pale surface. Snapped masts lean at different angles, with one broken spar pointing down towards the ice. Pale mist drifts behind the hull. No flames, survivors or readable ship name.
```

### 43 · De bevroren haven

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_harbour.png · 16:9 · transparent PNG

On a small frozen harbour, fishing boats are locked in ice and frozen nets stand stiff. Rurik, the huge bearded sailor in a wool cap, sits on an upturned barrel mending a net. Show the tension of the thread between his tattooed forearms. Above one shoulder, far out on the ice, retain the tiny dark tilt of the broken-masted wreck.

If supplied, use these references only for the indicated details. portrait_rurik.png — Rurik at work. scene_wreck.png — tilted wreck in the distance.
```

### 44 · De ondergelopen kelder

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_cellar.png · 16:9 · transparent PNG

Descend stone steps under a storehouse into a flooded, half-frozen cellar. A single lantern on a desk picks out a ledger with indistinct, unlettered pages. Wine racks lean above black water. Place the desk close enough to the dark mouth of a tunnel that the light and the way forward survive the phone crop. No figures.

If supplied, use these references only for the indicated details. scene_quartermaster.png — cask materials only.
```

### 45 · Lantern Night

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_lantern_night.png · 16:9 · transparent PNG

On a cliff at night, hundreds of red, gold and blue paper lanterns rise in the hands of townsfolk under falling snow. Cluster their brightest gold directly beneath the tall, dark tower. A small, unsteady flame flickers in the open bowl high above the much brighter lanterns. Show a few near hands supporting fragile paper ribs while the distant crowd merges into one soft ribbon of colour.

If supplied, use these references only for the indicated details. scene_beacon_dark.png — dark Beacon and steps. intro_beacon.png — paper lantern shapes.
```

### 46 · Einde · Bittere vlam

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_bitter_flame.png · 16:9 · transparent PNG

From above the town, show the iron bowl burning again. Beyond the roofs, a stretch of snowy plain reveals the remains of the camp. Thin black smoke rises from collapsed whalebone ribs. Place one recognisable smoking tent frame close to the line of sight past the tower. Keep both truths readable together. No triumphant pillar of light.

If supplied, use these references only for the indicated details. intro_beacon.png — Beacon silhouette. scene_hvitmark.png — tent shapes before the fire.
```

### 47 · Einde · Vorstheer

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_frost_lord.png · 16:9 · transparent PNG

A single anonymous hooded figure on the cliff raises a blazing blue crystal above their head. Low sheets of white fog bend and bow away around them. The dark Beacon behind remains unlit. Separate the raised hand from the tower silhouette. Let the blue light dominate. Convey power without revealing a face or giving the fog a body.

If supplied, use these references only for the indicated details. scene_beacon_dark.png — cliff and dark bowl. scene_pale_silence.png — fog texture.
```

### 48 · Einde · Stilte

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_silence.png · 16:9 · transparent PNG

Repeat the harbour view under an immense weight of white fog. Almost everything has vanished. Only two or three crooked roof ridges and the dark, unlit lip of the Beacon remain barely legible through the white. No visible boat, people, windows of light, face, flame or golden beam. Let the last shape fade quietly into transparent mist.

If supplied, use these references only for the indicated details. scene_arrival.png — harbour geometry. scene_pale_silence.png — mist.
```


## P3 · Symbolen en kaartachterzijde

### 49 · Vechter

Klasse · 1:1 · 1024 × 1024 px aanbevolen

```text
class_fighter.png · 1:1 · transparent PNG

A short, plain steel sword lies diagonally across a round wooden shield. Let the pommel and tip project beyond its rim. Three broad planks, one dark iron boss and a touch of worn brass establish the materials. Use the shield as part of the subject itself. No heraldry.
```

### 50 · Magiër

Klasse · 1:1 · 1024 × 1024 px aanbevolen

```text
class_mage.png · 1:1 · transparent PNG

A glowing blue rune circle formed from an interrupted ring of icy pigment and a few small abstract angular cuts. Make the marks suggest magic without forming a readable alphabet. Leave the centre and the gaps clear. Keep the blue glow close to the paint.

If supplied, use these references only for the indicated details. class_fighter.png — line weight only.
```

### 51 · Sluiper

Klasse · 1:1 · 1024 × 1024 px aanbevolen

```text
class_rogue.png · 1:1 · transparent PNG

A dark leather half-mask crosses the blade of one slim dagger. Show both eye openings as clean gaps. A short amber stitch follows one cheek. Keep the blade legible below the mask and its grip visible above it. No face or head.

If supplied, use these references only for the indicated details. class_fighter.png — painted metal and visual weight.
```

### 52 · Woudloper

Klasse · 1:1 · 1024 × 1024 px aanbevolen

```text
class_ranger.png · 1:1 · transparent PNG

A slender bent longbow and one pine branch share a diagonal. Keep the taut string distinct from the wood. Group the blue-green needles in three simple tufts against the warm bow grip. Preserve the opening inside the bow. Omit arrows and quiver.

If supplied, use these references only for the indicated details. class_fighter.png — visual weight.
```

### 53 · Alchemist

Klasse · 1:1 · 1024 × 1024 px aanbevolen

```text
class_alchemist.png · 1:1 · transparent PNG

One round glass flask narrows to a long neck. A warm amber liquid bubbles beneath a tilted meniscus. Use three unequal bubbles, one pale glass highlight and a cool blue shadow at the base. Let the glow remain inside the flask. No shelf or label.

If supplied, use these references only for the indicated details. class_fighter.png — visual weight.
```

### 54 · Zeeman

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_sailor.png · 1:1 · transparent PNG

A ship’s wheel rises behind a low coil of coarse rope. Show an open hub structure and clearly separated spokes. Let the rope overlap the lower arc only. A light ochre strand catches against the cool weathered wood.

If supplied, use these references only for the indicated details. class_fighter.png — symbol scale and timber.
```

### 55 · Handelaar

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_merchant.png · 1:1 · transparent PNG

A small brass balance with two clearly suspended pans. Place a few round, unmarked coins in one pan. Keep the crossbeam almost level and leave space around the upright central stem. A warm glint catches the heavier side.

If supplied, use these references only for the indicated details. class_fighter.png — symbol scale.
```

### 56 · Jager

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_hunter.png · 1:1 · transparent PNG

A curved hunting horn rests beside a short diagonal line of animal tracks pressed into one small broken sweep of opaque snow. Keep the mouth and brass rim of the horn visible. Use three distinct tracks. End the snow in open brush marks.

If supplied, use these references only for the indicated details. class_ranger.png — symbol scale.
```

### 57 · Acoliet

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_acolyte.png · 1:1 · transparent PNG

A small hearth flame rises from a low, thick stone bowl. Shape the flame in two tapering strokes of amber. The wide chipped lip and quiet blue-grey base make this a humble domestic vessel. No tower, monumental flame or additional halo.

If supplied, use these references only for the indicated details. class_fighter.png — symbol scale.
```

### 58 · Dief

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_thief.png · 1:1 · transparent PNG

A slender bent lockpick crosses an old iron key at a shallow angle. Keep the hooked tip, cut teeth and open circular key bow separate and legible. A worn patch of brass shines on the key. No lock or extra tools.

If supplied, use these references only for the indicated details. class_rogue.png — steel and ink treatment.
```

### 59 · Edelman

Achtergrond · 1:1 · 1024 × 1024 px aanbevolen

```text
origin_noble.png · 1:1 · transparent PNG

One heavy signet ring in three-quarter view. Show the inside opening and a worn, raised crest on the oval bezel. Reduce the crest to an indistinct relief with no monogram or writing. A single warm highlight follows the bevel.

If supplied, use these references only for the indicated details. origin_merchant.png — brass treatment.
```

### 60 · Kaart · Achterzijde

Speelkaart · 3:4 · 1200 × 1600 px aanbevolen

```text
card_back.png · 3:4 · transparent PNG

Deep blue playing-card back. A small blue crystal sits exactly at the centre of an intricate silver frost pattern. Opposing frost branches must match under a half-turn, with no top or bottom cue. Keep an even inset from all four edges. Opaque painted blue field inside the card, clear canvas outside.

If supplied, use these references only for the indicated details. class_mage.png — icy blue pigment only.
```


## P4 · Fase B en hoofdstuk 2

### 61 · Greyhold

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_greyhold.png · 16:9 · transparent PNG

A mining town climbs halfway into a grey mountain. Terraces of stone houses step up from dark mine mouths to chimneys trailing smoke below snowy peaks. Place one glowing forge window and the nearest mine entrance on the central terrace. Hint at the weight of the mountain with broad cool washes above. No castle.
```

### 62 · De mijn van Greyhold

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_greyhold_mine.png · 16:9 · transparent PNG

Deep in the mine, uneven timber braces frame a track of rails disappearing into darkness. A hanging lantern grazes the nearest support. Just beside it a slim vein of blue crystals emerges from the rock, barely luminous. Let the eye discover the blue seam after the timber arch. No modern electric lamps or machinery.

If supplied, use these references only for the indicated details. scene_greyhold.png — grey rock strata.
```

### 63 · Saltmere

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_saltmere.png · 16:9 · transparent PNG

At golden hour, colourful merchant houses overlook a wealthy southern port. A striped sail rises between awnings. Below it, open bowls of spices and folded bolts of cloth catch a shared patch of warm sunlight. Cool slate harbour shadows hold the picture together. Keep the centre busy and the outer ships simple. No snow or readable signs.
```

### 64 · Murkwater

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_murkwater.png · 16:9 · transparent PNG

A coastal marsh village built above dark water. Reed huts on poles gather around a narrow, crooked plank walkway. Hanging lanterns cast short gold reflections between the posts. One small Frogfolk silhouette in a reed cloak crosses the central walkway. Let the far huts disappear into soft grey-green mist.

If supplied, use these references only for the indicated details. race_frogfolk.png — Frogfolk features only.
```

### 65 · De Drowned Spire

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_drowned_spire.png · 16:9 · transparent PNG

An ancient, half-ruined stone tower of the Vael rises from a stack of black rock in the grey sea. At low tide a narrow causeway of slick, weed-covered stones leads from the near shore across the water to its base. Waves break against the stack. Beneath the broken upper edge, a band of faintly luminous carved marks catches the light; on top, the rim of a wide stone fire bowl is just visible, dark and cold. Keep the runes abstract and non-alphabetic. Place the tower and causeway in the central third. No harbour buildings, no fire or glow at the top, and nothing that resembles the iron bowl of the Beacon of Ysmund.
```

### 66 · Handkar

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_handcart.png · 4:3 · transparent PNG

A simple timber handcart with two wheels on one axle and a pair of projecting handles. A few tied sacks settle below the rail. Use a sturdy spoked wheel, weathered plank sides and a single warm leather knot. No draft animal. Establish the baseline for this vehicle set.
```

### 67 · Muilezelkar

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_mule.png · 4:3 · transparent PNG

One sturdy mule pulls a small single-axle cart loaded with wooden crates. Show long ears, a compact body, a visible chest harness and shafts connecting to the cart. Stagger the legs slightly for a natural walking step. Keep all crate corners inside the silhouette.

If supplied, use these references only for the indicated details. cart_handcart.png — wheel construction and baseline.
```

### 68 · Huifkar

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_covered.png · 4:3 · transparent PNG

Two horses pull a covered wagon. Slightly offset the pair in depth so both heads and harnesses read in side view. Curved wooden ribs lift a pale canvas roof above the cargo bed. Use an amber repair patch near one seam. Keep every hoof and the rear wheel inside the canvas.

If supplied, use these references only for the indicated details. cart_mule.png — harness and wheel scale.
```

### 69 · Ossenwagen

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_ox.png · 4:3 · transparent PNG

Two oxen under a broad wooden yoke draw a large, heavy wagon piled high with tied goods. Offset their heads enough to reveal both pairs of horns. Keep the cargo compressed by taut rope and supported by thick hubs and low, solid wheels. Convey weight in the oxen’s measured stride.

If supplied, use these references only for the indicated details. cart_covered.png — wagon baseline.
```

### 70 · Rendierslee

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_sledge.png · 4:3 · transparent PNG

Reindeer pull a wooden cargo sledge across a minimal broken stroke of snow. Show the team in offset profile, with readable antlers and taut traces attached to the front of the runners. Secure the bundled cargo low. Keep the curled tips of both runners legible. No wheels.

If supplied, use these references only for the indicated details. cart_mule.png — harness and baseline.
```

### 71 · Mobiele smidse

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_forge.png · 4:3 · transparent PNG

A stout wagon carries a compact iron forge and a distinct anvil. Reinforce the chassis with iron straps. Show a short chimney glowing from within and keep the anvil horn clear of the firebox. A few dark tongs rest against the side. No draft animals or scenery.

If supplied, use these references only for the indicated details. cart_handcart.png — cart materials and orientation.
```

### 72 · Alchemistenwagen

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_alchemist.png · 4:3 · transparent PNG

A wagon fitted with open shelves, a copper still and drying herbs. Show a few clearly separated groups of muted coloured bottles secured behind shelf rails. Let the copper curve of the still dominate the centre. Keep the bundles tied to a crossbar. No draft animals.

If supplied, use these references only for the indicated details. cart_handcart.png — wheel treatment and orientation. class_alchemist.png — glass treatment.
```

### 73 · Koelwagen

Kar of slee · 4:3 · 1600 × 1200 px aanbevolen

```text
cart_cold.png · 4:3 · transparent PNG

A wagon supports a thick insulated timber box. Lift the hinged lid just enough to reveal pale blocks of ice packed around silvery fish. Show the thickness of the box wall and two dark securing bands. Keep the ice opaque. No draft animals or lettering.

If supplied, use these references only for the indicated details. cart_handcart.png — wheel treatment and orientation.
```

### 74 · De kustweg

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_road_coast.png · 16:9 · transparent PNG

At dawn a small caravan follows a snowy coastal road, the open sea on one side and pine-covered hills on the other. Curve the road just enough to show a mule cart and a covered wagon following one another. Put the nearest team below a narrow band of apricot light. Let distant wheels merge into the tracks.

If supplied, use these references only for the indicated details. cart_mule.png — mule cart and harness. cart_covered.png — covered wagon.
```

### 75 · Kaart van Rimewild

Wereldkaart · 3:4 · 1200 × 1600 px aanbevolen

```text
map_rimewild.png · 3:4 · transparent PNG

A single hand-painted, unlabelled map of the Rimewild coast viewed from above, in portrait format. The grey Frostsea fills the left edge, with drifting ice in the north. Place the landmarks exactly at these positions, measured from the top-left corner as a percentage of width and height: the half-sunken Drowned Spire on a small rock stack just offshore at 14% / 17%; the Rimeborn camp of hide tents on a white inland plain at 61% / 18%; Ysmund with its cliff and tower on the coast at 24% / 43%; the coastal marsh of Murkwater at 18% / 62%; the mining town Greyhold on a grey mountain ridge at 82% / 60%; the warmer southern port Saltmere on a sheltered bay at 33% / 78%. Reduce each place to a distinct miniature silhouette. Keep the top-right corner calm and empty for an overlay. Let the land grow slightly warmer in colour towards the south. Fade the outer sea into alpha. No roads, borders, text, compass, pins or legend.

If supplied, use these references only for the indicated details. scene_arrival.png — Ysmund. scene_greyhold.png — Greyhold. scene_saltmere.png — Saltmere. scene_murkwater.png — Murkwater. scene_drowned_spire.png — Drowned Spire.
```

### 76 · IJsbeer

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_ice_bear.png · 3:4 · transparent PNG

A massive white ice bear rears on its hind legs. Broad front paws spread at different heights. Shape the chest with cool lavender shadows and pick out frost on dense guard hairs with small dry strokes. Keep the dark nose and all paws in frame. A tiny warm note touches the muzzle.

If supplied, use these references only for the indicated details. enemy_frost_wolf.png — cold fur and edge treatment.
```

### 77 · Moerasjager

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_bog_lurker.png · 3:4 · transparent PNG

One long, eel-like swamp creature surges from a small curl of dark marsh water. Fold its glistening body into a compressed S so the head and tapering tail can be read in one glance. Use slate green and a few wet, ochre reflections. End the water at the creature’s base.

If supplied, use these references only for the indicated details. scene_murkwater.png — marsh water colours.
```

### 78 · Dieptekruiper

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_deepcrawler.png · 3:4 · transparent PNG

A pale eyeless cave creature crawls forward on many jointed legs. Stagger the near and far limbs to make their attachment clear. Let the front pair test the ground ahead while the body emerges from a narrow shadow beneath it. No sockets, eyes, scenery or surrounding mine.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — mine colours.
```

### 79 · Mistflard

Vijand · 3:4 · 1200 × 1600 px aanbevolen

```text
enemy_silence_wisp.png · 3:4 · transparent PNG

One small, loose curl of pale mist floats by itself. A faint cool core shines through two overlapping wisps, just face-like enough to make the viewer hesitate. Give it a tapering, dissolving tail of vapour. No eyes, head outline, bones or humanoid body. It should feel lighter than the towering mass.

If supplied, use these references only for the indicated details. enemy_pale_silence.png — mist edges and cool inner light.
```

### 80 · Geneeskrachtig drankje

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_healing_draught.png · 1:1 · transparent PNG

A small, squat glass bottle sealed with a cork. Glowing red herbal liquid fills the lower body. Let one tiny herb leaf show through the red and a pale highlight describe the thick glass lip. Keep the bottle upright with a clear short neck. No label.

If supplied, use these references only for the indicated details. class_alchemist.png — glass highlights.
```

### 81 · Rookbom

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_smokebomb.png · 1:1 · transparent PNG

One round grey-brown clay smoke bomb with a short, dark fuse. A pair of cool grey wisps uncoils above the plug, with delicate partial transparency at the tips. Use a nearly spherical body with one worn ochre scuff. No visible flame, explosive burst or additional objects.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale.
```

### 82 · Vuurpot

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_firepot.png · 1:1 · transparent PNG

A low, wide-bellied clay firepot with a distinct narrow neck. A strip of rag projects from the opening, its frayed tip carrying one small amber flame. Use the broken terracotta rim and woven rag to distinguish this from a smooth round smoke bomb. Keep the flame fully in frame.

If supplied, use these references only for the indicated details. item_smokebomb.png — clay surface only.
```

### 83 · Vonksteen

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_sparkstone.png · 1:1 · transparent PNG

A single luminous blue crystal with a clear angular silhouette. Show cool blue outer planes around one small, intensely warm amber core. The core sends a faint warm light through one fracture towards the tip. Preserve clean transparent space around it. No necklace, pedestal or cluster.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale.
```

### 84 · Zwarte schelp

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_black_shell.png · 1:1 · transparent PNG

One small glossy black seashell with radiating fan ribs and a single chipped edge. Turn the ridges towards the light so a cool highlight and a thin bronze reflection reveal the depth of the black. Keep the surrounding space empty. No hand, cord or beach.

If supplied, use these references only for the indicated details. portrait_lies.png — shell silhouette only.
```

### 85 · IJsveer

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_ice_feather.png · 1:1 · transparent PNG

A single feather made of clear ice curves diagonally across the square. A fine frozen shaft runs between groups of delicate barbs. Define the clear ice with pale blue refractions and opaque white glints. Leave thin gaps between several barbs. A muted straw reflection touches the quill.

If supplied, use these references only for the indicated details. item_sparkstone.png — handling of facets.
```

### 86 · Zeezout

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_salt.png · 1:1 · transparent PNG

A small cloth bag sits open, its cuff folded back to show coarse white sea salt. Let two or three irregular grains rest just on the lip. Separate the opaque salt from the beige weave with cool shadows. Keep the base gathered into soft folds. No scoop or loose pile.

If supplied, use these references only for the indicated details. item_healing_draught.png — scale only.
```

### 87 · Vorsthoed

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_frostcap.png · 1:1 · transparent PNG

A single close cluster of pale blue mushrooms with staggered caps and short stems. Rim the cap edges with granular white frost. Let the underside of one cap show a faint warm ivory among the icy blue. Keep the stems joined at the base. No soil patch or mossy setting.

If supplied, use these references only for the indicated details. item_ice_feather.png — frost highlights.
```

### 88 · Moeraskruid

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_bog_herb.png · 1:1 · transparent PNG

One bundle of dark green marsh herbs tied tightly with string. Group the leaves into three broad shapes, with a few fine serrations in the strongest silhouette. Angle the cut stems downwards. A small ochre knot holds the bundle together. No jar or background foliage.

If supplied, use these references only for the indicated details. scene_murkwater.png — marsh greens.
```

### 89 · IJzererts

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_iron_ore.png · 1:1 · transparent PNG

One rough chunk of iron ore, blunt and heavy, with a dark fractured face. Rusty ochre seams cut through cool charcoal stone. Use a restrained dry brush on the chipped rim and one dull metallic fleck. Preserve the irregular angular silhouette. No polished facets.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — mine stone.
```

### 90 · Vorstkristal

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_frost_crystal.png · 1:1 · transparent PNG

A joined cluster of pale icy crystals grows from one shared base. Vary the height of three main points and reveal lavender fractures in the side facets. Keep the pale edges solid against dark backgrounds. Quiet reflected light only, with no fiery core or surrounding aura.

If supplied, use these references only for the indicated details. item_ice_feather.png — ice refraction.
```

### 91 · Walvisolie

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_whale_oil.png · 1:1 · transparent PNG

A sealed clay jar of whale oil. Give it a squat pear-shaped body, a fitted stopper under a dark wax seal and a few close coils of cord. A subdued honey-coloured glaze catches the shoulder. Keep the neck closed, without a wick, liquid spill, flame or label.

If supplied, use these references only for the indicated details. item_firepot.png — clay colours only.
```

### 92 · Kaart · Zegen

Speelkaart · 3:4 · 1200 × 1600 px aanbevolen

```text
card_blessing.png · 3:4 · transparent PNG

A warm golden sunburst rises above a low bank of opaque snow. Arrange the long and short rays around a single luminous centre. A fine ornamental edge of interlaced gold and cream follows the inside of the playing card. Retain the same proportions and corner shape as the back. No text.

If supplied, use these references only for the indicated details. card_back.png — outer shape and ornament spacing.
```

### 93 · Kaart · Vloek

Speelkaart · 3:4 · 1200 × 1600 px aanbevolen

```text
card_curse.png · 3:4 · transparent PNG

One cracked black crystal hangs in cold grey mist. A thin dark-red fracture splits its central facet. Repeat the blessing card’s inner ornament in dark red and ash grey. Keep the card surface opaque behind the vapour and match the other cards’ cut and corners. No lettering.

If supplied, use these references only for the indicated details. card_back.png — outer shape and ornament spacing. card_blessing.png — front composition.
```

### 94 · Edda

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_edda.png · 3:4 · transparent PNG

Edda, the beacon keeper of Ysmund, is a wiry Northfolk woman in her late sixties who works through the night and sleeps by day. Frame her from the waist up in three-quarter view, sleeves rolled to the elbow, one sinewy forearm resting on a long iron fire poker. Smudges of soot sit on her cheekbone and knuckles. Her grey hair is tied back with a strip of leather, a few strands lifted by heat. Warm firelight from below and to one side reaches her jaw and the edge of a cracked leather logbook tucked under her arm; the rest of her stays cool blue. Give her tired, sharp eyes and the beginning of a crooked smile. No helmet, uniform or lighthouse lamp.

If supplied, use these references only for the indicated details. race_human.png — Northfolk features and clothing materials.
```

### 95 · Zuster Ada

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_ada.png · 3:4 · transparent PNG

Sister Ada of Saltmere Abbey is a Felari scholar in her forties with soft sand-grey fur and calm amber eyes. Frame her upper torso in three-quarter view in a simple grey wool habit with a deep hood folded back so both ears stand fully clear. Her hands, with neat ink-stained fingertips, hold a rolled star-chart tied with blue cord. One ear turns slightly towards the viewer, as if listening carefully. Let a quiet warm southern light touch the fur along her cheek. A small brass coin hangs on a thread at her collar. No lettering on the chart, no halo or religious symbol.

If supplied, use these references only for the indicated details. race_felari.png — Felari anatomy, fur and ear shape.
```

### 96 · Voorman Brann

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_brann.png · 3:4 · transparent PNG

Foreman Brann of the Greyhold mine is a broad Drakkin in his prime with dark ember-red scales dulled by soot. Frame him from the chest up in three-quarter view, heavy arms crossed over a scarred leather work apron. Two short horns, one with a chipped tip. Grey ore dust lies in the ridges of his scales. A small iron mine lamp hangs unlit from his belt below the crossed arms. Give him a stubborn, guarded expression that is close to a laugh. Keep both horns and both crossed forearms inside the frame. No helmet or weapon.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin anatomy, horns and leathers.
```

### 97 · Oude Ottar

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_ottar.png · 3:4 · transparent PNG

Ottar is an ancient Drakkin miner who refused to leave a crystal seam for forty years. Show him seated on a fallen rock, framed from the knees up so his pickaxe can lean against his shoulder. His scales have faded to ash grey with a last ember tint at the edges. A long white beard, tied with a twisted wire ring, falls over a patched leather jerkin. Both horns are worn smooth with age. A faint blue glow from a crystal fragment in his open palm lights the underside of his beard. Give him a triumphant, toothy, slightly mad grin. No scenery beyond the rock he sits on.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin anatomy. portrait_brann.png — the same clan's leathers and soot treatment.
```

### 98 · Het baken bij nacht

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_beacon_keeper.png · 16:9 · transparent PNG

Night on the cliff top beside the Beacon of Ysmund, seen from the foot of the tower. Above, the open iron fire bowl blazes gold again and throws warm light down the black masonry. At the base of the tower a small figure of the old keeper, sleeves rolled, heaves a log from a woodpile towards the narrow stair door. Behind her the harbour lights of Ysmund glitter far below and the dark Frostsea stretches out, free of fog. Keep the burning bowl and the keeper both inside the central third for a narrow crop. Cool snow on the cliff, warm light only near the fire. No lighthouse beam, glazing or roof on the tower.

If supplied, use these references only for the indicated details. ending_true_light.png — the burning bowl, cliff and bay. portrait_edda.png — the keeper's clothing and posture.
```

### 99 · De herberg van Greyhold

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_greyhold_inn.png · 16:9 · transparent PNG

A low inn carved half into the mountain rock. Rough stone walls, iron lamps and long tables where miners of the night and day shifts meet. In the middle third, a mixed group of Northfolk and Drakkin miners lean together over tankards, grey dust on their sleeves. One of them knocks three times on the table while the others hush him. Warm lamplight gathers on the table and hands; the arched rock ceiling and corners fall into cool grey shadow. Different from a timber harbour tavern: stone, iron and soot. No readable signs.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — interior lighting and painting treatment. scene_greyhold.png — grey rock and building materials.
```

### 100 · De smidse van Greyhold

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_greyhold_forge.png · 16:9 · transparent PNG

Inside a large stone forge on a mountain terrace. A tall Drakkin smith, a woman with her back half turned to the viewer, hammers a glowing bar on a heavy anvil. Sparks arc into the dim air. A leather bellows and a rack of tongs stand nearby, and through a wide open doorway the snowy peaks show pale and cold. The forge glow is the only warm area and sits in the central third with the smith and anvil. Keep the rest in slate and soot-brown washes. No modern tools or machinery.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin anatomy. scene_greyhold.png — mountain view and stone.
```

### 101 · De abdij van Saltmere

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_saltmere_abbey.png · 16:9 · transparent PNG

Quiet halls of white limestone in Saltmere Abbey. Tall arched windows let in warm southern afternoon light across pale floor tiles. Wooden shelves along the walls hold hundreds of rolled star-charts tied with blue cord. In the central third, two Felari sisters in grey habits unroll a large chart on a reading table; one points at a small painted flame on the chart. Keep the palette lighter and warmer than the northern scenes, with soft lavender shadows. No readable writing, no religious statues or symbols.

If supplied, use these references only for the indicated details. scene_saltmere.png — southern light and colour. portrait_ada.png — the sisters' habit and Felari features.
```

### 102 · The Striped Sail

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_saltmere_tavern.png · 16:9 · transparent PNG

The Striped Sail, a lively tavern on the quay of Saltmere in the evening. Under a striped canvas awning, sailors, Felari merchants and travellers sit at small tables; one table in the central third has a game of dice in full swing, a hand lifted mid-throw and coins scattered across the wood. A musician with a small fiddle plays by the door. Coloured lanterns and the warm interior glow spill onto the wet cobbles, with dark harbour water and moored ships behind. No snow, no readable signs.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — tavern painting treatment. scene_saltmere.png — the harbour houses and colours.
```

### 103 · In de Drowned Spire

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_spire_stairs.png · 16:9 · transparent PNG

Inside the Drowned Spire, looking up a stone stair that spirals along the inner wall of the old tower. Grey light falls through narrow slits; seawater drips from the steps and pools on the lowest landing. Bands of carved runes run along the curved wall, and a few of them glow a faint cold gold. One small anonymous traveller with a lantern climbs in the central third. Barnacles and dried seaweed cling to the lower stones only. Keep the runes abstract and non-alphabetic. No monsters, skeletons or modern details.

If supplied, use these references only for the indicated details. scene_drowned_spire.png — the masonry and rune band.
```

### 104 · Boven op de Spire

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_spire_top.png · 16:9 · transparent PNG

The broken top of the Drowned Spire, open to a grey sky and the endless sea. In the centre stands a wide, shallow fire bowl carved from one block of dark stone, cold for centuries, with frost in its cracks. Inside the bowl rests one small brass lantern that gives a soft gold glow, the only warm note. Beside the bowl stands a pale Hollowed figure with frost on its clothes, half turned towards the viewer, dissolving into wisps at the hem. Keep bowl, lantern and figure together in the central third. The stone bowl must not resemble the iron bowl of the Beacon of Ysmund.

If supplied, use these references only for the indicated details. enemy_hollowed.png — the Hollowed figure. scene_drowned_spire.png — the tower's masonry and broken edge. scene_spire_stairs.png — stone colour and rune treatment.
```

### 105 · De lantaarn van de wachters

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_keepers_lantern.png · 1:1 · transparent PNG

A small, very old brass hand lantern made by the Vael. A rounded cage of thin brass ribs holds a pane of thick, slightly green glass. A soft gold light fills the whole lantern from inside, without a visible flame or wick. Engrave a few abstract rune marks around the top ring. A worn loop handle on top. Keep the glow inside the glass and the silhouette upright and readable at 64 px. No candle, chain or scenery.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale and glass highlights. scene_spire_top.png — the lantern's shape and glow.
```

### 106 · Verzegelde brief

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_sealed_letter.png · 1:1 · transparent PNG

One folded letter of heavy cream paper, slightly angled, tied with a thin blue cord. A round seal of deep blue wax holds the fold, pressed with a simple eight-pointed star. A faint crease and a corner softened by travel. Hint at lines of ink through the paper without any readable writing. Keep the seal large and clear at 64 px. No quill, envelope or table.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale.
```

### 107 · Het antwoord van de wachter

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_keeper_reply.png · 1:1 · transparent PNG

A short rolled letter of rough grey paper, tied with a strip of leather and closed with a blob of soot-black wax pressed with a simple flame mark. A smudge of soot and a small scorch at one edge show it was written beside a fire. Make it clearly different from the cream folded letter with the blue star seal: rolled, darker, rougher. No readable writing.

If supplied, use these references only for the indicated details. item_sealed_letter.png — object scale and paper treatment, as a contrast.
```

### 108 · Gezouten vis

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_salted_fish.png · 1:1 · transparent PNG

A small open wooden crate packed with split, salted cod laid in neat rows. Show three or four pale fish with silver-grey skin and crusts of coarse white salt in the gaps. One fish tail sticks out over the rim. Keep the crate low and square, with darker staves and a single rope handle. No ice, flies or loose fish on the ground.

If supplied, use these references only for the indicated details. mat_salt.png — salt texture. mat_whale_oil.png — scale and rope.
```

### 109 · Bont

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_furs.png · 1:1 · transparent PNG

A tight bundle of three folded pelts tied with a leather thong: white fox on top, grey seal in the middle and a dark brown bear pelt below. Let one white tail hang over the side. Give each fur a different texture with soft dry-brush strokes. Keep the bundle compact and slightly taller than wide. No heads, claws or blood.

If supplied, use these references only for the indicated details. mat_salt.png — scale and soft folds.
```

### 110 · Walvisbot

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_whalebone.png · 1:1 · transparent PNG

A bundle of four long, curved whale ribs tied together with twine, lying diagonally. One rib end shows simple carved notches made by a clan carver. The bone is warm ivory with grey weathering lines and a pale highlight along the curves. Keep the silhouette as a clear diagonal sweep. No skull, skeleton or whole animal.

If supplied, use these references only for the indicated details. mat_iron_ore.png — weight and dry-brush edges.
```

### 111 · Gereedschap

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_tools.png · 1:1 · transparent PNG

A small wooden tool box from the Greyhold forges. A pick head, the blade of a hand axe and a pair of tongs stick out of the top, with dark iron and worn wooden handles. Give the iron a cool blue-grey sheen and one warm reflection. Keep the tools close together so the silhouette reads as one object. No weapons, sword or shield.

If supplied, use these references only for the indicated details. mat_iron_ore.png — iron colour and handling.
```

### 112 · Wijn

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_wine.png · 1:1 · transparent PNG

A small oak cask lying on its side, with iron hoops and a wooden spigot in the front. A faint wine-red stain runs down under the spigot. Use warm honey wood with dark grain and two dull iron bands. Keep the cask round and the front end turned slightly towards the viewer. No glass, bottle, grapes or spilled puddle.

If supplied, use these references only for the indicated details. mat_whale_oil.png — clay and wood treatment, as a contrast.
```

### 113 · Specerijen

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_spices.png · 1:1 · transparent PNG

Three small cloth pouches standing close together, open at the top, filled with spices: deep red powder, black peppercorns and golden saffron threads. The pouches are cream, rust and ochre. Let a few peppercorns lie in front. Keep the colours rich but not glowing, so they stand out among the northern goods. No scales, spoon or table.

If supplied, use these references only for the indicated details. mat_salt.png — cloth bag and folded cuff.
```

### 114 · Stof

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_cloth.png · 1:1 · transparent PNG

Two bolts of rolled cloth, stacked at a slight angle: a deep blue wool on the bottom and a yellow linen on top, the colours of Saltmere's houses. The loose end of the top bolt falls in a soft fold. Show the weave lightly in the shadows. Keep both rolls tied with a thin cord. No loom, scissors or tailor's dummy.

If supplied, use these references only for the indicated details. mat_salt.png — fabric texture. mat_furs.png — bundle size.
```

### 115 · Kabeljauw

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_cod.png · 1:1 · transparent PNG

One fresh cod lying on a small bed of seaweed, curved slightly as if just landed. Silver-grey skin with olive mottling on the back, a pale belly and one clear eye. Keep the body compact so the head and tail both fit well inside the square. No blood, knife or plate.

If supplied, use these references only for the indicated details. mat_salt.png — scale and quiet lighting.
```

### 116 · Kelp

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_kelp.png · 1:1 · transparent PNG

A loose coil of dark brown-green kelp with broad, ruffled blades and a few round air bladders. Let the wet surface catch two small highlights. Keep the coil gathered into one rounded shape. No rocks, water or shells.

If supplied, use these references only for the indicated details. mat_bog_herb.png — leaf handling.
```

### 117 · Parel

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_pearl.png · 1:1 · transparent PNG

One pale pearl resting in the open half of a small rough oyster shell. Soft pink and blue lustre on the pearl, grey-violet mother-of-pearl inside the shell and a rough outside. The pearl is small but clearly the focus. No glow, sparkle or water.

If supplied, use these references only for the indicated details. mat_frost_crystal.png — restrained highlights on a precious material.
```

### 118 · Huid

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_hide.png · 1:1 · transparent PNG

One folded, cured hide tied with a strip of rawhide. Show the smooth tan inside on the fold and a patch of short grey seal fur on the outside. Keep the folded shape square and flat, like something carried on a sled. No head, claws or legs.

If supplied, use these references only for the indicated details. mat_salt.png — soft folds.
```

### 119 · Walvisspek

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_whale_fat.png · 1:1 · transparent PNG

A thick block of creamy white whale blubber with a dark grey skin on one side, wrapped half in a piece of hide and tied with cord. Let the cut face look waxy with a faint yellow tint. Keep it one solid block. No knife, blood or dripping oil.

If supplied, use these references only for the indicated details. mat_whale_oil.png — warm honey tones, as a contrast.
```

### 120 · Sneeuwbessen

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_snowberries.png · 1:1 · transparent PNG

A small handful of round red berries with a dusting of frost, gathered in a curled birch-bark scoop. A few small dark green leaves among them. Keep the red bright but cool, not glowing. No snow pile, bush or hand.

If supplied, use these references only for the indicated details. mat_frostcap.png — frost on the surfaces.
```

### 121 · Dennenhars

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_pine_resin.png · 1:1 · transparent PNG

A few lumps of golden pine resin on a small piece of bark, one lump still soft and glossy with a slow drip. Warm amber with a few trapped needles. Keep the shape small and clear. No tree, axe or fire.

If supplied, use these references only for the indicated details. mat_bog_herb.png — scale and natural materials.
```

### 122 · Steenkool

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_coal.png · 1:1 · transparent PNG

Three chunks of black coal in a small pile, with a dull blue-grey sheen on the broken faces and a little black dust at the base. Different from the iron ore: darker, lighter in weight, with flat glossy breaks. No fire or embers.

If supplied, use these references only for the indicated details. mat_iron_ore.png — handling of rock, as a contrast.
```

### 123 · Zilver

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_silver.png · 1:1 · transparent PNG

A small nugget of raw silver, partly still in grey rock, with a bright cool metallic surface where it has been chipped clean. One soft highlight. Keep it small and precious. No coins, bars or jewellery.

If supplied, use these references only for the indicated details. mat_iron_ore.png — rock and dry brush.
```

### 124 · Stevige vissoep

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_fish_stew.png · 1:1 · transparent PNG

A deep wooden bowl of thick fish stew with chunks of white cod, a few green herbs and a wisp of steam. A carved wooden spoon leans on the rim. Warm, cosy and plain. No table, bread or cloth.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale. mat_cod.png — the fish.
```

### 125 · Gerookte walvis

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_smoked_whale.png · 1:1 · transparent PNG

Three dark strips of smoked whale meat tied together with cord, glossy with resin and darkened at the edges by smoke. A curl of grey smoke rises from them. Rimeborn food: simple and sturdy. No plate or fire.

If supplied, use these references only for the indicated details. mat_whale_fat.png — the meat. mat_pine_resin.png — the resin gloss.
```

### 126 · Gekruide glühwein

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_mulled_wine.png · 1:1 · transparent PNG

A small dented copper cup of steaming red mulled wine, with a cinnamon stick and a few red berries floating on top. Warm red and copper against the cold palette of the north. No bottle, jug or table.

If supplied, use these references only for the indicated details. item_healing_draught.png — object scale and liquid handling.
```

### 127 · Tegengif

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_antidote.png · 1:1 · transparent PNG

A small stoppered glass vial with a cloudy pale green liquid, a sprig of bog herb tied to the neck and a tiny blue mushroom cap pressed into the wax seal. Clearly different from the healing draught: thinner, greener, with the herbal tie. No label text, no glow.

If supplied, use these references only for the indicated details. item_healing_draught.png — glass, as a contrast. mat_frostcap.png and mat_bog_herb.png — the ingredients.
```

### 128 · IJzeren slotlichters

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_lockpicks.png · 1:1 · transparent PNG

A small roll of soft leather, half open, showing four thin hand-forged iron picks of different shapes. Dark iron with blue-grey highlights and rough hammer marks. Keep the picks fanned out so each one reads. No lock, key or hands.

If supplied, use these references only for the indicated details. mat_iron_ore.png — the colour of Greyhold iron.
```

### 129 · IJzeren spijkers

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_iron_spikes.png · 1:1 · transparent PNG

A pair of iron crampons: flat iron frames with short downward spikes, each strapped to a band of hide. One lies flat, the other tilted to show the spikes. Dark iron, worn leather and a little ice caught between the spikes. No boots or feet.

If supplied, use these references only for the indicated details. mat_hide.png — the straps.
```

### 130 · Jagersstrik

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_hunters_snare.png · 1:1 · transparent PNG

A coiled snare of braided hide cord with a sliding loop and a small carved wooden trigger peg, stiffened with resin at the knots. Neatly coiled, ready to carry. No animal, trap mechanism or ground.

If supplied, use these references only for the indicated details. mat_hide.png — the leather. mat_pine_resin.png — the resin.
```

### 131 · Vorstwerende amulet

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_frostward_charm.png · 1:1 · transparent PNG

A small round silver amulet on a leather thong, with a pale blue frost crystal set in the centre and a simple, abstract Vael rune engraved around it. The crystal has a faint inner gleam, not a glow. Clean and old, with soft wear on the silver. No letters or modern jewellery look.

If supplied, use these references only for the indicated details. mat_frost_crystal.png — the crystal. mat_silver.png — the silver.
```

### 132 · Rune van licht

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_rune_of_light.png · 1:1 · transparent PNG

A small flat stone, smooth like a pebble from the sea, with an abstract rune carved into it. A tiny pearl is set in the centre of the rune, and the carved lines hold a faint warm gold light. It feels like something you could throw. No beam, explosion or text.

If supplied, use these references only for the indicated details. mat_frost_crystal.png — Vael carving. mat_pearl.png — the pearl.
```

### 133 · Zeekaart

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_sea_chart.png · 1:1 · transparent PNG

A rolled sea chart on heavy cream paper, partly opened to show a coastline in faded ink and one small painted flame on a dot out at sea. Tied with the same thin blue cord as Sister Ada's letters. No readable names or compass rose.

If supplied, use these references only for the indicated details. item_sealed_letter.png — paper and blue cord.
```

### 134 · Aslak

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_aslak.png · 3:4 · transparent PNG

Aslak is a young Rimeborn scout, lean and quick, with frost-pale skin, long white hair tied back with a leather cord and the pointed ears of his people. Frame him from the chest up in three-quarter view. He wears a hooded white fur cloak thrown back over one shoulder and carries a coil of rope across his chest. His eyes are restless, looking past the viewer towards the horizon, as if searching for something. A thin scar runs through one eyebrow. Keep the expression hopeful rather than grim. No weapon raised.

If supplied, use these references only for the indicated details. race_rimeborn.png — Rimeborn features, skin and ears. portrait_rurik.png — portrait framing and painting treatment.
```

### 135 · De ademende diepte

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_hollow_stair.png · 16:9 · transparent PNG

A frayed rope ladder hangs from the lip of a smooth, curved rock wall into complete darkness. Cold breath rises from below, shown as a faint pale haze drifting up past the rungs. To one side, worn steps cut into the rock are barely visible. A single miner's lantern sits on the ledge at the top. No figures.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — mine stone and lantern.
```

### 136 · De kristalgalerij

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_crystal_gallery.png · 16:9 · transparent PNG

A long underground gallery whose walls are grown with pale blue crystal, glowing softly like moonlight through ice. Against the left wall a young Drakkin miner sits hugging his knees, frost on his scales, a dropped pick beside him. The gallery bends out of sight at the far end. Keep the blue cool and quiet; the only warm note is his lantern, guttering.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin features. scene_greyhold_mine.png — the blue seam.
```

### 137 · De zingende diepte

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_singing_deep.png · 16:9 · transparent PNG

Between tall blue crystals stand five miners, pale and perfectly still, frost on their eyelashes, faces turned upward as if listening. One of them is barely more than a boy. Their breath hangs in the air in the same rhythm. Eerie but not gory; no wounds, no monsters. The viewer stands at the edge of the group.

If supplied, use these references only for the indicated details. scene_crystal_gallery.png — crystal and light.
```

### 138 · De Heartstone

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_heartstone.png · 16:9 · transparent PNG

A vast round cave, its walls carved with Vael runes. In the middle, over a dark chasm, hangs a crystal the size of a house, and inside it a soft white-blue light curls like something asleep. A single narrow stone bridge leads to it, cracked in places. Tiny in the foreground, a figure with a lantern stops at the start of the bridge. Awe, not horror.

If supplied, use these references only for the indicated details. scene_crystal_gallery.png — crystal colour.
```

### 139 · Einde: The Light Returned

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_light_returned.png · 16:9 · transparent PNG

Night over the mountain town of Greyhold. A column of soft white-blue light rises out of the mine entrance high into the sky, where it spreads out over the northern horizon. Above it, for the first time, the stars are clear over a calm Frostsea. Small townsfolk stand in the street, faces lit from below. Hopeful, quiet, enormous.

If supplied, use these references only for the indicated details. ending_true_light.png — the feeling of light rising into a night sky.
```

### 140 · Einde: The Sealed Deep

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_sealed_deep.png · 16:9 · transparent PNG

A stone wall freshly built across a tunnel, Vael runes glowing white along its seams. Drakkin miners with mortar and trowels step back from it; an old grey-scaled clan mother rests her hand on the stone. Lanterns, dust in the air. Calm, a little sad: something is shut away, not destroyed.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin features.
```

### 141 · Einde: The Blue Rush

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_blue_rush.png · 16:9 · transparent PNG

Morning in a busy mining town. Wagons loaded with blue crystal roll out of the mine yard, miners cheer, a Guild master with ringed fingers counts coins on a crate. Far behind the town, at the edge of the picture, a low white mist lies on the sea. Prosperous on the surface; the mist is the only warning.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — the blue crystal.
```

### 142 · Einde: The Hollow Wakes

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_hollow_wakes.png · 16:9 · transparent PNG

Night. Thick white mist pours out of a mine entrance and flows down the streets of a mountain town like slow water. Lamps in the windows burn low and small. A few people hurry indoors. No monsters, no bodies: the threat is the silence and the mist.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the look of the mist.
```

### 143 · Einde: The Cold Heart

Einde · 16:9 · 1920 × 1080 px aanbevolen

```text
ending_cold_heart.png · 16:9 · transparent PNG

A lone hooded figure walks out of a mine entrance into the snow, seen from behind. Their hands glow faintly blue-white. At their heels, pale mist curls along the ground like a loyal animal. Townsfolk in the distance step back. Cold, beautiful and wrong.

If supplied, use these references only for the indicated details. ending_frost_lord.png — the mood of power taken.
```

### 144 · Orsa Vane

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_orsa.png · 3:4 · transparent PNG

Orsa Vane, master of the Greyhold Guild: a human woman in her fifties, broad and sharp-eyed, grey hair cut short and practical. Frame her from the chest up, three-quarter view. She wears a heavy wool coat with a fur collar, a Guild chain of office, and a ring on almost every finger. A smudge of coal dust on one cheek she has not noticed. A shrewd half-smile: friendly, and counting.

If supplied, use these references only for the indicated details. portrait_rurik.png — portrait framing and painting treatment.
```

### 145 · Hesk

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_hesk.png · 3:4 · transparent PNG

Hesk, mother of the old Drakkin clan of Greyhold: very old, her scales faded to grey, small horns worn smooth, eyes amber and steady. Frame her from the chest up, three-quarter view. A dark shawl woven with simple rune patterns, a bone pendant carved like a closed door. Calm and unhurried; she does not need to raise her voice.

If supplied, use these references only for the indicated details. race_drakkin.png — Drakkin features. portrait_rurik.png — portrait framing and painting treatment.
```

### 146 · Skerry Point

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_skerry_point.png · 16:9 · transparent PNG

A ruined stone signal tower on black wet rocks in a grey sea north of a harbour town. The roof is gone, but at the top sits a lamp of black glass, unlit. Waves break white on the skerries around it. In the distance, the outline of a ship's ribs on the rocks. No figures. Lonely and quietly sinister.

If supplied, use these references only for the indicated details. intro_frostsea.png — the sea and sky.
```

### 147 · Wreckers' Ledger

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_wreckers_ledger.png · 1:1 · transparent PNG

A small water-stained ledger in a dented tin box, the lid open. The open page shows neat columns of ship names and dates, each with a tick beside it. A strip of soot along one edge, as if it was kept near a lamp.

If supplied, use these references only for the indicated details. item_firepot.png — object framing only.
```

### 148 · App-icoon

App-icoon · 1:1 · 1024 × 1024 px aanbevolen

```text
app_icon.png · 1:1 · transparent PNG

Fill the whole square: no transparent areas, the background runs to every edge. A watercolour app icon: the dark beacon tower of Ysmund on its cliff at night, a single warm flame at the top, a deep blue-black sky and sea. Keep the whole design inside the central 80% (phones round off the corners). No text. Strong, simple shapes that still read at 60 px.

If supplied, use these references only for the indicated details. title.png — colours and mood. intro_beacon.png — the beacon tower.
```

### 149 · Miner's Pie

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_miners_pie.png · 1:1 · transparent PNG

A big round pie in a dented tin dish, its thick golden crust cracked open on one side to show fish and dark mushrooms inside. Steam rises. A crust as thick as a boot sole: food for a whole night shift.

If supplied, use these references only for the indicated details. item_firepot.png — object framing only.
```

### 150 · Frostbite Salve

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_frost_salve.png · 1:1 · transparent PNG

A small round tin with its lid off, filled with a pale, waxy salve flecked with grey-blue mushroom. A Watch emblem (a simple tower) is stamped into the lid, which leans against the tin. A fingertip's worth is missing from the surface.

If supplied, use these references only for the indicated details. item_firepot.png — object framing only.
```

### 151 · Silver Blade

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_silver_blade.png · 1:1 · transparent PNG

A short, heavy Greyhold sword, laid diagonally. Dark forged iron in the middle of the blade, a bright silver edge along both sides that catches the light. A plain leather-wrapped grip, a crossguard shaped like two small picks.

If supplied, use these references only for the indicated details. item_firepot.png — object framing only.
```

### 152 · Rimeborn Fur Cloak

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_fur_cloak.png · 1:1 · transparent PNG

A folded white-grey fur cloak with the leather side visible at one corner, darkened and glossy with resin. A bone toggle and a braided cord. Simple Rimeborn stitch patterns along the hem.

If supplied, use these references only for the indicated details. race_rimeborn.png — Rimeborn patterns only.
```

### 153 · Tide Amulet

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_tide_amulet.png · 1:1 · transparent PNG

A pearl set in a ring of hammered silver, hanging from a thin cord. A small Vael rune like a wave is engraved on the silver. The pearl has a faint blue-green sheen, like the sea under ice.

If supplied, use these references only for the indicated details. item_sparkstone.png — the Vael rune style only.
```

## P5 · Eigen beelden voor stad- en road events

Elk event toont nu het beeld van zijn plek. Zodra `event_<id>` in `data/images.js` staat, toont de game dat in plaats daarvan. Er hoeft niets anders aan de game te veranderen. De beschrijving komt uit de eventtekst; de referentie is het beeld dat het event nu deelt, zodat plek en licht kloppen.

### 154 · A Loose Tongue

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_drunk_guard.png · 16:9 · transparent PNG

An event on the road or in town, called "A Loose Tongue". Paint this moment, as the player reads it (they are "you"): A young Watch guard is propped against a wall, singing to a lamppost. He waves at you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 155 · Ambush

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_snowball.png · 16:9 · transparent PNG

An event on the road or in town, called "Ambush". Paint this moment, as the player reads it (they are "you"): A snowball hits the back of your head. Then another. A gang of children shrieks with delight behind a sled. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 156 · A Light Touch

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_pickpocket.png · 16:9 · transparent PNG

An event on the road or in town, called "A Light Touch". Paint this moment, as the player reads it (they are "you"): Someone bumps into you in the crowd. A small figure hurries away. Your purse feels lighter. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 157 · The Felari Peddler

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_peddler.png · 16:9 · transparent PNG

An event on the road or in town, called "The Felari Peddler". Paint this moment, as the player reads it (they are "you"): A Felari peddler with a tray of curiosities purrs at you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 158 · The Bell

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_bell.png · 16:9 · transparent PNG

An event on the road or in town, called "The Bell". Paint this moment, as the player reads it (they are "you"): In the middle of the night, the old harbour bell rings. Once. Twice. There is nobody in the bell tower. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 159 · The Frozen Well

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_frozen_well.png · 16:9 · transparent PNG

An event on the road or in town, called "The Frozen Well". Paint this moment, as the player reads it (they are "you"): A queue of grumbling townsfolk with buckets stands at the well. It has frozen solid overnight. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 160 · The Hearth Priest

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hearth_priest.png · 16:9 · transparent PNG

An event on the road or in town, called "The Hearth Priest". Paint this moment, as the player reads it (they are "you"): A priest of the Hearthmother rattles a tin cup. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 161 · Fists Outside the Kettle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_brawl.png · 16:9 · transparent PNG

An event on the road or in town, called "Fists Outside the Kettle". Paint this moment, as the player reads it (they are "you"): Two sailors are trying to knock each other's teeth out in the snow. A crowd is already taking bets. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 162 · A Father Asks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_oskar.png · 16:9 · transparent PNG

An event on the road or in town, called "A Father Asks". Paint this moment, as the player reads it (they are "you"): A fisherman grabs your sleeve, eyes red. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 163 · "Thief!"

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_fishwife.png · 16:9 · transparent PNG

An event on the road or in town, called ""Thief!"". Paint this moment, as the player reads it (they are "you"): A fishwife has a Rimeborn boy by the ear. It is a long ear, and a good handle. The boy says nothing. The frost on his cheeks has gone dull with fright, and his hands are empty. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 164 · The Lantern Maker

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_lantern_maker.png · 16:9 · transparent PNG

An event on the road or in town, called "The Lantern Maker". Paint this moment, as the player reads it (they are "you"): The old lantern maker sits among unlit paper lanterns. He holds one up to you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 165 · Blizzard

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_storm.png · 16:9 · transparent PNG

An event on the road or in town, called "Blizzard". Paint this moment, as the player reads it (they are "you"): A blizzard roars in off the sea. Shutters bang. Someone's roof is coming loose with a horrible groan. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 166 · A Pale Figure

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hollowed_edge.png · 16:9 · transparent PNG

An event on the road or in town, called "A Pale Figure". Paint this moment, as the player reads it (they are "you"): At the edge of town, where the mist has crept up the road, a figure stands very still. A man, once. Frost on his eyelashes. He is humming, without breath. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 167 · Whispers at the Kettle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_whispers.png · 16:9 · transparent PNG

An event on the road or in town, called "Whispers at the Kettle". Paint this moment, as the player reads it (they are "you"): Two old fishermen at the next table are arguing in low voices. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 168 · Strange Tracks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_tracks.png · 16:9 · transparent PNG

An event on the road or in town, called "Strange Tracks". Paint this moment, as the player reads it (they are "you"): Tracks cross your path: three-toed, as big as a dinner plate, leading off towards a frozen stream. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 169 · The Snare

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_snared_hunter.png · 16:9 · transparent PNG

An event on the road or in town, called "The Snare". Paint this moment, as the player reads it (they are "you"): A Rimeborn hunter hangs upside down from a tree, one ankle caught in a poacher's snare. A sack of fresh catch lies in the snow below him. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 170 · Cold Snap

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cold_snap.png · 16:9 · transparent PNG

An event on the road or in town, called "Cold Snap". Paint this moment, as the player reads it (they are "you"): The wind turns. Within minutes the cold is so sharp it hurts to breathe. Your fingers stop listening. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 171 · Followed

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_shadowing_wolves.png · 16:9 · transparent PNG

An event on the road or in town, called "Followed". Paint this moment, as the player reads it (they are "you"): Grey shapes keep pace with you between the trees. Two frost wolves, patient as death. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 172 · A Roadside Shrine

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_roadside_shrine.png · 16:9 · transparent PNG

An event on the road or in town, called "A Roadside Shrine". Paint this moment, as the player reads it (they are "you"): A little Hearth shrine stands by the road: a stone niche, a candle stub, a bowl of offered coins frozen to the bottom. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 173 · The Lost Merchant

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_lost_merchant.png · 16:9 · transparent PNG

An event on the road or in town, called "The Lost Merchant". Paint this moment, as the player reads it (they are "you"): A Felari merchant sits on her trunk in the snow, tail wrapped round her feet. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 174 · Thin Ice

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cracking_ice.png · 16:9 · transparent PNG

An event on the road or in town, called "Thin Ice". Paint this moment, as the player reads it (they are "you"): The path crosses a frozen stream. Halfway over, the ice begins to sing: a high, thin crackle spreading out from your feet. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 175 · Northern Lights

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_aurora.png · 16:9 · transparent PNG

An event on the road or in town, called "Northern Lights". Paint this moment, as the player reads it (they are "you"): Night falls early, and the sky begins to burn green and violet. The whole world goes quiet to watch. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 176 · In the Mist

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hollowed_road.png · 16:9 · transparent PNG

An event on the road or in town, called "In the Mist". Paint this moment, as the player reads it (they are "you"): Mist rolls across the road. Out of it walks a woman in a fisherman's coat, frost on her face, eyes like milk. She does not see you yet. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 177 · The Raven

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_raven.png · 16:9 · transparent PNG

An event on the road or in town, called "The Raven". Paint this moment, as the player reads it (they are "you"): A raven lands on a branch beside you and says, quite clearly, It is staring at your coin purse. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 178 · A New Song

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_song.png · 16:9 · transparent PNG

An event on the road or in town, called "A New Song". Paint this moment, as the player reads it (they are "you"): Children in the square are singing a song about the night the beacon nearly went out. One verse is about you. It is not accurate. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 179 · Thin Ice

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_ice.png · 16:9 · transparent PNG

An event on the road or in town, called "Thin Ice". Paint this moment, as the player reads it (they are "you"): A dog has wandered out onto the harbour ice. The ice is groaning. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 180 · An Old Friend

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_debt.png · 16:9 · transparent PNG

An event on the road or in town, called "An Old Friend". Paint this moment, as the player reads it (they are "you"): A smuggler from the Sunken Quay falls into step beside you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_sunken_quay.png — the place, its light and weather.
```

### 181 · The Sled Race

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_race.png · 16:9 · transparent PNG

An event on the road or in town, called "The Sled Race". Paint this moment, as the player reads it (they are "you"): The young hunters are racing dog sleds across the plain. One of them offers you a sled and a grin. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 182 · Lights in the Sky

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_aurora.png · 16:9 · transparent PNG

An event on the road or in town, called "Lights in the Sky". Paint this moment, as the player reads it (they are "you"): An old woman points at the northern lights. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 183 · A Challenge

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_spear.png · 16:9 · transparent PNG

An event on the road or in town, called "A Challenge". Paint this moment, as the player reads it (they are "you"): A young Rimeborn warrior plants his spear in the snow in front of you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 184 · Runaway Cart

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_cart.png · 16:9 · transparent PNG

An event on the road or in town, called "Runaway Cart". Paint this moment, as the player reads it (they are "you"): A loaded ore cart breaks loose at the top of the street and comes rattling down, straight at a group of children. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_greyhold.png — the place, its light and weather.
```

### 185 · The Toll Keeper

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_toll.png · 16:9 · transparent PNG

An event on the road or in town, called "The Toll Keeper". Paint this moment, as the player reads it (they are "you"): A Drakkin toll keeper holds out a scaly hand. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 186 · Blue Light

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_crystal.png · 16:9 · transparent PNG

An event on the road or in town, called "Blue Light". Paint this moment, as the player reads it (they are "you"): A miner shows you a sliver of blue crystal, glowing softly in her palm. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — the place, its light and weather.
```

### 187 · A Lost Kitten

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_cat.png · 16:9 · transparent PNG

An event on the road or in town, called "A Lost Kitten". Paint this moment, as the player reads it (they are "you"): A Felari boy is crying on the quay. His kitten has climbed the mast of a moored ship and will not come down. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 188 · The Preacher

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_preacher.png · 16:9 · transparent PNG

An event on the road or in town, called "The Preacher". Paint this moment, as the player reads it (they are "you"): A preacher on a barrel shouts that the Pale Silence is coming south. People are listening. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 189 · Quick Fingers

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_cutpurse.png · 16:9 · transparent PNG

An event on the road or in town, called "Quick Fingers". Paint this moment, as the player reads it (they are "you"): In the crowd you feel a hand slide into your coat. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 190 · Rovers

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_rovers.png · 16:9 · transparent PNG

An event on the road or in town, called "Rovers". Paint this moment, as the player reads it (they are "you"): Three figures with scarves over their faces step out from behind the rocks. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 191 · A Fellow Traveller

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_traveller.png · 16:9 · transparent PNG

An event on the road or in town, called "A Fellow Traveller". Paint this moment, as the player reads it (they are "you"): An old peddler with a mule asks if he can walk with you for a while. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_coast.png — the place, its light and weather.
```

### 192 · Whiteout

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_storm.png · 16:9 · transparent PNG

An event on the road or in town, called "Whiteout". Paint this moment, as the player reads it (they are "you"): The wind rises and the world turns white. You cannot see your own hands. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 193 · A Wayside Shrine

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_shrine.png · 16:9 · transparent PNG

An event on the road or in town, called "A Wayside Shrine". Paint this moment, as the player reads it (they are "you"): A small shrine to the Hearth stands by the road, its candle long gone out. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ice_shrine.png — the place, its light and weather.
```

### 194 · A Cracked Axle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_axle.png · 16:9 · transparent PNG

An event on the road or in town, called "A Cracked Axle". Paint this moment, as the player reads it (they are "you"): Halfway up a hill your cart lurches, and something cracks underneath. The crates shift. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_coast.png — the place, its light and weather.
```

### 195 · Freezing Rain

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_rain.png · 16:9 · transparent PNG

An event on the road or in town, called "Freezing Rain". Paint this moment, as the player reads it (they are "you"): Rain turns to ice as it falls. It drips through every gap in your load. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_coast.png — the place, its light and weather.
```

### 196 · A Burnt-out Camp

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_scrap.png · 16:9 · transparent PNG

An event on the road or in town, called "A Burnt-out Camp". Paint this moment, as the player reads it (they are "you"): The remains of a camp by the road: a cold fire, a torn pack, and a tin box half buried in the ash. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_coast.png — the place, its light and weather.
```

### 197 · A Broken Wheel

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_cart.png · 16:9 · transparent PNG

An event on the road or in town, called "A Broken Wheel". Paint this moment, as the player reads it (they are "you"): A merchant's cart lies tilted in the ditch. The merchant is sitting on it, looking at the sky. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_coast.png — the place, its light and weather.
```

### 198 · Hungry Wolves

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_wolves.png · 16:9 · transparent PNG

An event on the road or in town, called "Hungry Wolves". Paint this moment, as the player reads it (they are "you"): Grey shapes trot along beside the road, keeping pace. Waiting for you to slip. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 199 · Strange Tracks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sn_tracks.png · 16:9 · transparent PNG

An event on the road or in town, called "Strange Tracks". Paint this moment, as the player reads it (they are "you"): Huge paw prints cross the road, each one as wide as a shield. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 200 · Rockfall

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ps_rockfall.png · 16:9 · transparent PNG

An event on the road or in town, called "Rockfall". Paint this moment, as the player reads it (they are "you"): With a crack like thunder, rocks come tumbling down the slope above you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 201 · Lights in the Dark

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_lights.png · 16:9 · transparent PNG

An event on the road or in town, called "Lights in the Dark". Paint this moment, as the player reads it (they are "you"): Pale lights drift across the snow towards you. No lanterns. No people holding them. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 202 · A Figure on the Road

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_hollowed.png · 16:9 · transparent PNG

An event on the road or in town, called "A Figure on the Road". Paint this moment, as the player reads it (they are "you"): Someone stands in the middle of the road. Frost covers their clothes. They turn their head towards you very slowly. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 203 · A Light in a Window

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_inn.png · 16:9 · transparent PNG

An event on the road or in town, called "A Light in a Window". Paint this moment, as the player reads it (they are "you"): A farmhouse with one lit window. A woman opens the door before you knock. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

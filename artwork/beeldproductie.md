# Ysmund: The Dark Beacon
## Basislijst voor 93 illustraties

De [illustratiebibliotheek](https://mathijsblokland.github.io/ysmund/artwork/) combineert deze lijst met alle bestanden `nieuwe-beelden-*.md`. Bewerk de status in de oorspronkelijke tabel. De aantallen hieronder gelden voor de basislijst.

- [94–107 · B1](nieuwe-beelden-b1.md)
- [108–114 · B2](nieuwe-beelden-b2.md)
- [115–133 · B3](nieuwe-beelden-b3.md)
- [134 · C1](nieuwe-beelden-c1.md)
- [135–148 · C3](nieuwe-beelden-c3.md)
- [149–153 · RECEPTEN](nieuwe-beelden-recepten.md)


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
| 4 | Fase B en hoofdstuk 2 | 33 | 61–93 |

| Toepassing | Verhouding uit de lijst | Voorgestelde export in px | Aantal |
| --- | --- | --- | ---: |
| Intro, scènes en eindes | 16:9 | 1920 × 1080 | 31 |
| Volken, portretten, vijanden en kaarten | 3:4 | 1200 × 1600 | 30 |
| Klassen, achtergronden, voorwerpen en grondstoffen | 1:1 | 1024 × 1024 | 23 |
| Voertuigen | 4:3 | 1600 × 1200 | 8 |
| Titelbeeld | 9:16 | 1080 × 1920 | 1 |

De verhoudingen en namen liggen vast in de aangeleverde lijst. Pixelmaten, volgorde en details zoals kadrering, slijtage en kijkrichting zijn voorstellen. Gebruik voor Rimewild de vaste posities in opdracht 75.

### Inpassing in de game

- De bibliotheek toont gekoppelde spelbeelden uit `data/images.js` en gedeelde previews. Een plek in de interface zegt niets over de productiestatus.
- Bij aankomst, op het plein en aan het begin van Lantern Night flakkert het baken volgens de speltekst. De opdrachten volgen hier het verhaal. In `scene_beacon_dark` is de schaal leeg.
- De vijf speelbare volken zijn volledige figuren. De portretten leggen de nadruk op gezicht en houding. Jorik krijgt in dit voorstel een zittend portret om ook zijn laarzen te tonen.
- Het titelbeeld houdt bovenin ruimte voor tekst van de app. Op de kaart staan geen namen. Alleen de speelkaarten krijgen een geschilderde sierrand binnen de kaartvorm. Witte mist is geen monster en een gedoofde vuurschaal blijft donker.

### Controle voor goedkeuring

- **Handen eerst.** Bekijk elk zichtbaar persoon op ware grootte. Tel de vingers: vier en een duim, bij Frogfolk drie en een duim. Kijk aan de duim of er een linkerhand aan de linkerarm zit en een rechterhand aan de rechterarm. Duwt, trekt of draagt iemand iets met twee handen, dan is dat één linker- en één rechterhand. Volg elke arm terug naar de schouder. Klopt één hand niet, dan keur je het beeld af.
- **Eventbeelden (`event_*`)** vullen het hele vlak van 16:9. Ze zijn dekkend, zonder getekende rand, marge, rafelrand of vervaging, want de game zet ze in een kaart met een eigen lijst. De punten over transparantie hieronder gelden niet voor deze beelden.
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
| 35 | P2 | `scene_sunken_quay.png` | Scène | 16:9 | Te herzien | 28, 31 |
| 36 | P2 | `scene_icewood.png` | Scène | 16:9 | In de game | 26 |
| 37 | P2 | `scene_ice_shrine.png` | Scène | 16:9 | In de game | 22 |
| 38 | P2 | `scene_hvitmark.png` | Scène | 16:9 | In de game | 29, 14 |
| 39 | P2 | `scene_quartermaster.png` | Scène | 16:9 | In de game | 20 |
| 40 | P2 | `scene_battle.png` | Scène | 16:9 | Te herzien | — |
| 41 | P2 | `scene_road_pass.png` | Scène | 16:9 | In de game | — |
| 42 | P2 | `scene_wreck.png` | Scène | 16:9 | Te herzien | — |
| 43 | P2 | `scene_harbour.png` | Scène | 16:9 | Te herzien | 21, 42 |
| 44 | P2 | `scene_cellar.png` | Scène | 16:9 | In de game | 39 |
| 45 | P2 | `scene_lantern_night.png` | Scène | 16:9 | In de game | 11, 01 |
| 46 | P2 | `ending_bitter_flame.png` | Einde | 16:9 | In de game | 01, 38 |
| 47 | P2 | `ending_frost_lord.png` | Einde | 16:9 | In de game | 11, 12 |
| 48 | P2 | `ending_silence.png` | Einde | 16:9 | In de game | 02, 12 |
| 49 | P3 | `class_fighter.png` | Klasse | 1:1 | In de game | — |
| 50 | P3 | `class_mage.png` | Klasse | 1:1 | In de game | 49 |
| 51 | P3 | `class_rogue.png` | Klasse | 1:1 | In de game | 49 |
| 52 | P3 | `class_ranger.png` | Klasse | 1:1 | In de game | 49 |
| 53 | P3 | `class_alchemist.png` | Klasse | 1:1 | In de game | 49 |
| 54 | P3 | `origin_sailor.png` | Achtergrond | 1:1 | In de game | 49 |
| 55 | P3 | `origin_merchant.png` | Achtergrond | 1:1 | In de game | 49 |
| 56 | P3 | `origin_hunter.png` | Achtergrond | 1:1 | In de game | 52 |
| 57 | P3 | `origin_acolyte.png` | Achtergrond | 1:1 | In de game | 49 |
| 58 | P3 | `origin_thief.png` | Achtergrond | 1:1 | In de game | 51 |
| 59 | P3 | `origin_noble.png` | Achtergrond | 1:1 | In de game | 55 |
| 60 | P3 | `card_back.png` | Speelkaart | 3:4 | In de game | 50 |
| 61 | P4 | `scene_greyhold.png` | Scène | 16:9 | In de game | — |
| 62 | P4 | `scene_greyhold_mine.png` | Scène | 16:9 | In de game | 61 |
| 63 | P4 | `scene_saltmere.png` | Scène | 16:9 | In de game | — |
| 64 | P4 | `scene_murkwater.png` | Scène | 16:9 | In de game | 15 |
| 65 | P4 | `scene_drowned_spire.png` | Scène | 16:9 | In de game | — |
| 66 | P4 | `cart_handcart.png` | Kar of slee | 4:3 | In de game | — |
| 67 | P4 | `cart_mule.png` | Kar of slee | 4:3 | In de game | 66 |
| 68 | P4 | `cart_covered.png` | Kar of slee | 4:3 | In de game | 67 |
| 69 | P4 | `cart_ox.png` | Kar of slee | 4:3 | In de game | 68 |
| 70 | P4 | `cart_sledge.png` | Kar of slee | 4:3 | In de game | 67 |
| 71 | P4 | `cart_forge.png` | Kar of slee | 4:3 | In de game | 66 |
| 72 | P4 | `cart_alchemist.png` | Kar of slee | 4:3 | In de game | 66, 53 |
| 73 | P4 | `cart_cold.png` | Kar of slee | 4:3 | In de game | 66 |
| 74 | P4 | `scene_road_coast.png` | Scène | 16:9 | Te herzien | 67, 68 |
| 75 | P4 | `map_rimewild.png` | Wereldkaart | 3:4 | Vervallen | 02, 61, 63, 64, 65 |
| 76 | P4 | `enemy_ice_bear.png` | Vijand | 3:4 | In de game | 26 |
| 77 | P4 | `enemy_bog_lurker.png` | Vijand | 3:4 | In de game | 64 |
| 78 | P4 | `enemy_deepcrawler.png` | Vijand | 3:4 | In de game | 62 |
| 79 | P4 | `enemy_silence_wisp.png` | Vijand | 3:4 | In de game | 34 |
| 80 | P4 | `item_healing_draught.png` | Voorwerp | 1:1 | In de game | 53 |
| 81 | P4 | `item_smokebomb.png` | Voorwerp | 1:1 | In de game | 80 |
| 82 | P4 | `item_firepot.png` | Voorwerp | 1:1 | In de game | 81 |
| 83 | P4 | `item_sparkstone.png` | Voorwerp | 1:1 | In de game | 80 |
| 84 | P4 | `item_black_shell.png` | Voorwerp | 1:1 | In de game | 25 |
| 85 | P4 | `item_ice_feather.png` | Voorwerp | 1:1 | In de game | 83 |
| 86 | P4 | `mat_salt.png` | Grondstof | 1:1 | In de game | 80 |
| 87 | P4 | `mat_frostcap.png` | Grondstof | 1:1 | In de game | 85 |
| 88 | P4 | `mat_bog_herb.png` | Grondstof | 1:1 | In de game | 64 |
| 89 | P4 | `mat_iron_ore.png` | Grondstof | 1:1 | In de game | 62 |
| 90 | P4 | `mat_frost_crystal.png` | Grondstof | 1:1 | In de game | 85 |
| 91 | P4 | `mat_whale_oil.png` | Grondstof | 1:1 | In de game | 82 |
| 92 | P4 | `card_blessing.png` | Speelkaart | 3:4 | In de game | 60 |
| 93 | P4 | `card_curse.png` | Speelkaart | 3:4 | In de game | 60, 92 |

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

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current scene_sunken_quay.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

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

Place: The Rimeborn camp of Hvitmark on the open white plain: tents of whalebone and hide, racks of furs, spears, sledges, a small fire. Onlookers are Rimeborn. No Beacon, no harbour town, no moored ships, no paper lanterns. No timber houses.
New version. Do not use the current scene_battle.png as an example. The Watch, humans in dark cloaks with swords, comes from the left. Rimeborn with spears stand before their tents. This scene is also shown when the camp burns: let thin dark smoke rise behind the tents.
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

Place: Open pack ice on the Frostsea, a mile from shore. The coast is only a low, faint line on the horizon.
Revision. Supply the current scene_wreck.png and edit it. Keep the ship, the composition and the light. Take the Beacon, its cliff and the town out completely: no tower, no houses and no fire. Fill that side with pack ice, grey sky and pale mist.
```

### 43 · De bevroren haven

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
scene_harbour.png · 16:9 · transparent PNG

On a small frozen harbour, fishing boats are locked in ice and frozen nets stand stiff. Rurik, the huge bearded sailor in a wool cap, sits on an upturned barrel mending a net. Show the tension of the thread between his tattooed forearms. Above one shoulder, far out on the ice, retain the tiny dark tilt of the broken-masted wreck.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current scene_harbour.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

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

Place: A wild northern coast far from any town: rock, snow, open sea. No Beacon, no houses, no harbour, no moored ships, no paper lanterns.
Revision. Supply the current scene_road_coast.png and edit it. Keep the road, the mule cart, the covered wagon and the dawn light. Change only the background: take out the town, its cliff and the Beacon, and let pine hills and open sea run on.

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


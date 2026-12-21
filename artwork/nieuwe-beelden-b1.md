# Nieuwe beelden voor fase B1 · de Rimewild

Dit bestand is een **aanvraag**. Het is nog geen onderdeel van de productielijst. Fase B1 heeft de open wereld na hoofdstuk 1 toegevoegd: de kaart, reizen, dag en nacht, Hvitmark Camp, Greyhold, Saltmere en de Drowned Spire. Hiervoor zijn 14 nieuwe beelden nodig en moeten 2 bestaande opdrachten worden aangepast.

De opdrachten hieronder volgen al de vorm van [beeldproductie.md](beeldproductie.md) en de regels van de [masterprompt](masterprompt.md). Ze kunnen dus vrijwel letterlijk worden overgenomen.

## Voor wie dit verwerkt (bijvoorbeeld ChatGPT)

1. Voeg de 14 tabelrijen hieronder toe aan het **Productieoverzicht** in `beeldproductie.md`, direct na rij 93.
2. Voeg de 14 opdrachtblokken toe aan het einde van de sectie **P4 · Fase B en hoofdstuk 2**, in nummervolgorde.
3. Vervang de opdrachtblokken van **65** en **75** door de nieuwe versies hieronder. Pas bij 75 ook de tabelrij aan.
4. Werk de aantallen bij: de kop (*93 illustraties* wordt 107), de tabel **Omvang en formaat** (P4: 47 beelden, volgnummer 61–107) en de aantallen per verhouding. Ook de tekst in de README en de PR-beschrijving noemen 93.
5. Draai `node artwork/sync.mjs` en daarna `node artwork/sync.mjs --check`. Het script controleert nummers, verhoudingen en verwijzingen.
6. Verwijder dit bestand in dezelfde PR, zodat er één bron blijft.

De beelden zelf hoeven nog niet gemaakt te worden. Alle nieuwe ID's hebben al een tekstvak in de game (`data/images.js`). De vier portretten hebben net als de andere portretten nog geen vaste plek in de schermen.

## Wat de game nu laat zien

| Plek in de game | Beeld |
| --- | --- |
| Reizen tussen plaatsen | `scene_road_coast` (74, bestaand) |
| Ysmund: plein, Kettle, haven, wachttoren | bestaande beelden uit hoofdstuk 1 |
| Ysmund: het baken, waar Edda 's nachts werkt | `scene_beacon_keeper` (98, nieuw) |
| Hvitmark Camp en de kloof van de ijsbeer | `scene_hvitmark` en `scene_icewood` (bestaand) |
| Greyhold: straat en mijn | `scene_greyhold`, `scene_greyhold_mine` (bestaand) |
| Greyhold: herberg en smidse | `scene_greyhold_inn`, `scene_greyhold_forge` (99, 100, nieuw) |
| Saltmere: haven en markt | `scene_saltmere` (bestaand) |
| Saltmere: abdij en taveerne | `scene_saltmere_abbey`, `scene_saltmere_tavern` (101, 102, nieuw) |
| De Drowned Spire: buiten | `scene_drowned_spire` (65, aangepast) |
| De Drowned Spire: binnen en bovenop | `scene_spire_stairs`, `scene_spire_top` (103, 104, nieuw) |
| Vijanden onderweg en in de Spire | `enemy_ice_bear`, `enemy_deepcrawler`, `enemy_road_reaver`, `enemy_frost_wolf`, `enemy_hollowed` (bestaand) |
| Kaart | `map_rimewild` (75, aangepast) |
| Nieuwe voorwerpen | `item_keepers_lantern`, `item_sealed_letter`, `item_keeper_reply` (105–107, nieuw) |

## Belangrijk voor het verhaal

- **De Drowned Spire** is de tweede toren van de Vael, het volk dat de Beacons bouwde. Hij staat op een zwarte rotspilaar in zee, een dag lopen ten noorden van Ysmund. Bij eb loopt er een pad van gladde stenen naartoe. Bij vloed verdwijnt dat pad. Bovenop staat een **koude stenen vuurschaal**. Dat is geen ijzeren schaal zoals op het baken van Ysmund. De Spire heeft dus wel een schaal, maar die is van steen en is al eeuwen koud.
- **Twee vuren:** de runen zeggen dat de Silence werd tegengehouden door twee vuren, één op het land en één op de zee. Het baken van Ysmund brandt weer. Het tweede vuur nog niet.
- Het baken brandt in de open wereld weer goud, zoals aan het einde van hoofdstuk 1 bij *The True Light*.
- Edda werkt 's nachts en slaapt overdag. Haar beeld is dus nachtelijk.

## Nieuwe tabelrijen

```text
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
```

## Nieuwe opdrachten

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

## Aangepaste opdrachten

### 65 · De Drowned Spire (vervangt de huidige opdracht)

De oude opdracht vraagt om open zee zonder rots en zonder vuurschaal. In het verhaal staat de toren op een rotspilaar met een stenen pad bij eb, en bovenop staat een koude stenen schaal.

```text
scene_drowned_spire.png · 16:9 · transparent PNG

An ancient, half-ruined stone tower of the Vael rises from a stack of black rock in the grey sea. At low tide a narrow causeway of slick, weed-covered stones leads from the near shore across the water to its base. Waves break against the stack. Beneath the broken upper edge, a band of faintly luminous carved marks catches the light; on top, the rim of a wide stone fire bowl is just visible, dark and cold. Keep the runes abstract and non-alphabetic. Place the tower and causeway in the central third. No harbour buildings, no fire or glow at the top, and nothing that resembles the iron bowl of the Beacon of Ysmund.
```

### 75 · Kaart van Rimewild (vervangt de huidige opdracht)

De kaart in de game is een staand vlak van 390 × 520 punten op de telefoon, dus 3:4. Een kaart van 4:3 wordt daar sterk bijgesneden. Voorstel: maak de kaart **3:4** (1200 × 1600 px). Pas dan in de tabelrij de ratio aan naar 3:4 en in de masterprompt de regel `map · 4:3` naar `map · 3:4`. Wil je toch 4:3 houden, dan moeten de posities in de game na het maken opnieuw worden afgesteld.

De game zet zelf de pinnen, namen en routes op de kaart. Het beeld moet de plaatsen op deze posities hebben (gemeten vanaf linksboven):

| Plaats | Horizontaal | Verticaal |
| --- | ---: | ---: |
| The Drowned Spire | 14% | 17% |
| Hvitmark Camp | 61% | 18% |
| Ysmund | 24% | 43% |
| Murkwater (later) | 18% | 62% |
| Greyhold | 82% | 60% |
| Saltmere | 33% | 78% |

Rechtsboven staat in de game een kompas. Houd dat hoekje rustig.

```text
map_rimewild.png · 3:4 · transparent PNG

A single hand-painted, unlabelled map of the Rimewild coast viewed from above, in portrait format. The grey Frostsea fills the left edge, with drifting ice in the north. Place the landmarks exactly at these positions, measured from the top-left corner as a percentage of width and height: the half-sunken Drowned Spire on a small rock stack just offshore at 14% / 17%; the Rimeborn camp of hide tents on a white inland plain at 61% / 18%; Ysmund with its cliff and tower on the coast at 24% / 43%; the coastal marsh of Murkwater at 18% / 62%; the mining town Greyhold on a grey mountain ridge at 82% / 60%; the warmer southern port Saltmere on a sheltered bay at 33% / 78%. Reduce each place to a distinct miniature silhouette. Keep the top-right corner calm and empty for an overlay. Let the land grow slightly warmer in colour towards the south. Fade the outer sea into alpha. No roads, borders, text, compass, pins or legend.

If supplied, use these references only for the indicated details. scene_arrival.png — Ysmund. scene_greyhold.png — Greyhold. scene_saltmere.png — Saltmere. scene_murkwater.png — Murkwater. scene_drowned_spire.png — Drowned Spire.
```

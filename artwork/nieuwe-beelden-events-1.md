# Nieuwe beelden voor de events (1)

Alle 50 stad-, road- en nachtevents delen nu het beeld van hun plek. Elk event krijgt hier een eigen beeld. Zodra `event_<id>` (zonder `ev_` of `wv_`) in `data/images.js` staat, toont de game dat beeld in plaats van het beeld van de plek. Verder hoeft er niets aan de game te veranderen.

Elk beeld vult de eventkaart: 16:9, dekkend en tot aan de rand geschilderd, zonder getekende rand. De game tekent de lijst.

De beschrijving komt uit de eventtekst, zonder wat mensen zeggen. De referentie is het beeld dat het event nu deelt, zodat plek en licht kloppen.

## Nieuwe tabelrijen

```text
| 154 | P5 | `event_drunk_guard.png` | Scène | 16:9 | In de game | 8 |
| 155 | P5 | `event_snowball.png` | Scène | 16:9 | In de game | 8 |
| 156 | P5 | `event_pickpocket.png` | Scène | 16:9 | In de game | 8 |
| 157 | P5 | `event_peddler.png` | Scène | 16:9 | In de game | 8 |
| 158 | P5 | `event_bell.png` | Scène | 16:9 | In de game | 8 |
| 159 | P5 | `event_frozen_well.png` | Scène | 16:9 | In de game | 8 |
| 160 | P5 | `event_hearth_priest.png` | Scène | 16:9 | In de game | 10 |
| 161 | P5 | `event_brawl.png` | Scène | 16:9 | In de game | 10 |
| 162 | P5 | `event_oskar.png` | Scène | 16:9 | In de game | 43 |
| 163 | P5 | `event_fishwife.png` | Scène | 16:9 | In de game | 43 |
| 164 | P5 | `event_lantern_maker.png` | Scène | 16:9 | In de game | 8 |
| 165 | P5 | `event_storm.png` | Scène | 16:9 | In de game | 12 |
| 166 | P5 | `event_hollowed_edge.png` | Scène | 16:9 | In de game | 12 |
| 167 | P5 | `event_whispers.png` | Scène | 16:9 | In de game | 10 |
| 168 | P5 | `event_tracks.png` | Scène | 16:9 | In de game | 36 |
| 169 | P5 | `event_snared_hunter.png` | Scène | 16:9 | In de game | 36 |
| 170 | P5 | `event_cold_snap.png` | Scène | 16:9 | In de game | 36 |
| 171 | P5 | `event_shadowing_wolves.png` | Scène | 16:9 | In de game | 36 |
| 172 | P5 | `event_roadside_shrine.png` | Scène | 16:9 | In de game | 36 |
| 173 | P5 | `event_lost_merchant.png` | Scène | 16:9 | In de game | 36 |
| 174 | P5 | `event_cracking_ice.png` | Scène | 16:9 | In de game | 41 |
| 175 | P5 | `event_aurora.png` | Scène | 16:9 | In de game | 41 |
| 176 | P5 | `event_hollowed_road.png` | Scène | 16:9 | In de game | 41 |
| 177 | P5 | `event_raven.png` | Scène | 16:9 | In de game | 36 |
| 178 | P5 | `event_ys_song.png` | Scène | 16:9 | In de game | 8 |
| 179 | P5 | `event_ys_ice.png` | Scène | 16:9 | In de game | 43 |
| 180 | P5 | `event_ys_debt.png` | Scène | 16:9 | In de game | 35 |
| 181 | P5 | `event_cp_race.png` | Scène | 16:9 | In de game | 38 |
| 182 | P5 | `event_cp_aurora.png` | Scène | 16:9 | In de game | 38 |
| 183 | P5 | `event_cp_spear.png` | Scène | 16:9 | In de game | 38 |
| 184 | P5 | `event_gh_cart.png` | Scène | 16:9 | In de game | 61 |
| 185 | P5 | `event_gh_toll.png` | Scène | 16:9 | In de game | 41 |
| 186 | P5 | `event_gh_crystal.png` | Scène | 16:9 | In de game | 62 |
| 187 | P5 | `event_sm_cat.png` | Scène | 16:9 | In de game | 63 |
| 188 | P5 | `event_sm_preacher.png` | Scène | 16:9 | In de game | 63 |
| 189 | P5 | `event_sm_cutpurse.png` | Scène | 16:9 | In de game | 63 |
| 190 | P5 | `event_rd_rovers.png` | Scène | 16:9 | In de game | 41 |
| 191 | P5 | `event_rd_traveller.png` | Scène | 16:9 | In de game | 41 |
| 192 | P5 | `event_rd_storm.png` | Scène | 16:9 | In de game | 41 |
| 193 | P5 | `event_rd_shrine.png` | Scène | 16:9 | In de game | 41 |
| 194 | P5 | `event_rd_axle.png` | Scène | 16:9 | In de game | 41 |
| 195 | P5 | `event_rd_rain.png` | Scène | 16:9 | In de game | 41 |
| 196 | P5 | `event_rd_scrap.png` | Scène | 16:9 | In de game | 41 |
| 197 | P5 | `event_rd_cart.png` | Scène | 16:9 | In de game | 41 |
| 198 | P5 | `event_rd_wolves.png` | Scène | 16:9 | In de game | 36 |
| 199 | P5 | `event_sn_tracks.png` | Scène | 16:9 | In de game | 36 |
| 200 | P5 | `event_ps_rockfall.png` | Scène | 16:9 | In de game | 41 |
| 201 | P5 | `event_nt_lights.png` | Scène | 16:9 | In de game | 41 |
| 202 | P5 | `event_nt_hollowed.png` | Scène | 16:9 | In de game | 41 |
| 203 | P5 | `event_nt_inn.png` | Scène | 16:9 | In de game | 10 |
```

## Nieuwe opdrachten

### 154 · A Loose Tongue

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_drunk_guard.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "A Loose Tongue". Paint this moment, as the player reads it (they are "you"): A young Watch guard is propped against a wall, singing to a lamppost. He waves at you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_drunk_guard.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 155 · Ambush

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_snowball.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "Ambush". Paint this moment, as the player reads it (they are "you"): A snowball hits the back of your head. Then another. A gang of children shrieks with delight behind a sled. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_snowball.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 156 · A Light Touch

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_pickpocket.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "A Light Touch". Paint this moment, as the player reads it (they are "you"): Someone bumps into you in the crowd. A small figure hurries away. Your purse feels lighter. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_pickpocket.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 157 · The Felari Peddler

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_peddler.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "The Felari Peddler". Paint this moment, as the player reads it (they are "you"): A Felari peddler with a tray of curiosities purrs at you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_peddler.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 158 · The Bell

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_bell.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "The Bell". Paint this moment, as the player reads it (they are "you"): In the middle of the night, the old harbour bell rings. Once. Twice. There is nobody in the bell tower. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_bell.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 159 · The Frozen Well

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_frozen_well.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "The Frozen Well". Paint this moment, as the player reads it (they are "you"): A queue of grumbling townsfolk with buckets stands at the well. It has frozen solid overnight. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_frozen_well.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 160 · The Hearth Priest

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hearth_priest.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "The Hearth Priest". Paint this moment, as the player reads it (they are "you"): A priest of the Hearthmother rattles a tin cup. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 161 · Fists Outside the Kettle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_brawl.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Fists Outside the Kettle". Paint this moment, as the player reads it (they are "you"): Two sailors are trying to knock each other's teeth out in the snow. A crowd is already taking bets. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 162 · A Father Asks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_oskar.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "A Father Asks". Paint this moment, as the player reads it (they are "you"): A fisherman grabs your sleeve, eyes red. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_oskar.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 163 · "Thief!"

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_fishwife.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called ""Thief!"". Paint this moment, as the player reads it (they are "you"): A fishwife has a Rimeborn boy by the ear. It is a long ear, and a good handle. The boy says nothing. The frost on his cheeks has gone dull with fright, and his hands are empty. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_fishwife.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 164 · The Lantern Maker

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_lantern_maker.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "The Lantern Maker". Paint this moment, as the player reads it (they are "you"): The old lantern maker sits among unlit paper lanterns. He holds one up to you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_lantern_maker.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 165 · Blizzard

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_storm.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "Blizzard". Paint this moment, as the player reads it (they are "you"): A blizzard roars in off the sea. Shutters bang. Someone's roof is coming loose with a horrible groan. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: Ysmund, the northern harbour town, without the Beacon in view.
Revision. Supply the current event_storm.png and edit it. Keep the figures, their poses, the composition and the light. Take the Beacon out completely: no tower, no cliff with a tower and no fire above the roofs. Fill that spot with cloud, snowy hillside or more rooftops. Do not replace it with a dark or unlit tower.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 166 · A Pale Figure

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hollowed_edge.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "A Pale Figure". Paint this moment, as the player reads it (they are "you"): At the edge of town, where the mist has crept up the road, a figure stands very still. A man, once. Frost on his eyelashes. He is humming, without breath. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_pale_silence.png — the place, its light and weather.
```

### 167 · Whispers at the Kettle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_whispers.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Whispers at the Kettle". Paint this moment, as the player reads it (they are "you"): Two old fishermen at the next table are arguing in low voices. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

### 168 · Strange Tracks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_tracks.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Strange Tracks". Paint this moment, as the player reads it (they are "you"): Tracks cross your path: three-toed, as big as a dinner plate, leading off towards a frozen stream. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 169 · The Snare

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_snared_hunter.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "The Snare". Paint this moment, as the player reads it (they are "you"): A Rimeborn hunter hangs upside down from a tree, one ankle caught in a poacher's snare. A sack of fresh catch lies in the snow below him. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 170 · Cold Snap

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cold_snap.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "Cold Snap". Paint this moment, as the player reads it (they are "you"): The wind turns. Within minutes the cold is so sharp it hurts to breathe. Your fingers stop listening. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: bare pines bent by the wind, snow blowing flat. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
New version. Do not use the current event_cold_snap.png as an example. The hero is alone and looks at stiff, reddened fingers.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 171 · Followed

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_shadowing_wolves.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Followed". Paint this moment, as the player reads it (they are "you"): Grey shapes keep pace with you between the trees. Two frost wolves, patient as death. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 172 · A Roadside Shrine

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_roadside_shrine.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Roadside Shrine". Paint this moment, as the player reads it (they are "you"): A little Hearth shrine stands by the road: a stone niche, a candle stub, a bowl of offered coins frozen to the bottom. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: The same forest road.
Revision. Supply the current event_roadside_shrine.png and edit it. Keep everything. Only put the candle out: a cold stub with a black wick, no glow in the niche. The coins stay frozen in the bowl.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 173 · The Lost Merchant

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_lost_merchant.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "The Lost Merchant". Paint this moment, as the player reads it (they are "you"): A Felari merchant sits on her trunk in the snow, tail wrapped round her feet. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: silent frozen pines on all sides, and her own footprints curving round in a circle. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_lost_merchant.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 174 · Thin Ice

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cracking_ice.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "Thin Ice". Paint this moment, as the player reads it (they are "you"): The path crosses a frozen stream. Halfway over, the ice begins to sing: a high, thin crackle spreading out from your feet. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: An empty snowy road through the wild: a narrow frozen stream between snowy banks, the path going on at the other side. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
New version. Do not use the current event_cracking_ice.png as an example. The hero is halfway across. White cracks spread from the feet.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 175 · Northern Lights

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_aurora.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "Northern Lights". Paint this moment, as the player reads it (they are "you"): Night falls early, and the sky begins to burn green and violet. The whole world goes quiet to watch. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: An empty snowy road through the wild: a wide white plain under a huge sky. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
New version. Do not use the current event_aurora.png as an example. The hero has stopped on the road, alone, small under the green and violet light.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 176 · In the Mist

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_hollowed_road.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "In the Mist". Paint this moment, as the player reads it (they are "you"): Mist rolls across the road. Out of it walks a woman in a fisherman's coat, frost on her face, eyes like milk. She does not see you yet. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: An empty snowy road through the wild: mist between dark pines. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_hollowed_road.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 177 · The Raven

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_raven.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "The Raven". Paint this moment, as the player reads it (they are "you"): A raven lands on a branch beside you and says, quite clearly, It is staring at your coin purse. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 178 · A New Song

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_song.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "A New Song". Paint this moment, as the player reads it (they are "you"): Children in the square are singing a song about the night the beacon nearly went out. One verse is about you. It is not accurate. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_ysmund_square.png — the place, its light and weather.
```

### 179 · Thin Ice

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_ice.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Thin Ice". Paint this moment, as the player reads it (they are "you"): A dog has wandered out onto the harbour ice. The ice is groaning. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_harbour.png — the place, its light and weather.
```

### 180 · An Old Friend

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ys_debt.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "An Old Friend". Paint this moment, as the player reads it (they are "you"): A smuggler from the Sunken Quay falls into step beside you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_sunken_quay.png — the place, its light and weather.
```

### 181 · The Sled Race

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_race.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "The Sled Race". Paint this moment, as the player reads it (they are "you"): The young hunters are racing dog sleds across the plain. One of them offers you a sled and a grin. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 182 · Lights in the Sky

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_aurora.png · 16:9 · opaque full-bleed PNG, no border

An event in the camp, called "Lights in the Sky". Paint this moment, as the player reads it (they are "you"): An old woman points at the northern lights. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: The Rimeborn camp of Hvitmark on the open white plain: tents of whalebone and hide, racks of furs, spears, sledges, a small fire. Onlookers are Rimeborn. No Beacon, no harbour town, no moored ships, no paper lanterns. No timber houses.
New version. Do not use the current event_cp_aurora.png as an example. The old woman is a Rimeborn elder: pale blue skin, long pointed ears, frost along the cheekbones. She points up at the green light.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 183 · A Challenge

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_cp_spear.png · 16:9 · opaque full-bleed PNG, no border

An event in the camp, called "A Challenge". Paint this moment, as the player reads it (they are "you"): A young Rimeborn warrior plants his spear in the snow in front of you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: The Rimeborn camp of Hvitmark on the open white plain: tents of whalebone and hide, racks of furs, spears, sledges, a small fire. Onlookers are Rimeborn. No Beacon, no harbour town, no moored ships, no paper lanterns. No timber houses.
Revision. Supply the current event_cp_spear.png and edit it. Keep the warrior, the spear and the hero. Replace the town and the onlookers.

If supplied, use these references only for the indicated details. scene_hvitmark.png — the place, its light and weather.
```

### 184 · Runaway Cart

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_cart.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Runaway Cart". Paint this moment, as the player reads it (they are "you"): A loaded ore cart breaks loose at the top of the street and comes rattling down, straight at a group of children. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_greyhold.png — the place, its light and weather.
```

### 185 · The Toll Keeper

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_toll.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "The Toll Keeper". Paint this moment, as the player reads it (they are "you"): A Drakkin toll keeper holds out a scaly hand. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 186 · Blue Light

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_gh_crystal.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Blue Light". Paint this moment, as the player reads it (they are "you"): A miner shows you a sliver of blue crystal, glowing softly in her palm. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_greyhold_mine.png — the place, its light and weather.
```

### 187 · A Lost Kitten

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_cat.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "A Lost Kitten". Paint this moment, as the player reads it (they are "you"): A Felari boy is crying on the quay. His kitten has climbed the mast of a moored ship and will not come down. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Saltmere, the southern harbour: houses painted yellow, blue and pink, tiled roofs, cypresses, pink blossom, open water. Mild air. No snow, no icicles, no drifting ice, no pine forest, no Beacon and no Drowned Spire.
Revision. Supply the current event_sm_cat.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 188 · The Preacher

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_preacher.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "The Preacher". Paint this moment, as the player reads it (they are "you"): A preacher on a barrel shouts that the Pale Silence is coming south. People are listening. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Saltmere, the southern harbour: houses painted yellow, blue and pink, tiled roofs, cypresses, pink blossom, open water. Mild air. No snow, no icicles, no drifting ice, no pine forest, no Beacon and no Drowned Spire.
Revision. Supply the current event_sm_preacher.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 189 · Quick Fingers

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sm_cutpurse.png · 16:9 · opaque full-bleed PNG, no border

An event in town, called "Quick Fingers". Paint this moment, as the player reads it (they are "you"): In the crowd you feel a hand slide into your coat. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: Saltmere, the southern harbour: houses painted yellow, blue and pink, tiled roofs, cypresses, pink blossom, open water. Mild air. No snow, no icicles, no drifting ice, no pine forest, no Beacon and no Drowned Spire.
Revision. Supply the current event_sm_cutpurse.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_saltmere.png — the place, its light and weather.
```

### 190 · Rovers

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_rovers.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Rovers". Paint this moment, as the player reads it (they are "you"): Three figures with scarves over their faces step out from behind the rocks. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 191 · A Fellow Traveller

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_traveller.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Fellow Traveller". Paint this moment, as the player reads it (they are "you"): An old peddler with a mule asks if he can walk with you for a while. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: a long white road running on into the hills. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_traveller.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 192 · Whiteout

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_storm.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Whiteout". Paint this moment, as the player reads it (they are "you"): The wind rises and the world turns white. You cannot see your own hands. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 193 · A Wayside Shrine

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_shrine.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Wayside Shrine". Paint this moment, as the player reads it (they are "you"): A small shrine to the Hearth stands by the road, its candle long gone out. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: rocks and bare trees beside the road. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_shrine.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings. The candle stays unlit.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 194 · A Cracked Axle

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_axle.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Cracked Axle". Paint this moment, as the player reads it (they are "you"): Halfway up a hill your cart lurches, and something cracks underneath. The crates shift. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: a steep hill road with rocks and pines. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_axle.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 195 · Freezing Rain

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_rain.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "Freezing Rain". Paint this moment, as the player reads it (they are "you"): Rain turns to ice as it falls. It drips through every gap in your load. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: dark pines beside the road, every branch glazed with ice. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_rain.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 196 · A Burnt-out Camp

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_scrap.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Burnt-out Camp". Paint this moment, as the player reads it (they are "you"): The remains of a camp by the road: a cold fire, a torn pack, and a tin box half buried in the ash. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: a hollow beside the road, sheltered by rocks. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_scrap.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 197 · A Broken Wheel

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_cart.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Broken Wheel". Paint this moment, as the player reads it (they are "you"): A merchant's cart lies tilted in the ditch. The merchant is sitting on it, looking at the sky. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

Place: An empty snowy road through the wild: a winding road with a ditch, rocks and pines. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_rd_cart.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 198 · Hungry Wolves

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_rd_wolves.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Hungry Wolves". Paint this moment, as the player reads it (they are "you"): Grey shapes trot along beside the road, keeping pace. Waiting for you to slip. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 199 · Strange Tracks

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_sn_tracks.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Strange Tracks". Paint this moment, as the player reads it (they are "you"): Huge paw prints cross the road, each one as wide as a shield. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_icewood.png — the place, its light and weather.
```

### 200 · Rockfall

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_ps_rockfall.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "Rockfall". Paint this moment, as the player reads it (they are "you"): With a crack like thunder, rocks come tumbling down the slope above you. Show the scene from just behind or beside the hero; the hero's face is not needed. No text or lettering.

If supplied, use these references only for the indicated details. scene_road_pass.png — the place, its light and weather.
```

### 201 · Lights in the Dark

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_lights.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "Lights in the Dark". Paint this moment, as the player reads it (they are "you"): Pale lights drift across the snow towards you. No lanterns. No people holding them. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: An empty snowy road through the wild: a wide dark snowfield at night. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_nt_lights.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings. The lights drift over untouched snow, towards the hero.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 202 · A Figure on the Road

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_hollowed.png · 16:9 · opaque full-bleed PNG, no border

An event on the road, called "A Figure on the Road". Paint this moment, as the player reads it (they are "you"): Someone stands in the middle of the road. Frost covers their clothes. They turn their head towards you very slowly. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

Place: An empty snowy road through the wild: a dark road between snowdrifts, night. No Beacon, no harbour town, no moored ships, no paper lanterns. No houses in sight.
Revision. Supply the current event_nt_hollowed.png and edit it. Keep the figures, their poses and the composition. Change only the surroundings.

If supplied, use these references only for the indicated details. scene_road_pass.png — the snow, the rock and the weather only.
```

### 203 · A Light in a Window

Scène · 16:9 · 1920 × 1080 px aanbevolen

```text
event_nt_inn.png · 16:9 · opaque full-bleed PNG, no border

An event in town or on the road, called "A Light in a Window". Paint this moment, as the player reads it (they are "you"): A farmhouse with one lit window. A woman opens the door before you knock. Show the scene from just behind or beside the hero; the hero's face is not needed. It is night: keep the light low and cold, lamps and moonlight only. No text or lettering.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the place, its light and weather.
```

# Nieuwe beelden na de speelronde van 30 december

Bij het spelen op de telefoon vielen vier plekken op waar een beeld niet klopt of ontbreekt.

## Wat de game nu laat zien

| Plek in de game | Beeld |
| --- | --- |
| Hoofdstuk 1, *The Road South* (je vertrekt naar Greyhold) | `scene_road_pass` (41) tot `scene_road_south` (304) er is. Zet daarna `art` in `data/story/chapter-1/ysmund-after.js`, scène `farewell`, op `scene_road_south` |
| Hoofdstuk 1, de winkel van Corporal Bodil, na Jorik | een tekstvak tot `scene_store_bodil` (305) er is: `scene_quartermaster` toont Jorik zelf |
| Voorwerp *Bottle of Good Wine*, uit de tas van Jorik | een icoon tot `item_good_wine` (306) er is |
| Voorwerp *Ticket to Saltmere*, uit de tas van Jorik | een icoon tot `item_ship_ticket` (307) er is |

## Nieuwe tabelrijen

```text
| 304 | P3 | `scene_road_south.png` | Scène | 16:9 | In de game | 01, 41 |
| 305 | P3 | `scene_store_bodil.png` | Scène | 16:9 | In de game | 18 |
| 306 | P3 | `item_good_wine.png` | Voorwerp | 1:1 | In de game | — |
| 307 | P3 | `item_ship_ticket.png` | Voorwerp | 1:1 | In de game | — |
```

## Nieuwe opdrachten

### 304 · The Road South

Scène · 16:9 · 1600 × 900 px aanbevolen

```text
scene_road_south.png · 16:9 · transparent PNG

The hero sets out from Ysmund at first light, seen from behind on a snowy road that climbs towards the mountains. A pack on the back, a walking staff, breath steaming. Far behind, small and low on the cliff, the Beacon burns steady and gold again. Ahead the road winds up into grey peaks under a pale lavender sky. Leave the traveller's race and face unseen: a hooded cloak covers the head. Hopeful, quiet, a long way to go.

If supplied, use these references only for the indicated details. intro_beacon.png — tower shape on the cliff. scene_road_pass.png — the mountain road ahead.
```

### 305 · Corporal Bodil's store

Scène · 16:9 · 1600 × 900 px aanbevolen

```text
scene_store_bodil.png · 16:9 · transparent PNG

The quartermaster's storeroom of the Ysmund Watch, now tidy: barrels and sacks in neat rows, a scrubbed counter and an open ledger. Behind it sits Corporal Bodil, a broad Northfolk woman in her forties with ink on her fingers, plaited ash-blonde hair and the crest of the Watch (grey tower on red) on her sleeve. She writes with one hand and holds a small key ring in the other. One lantern, warm on her face and the ledger. No readable writing.

If supplied, use these references only for the indicated details. portrait_hedda.png — the Watch uniform and crest.
```

### 306 · Bottle of Good Wine

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_good_wine.png · 1:1 · transparent PNG

A dark green glass bottle of southern red wine with a wax-sealed cork and a faded cloth label without writing, lying slightly tilted. A little frost on the shoulder of the bottle. No text or lettering.

If supplied, use these references only for the indicated details. item_mulled_wine.png — object framing and style.
```

### 307 · Ticket to Saltmere

Voorwerp · 1:1 · 1024 × 1024 px aanbevolen

```text
item_ship_ticket.png · 1:1 · transparent PNG

A folded passage ticket of thick cream paper, tied with a thin red string and stamped with a round blue wax seal showing a striped sail. Abstract marks instead of writing. One corner is a little crumpled. No readable text or lettering.

If supplied, use these references only for the indicated details. item_watch_badge.png — object framing and style.
```

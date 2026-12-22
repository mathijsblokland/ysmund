# Nieuwe beelden voor de recepten

Dit bestand is een **aanvraag**. Het is nog geen onderdeel van de productielijst. De nieuwe recepten maken 5 voorwerpen die nog geen beeld hebben. De Smokebomb heeft er al een (81). De kratten Salted Fish en Furs zijn handelswaar en gebruiken het beeld van die waar.

Een voorwerp met een beeld toont dat in je Pack en op het kaartje. Zonder beeld toont de game een icoon.

## Voor wie dit verwerkt (bijvoorbeeld ChatGPT)

1. Verwerk eerst de aanvragen 94–148. Deze gaat verder bij **149**.
2. Voeg de tabelrijen en de opdrachtblokken toe in `beeldproductie.md`, bij **P4**.
3. Draai `node artwork/sync.mjs` en `node artwork/sync.mjs --check`.
4. Verwijder dit bestand in dezelfde PR.

## Nieuwe tabelrijen

```text
| 149 | P4 | `item_miners_pie.png` | Voorwerp | 1:1 | Te maken | 82 |
| 150 | P4 | `item_frost_salve.png` | Voorwerp | 1:1 | Te maken | 82 |
| 151 | P4 | `item_silver_blade.png` | Voorwerp | 1:1 | Te maken | 82 |
| 152 | P4 | `item_fur_cloak.png` | Voorwerp | 1:1 | Te maken | 82 |
| 153 | P4 | `item_tide_amulet.png` | Voorwerp | 1:1 | Te maken | 82 |
```

## Nieuwe opdrachten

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

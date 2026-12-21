# Nieuwe beelden voor fase B3 · grondstoffen en gemaakte voorwerpen

Dit bestand is een **aanvraag**. Het is nog geen onderdeel van de productielijst. Fase B3 voegt verzamelen, koken en craften toe. Er zijn **9 nieuwe grondstoffen** en **10 nieuwe voorwerpen** die een beeld nodig hebben. Ze worden getoond in vakjes van 44–58 px: in de materialentas, de Pack, het receptenkaartje en de Recipe Book.

Deze grondstoffen hebben al een beeld en worden ook voor B3 gebruikt: zout (86), vorsthoed (87), moeraskruid (88), ijzererts (89), vorstkristal (90) en walvisolie (91). Wijn en specerijen komen uit de B2-aanvraag (112, 113).

## Voor wie dit verwerkt (bijvoorbeeld ChatGPT)

1. Verwerk eerst [nieuwe-beelden-b1.md](nieuwe-beelden-b1.md) (94–107) en [nieuwe-beelden-b2.md](nieuwe-beelden-b2.md) (108–114). Deze aanvraag gaat verder bij **115**. Is dat niet zo, nummer dan door na het hoogste nummer en pas de verwijzingen aan.
2. Voeg de 19 tabelrijen toe aan het **Productieoverzicht** in `beeldproductie.md` en de opdrachtblokken aan het einde van **P4 · Fase B en hoofdstuk 2**.
3. Werk de aantallen bij (kop, **Omvang en formaat**, de rij voor 1:1).
4. Draai `node artwork/sync.mjs` en daarna `node artwork/sync.mjs --check`.
5. Verwijder dit bestand in dezelfde PR.

De game kent de bestandsnamen al: een grondstof heet `mat_<id>`, een voorwerp `item_<id>`. Zodra een beeld met `beelden-naar-pr` gekoppeld is, vervangt het het icoon.

## Stijl

- **Grondstoffen** zijn zoals 86–91: één kleine hoeveelheid, los of in een eenvoudige buidel. Ze zijn kleiner en eenvoudiger dan de handelskratten van B2.
- **Gemaakte voorwerpen** zijn zoals 80–85: één voorwerp, duidelijk silhouet, herkenbaar op 44 px. Maaltijden staan in een eenvoudige houten nap of op een plankje, nooit op een gedekte tafel.
- Er staat geen tekst op labels.

## Nieuwe tabelrijen

```text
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
```

## Nieuwe opdrachten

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

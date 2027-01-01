# Nieuwe beelden voor bewerkte materialen

Craften v3 (`docs/crafting-plan.md`, stap 3) voegt zes materialen toe die je maakt in plaats van vindt. De game toont nu een icoon. Voor **6 materialen** staat hier een opdracht.

## Wat de game nu laat zien

| Plek in de game | Beeld |
| --- | --- |
| Voorraad in de Caravan-tab, Cook & Craft, Recipe Book: Iron bar | een icoon tot `mat_iron_bar` (310) er is |
| Idem: Silver blank | een icoon tot `mat_silver_blank` (311) er is |
| Idem: Cured leather | een icoon tot `mat_cured_leather` (312) er is |
| Idem: Tallow | een icoon tot `mat_tallow` (313) er is |
| Idem: Glass vial | een icoon tot `mat_glass_vial` (314) er is |
| Idem: Rune chalk | een icoon tot `mat_rune_chalk` (315) er is |

Zet daarna `picture: 'mat_…'` bij het materiaal in `data/crafts/materials.js`.

## Nieuwe tabelrijen

```text
| 310 | P3 | `mat_iron_bar.png` | Grondstof | 1:1 | In de game | 115 |
| 311 | P3 | `mat_silver_blank.png` | Grondstof | 1:1 | In de game | 115 |
| 312 | P3 | `mat_cured_leather.png` | Grondstof | 1:1 | In de game | 115 |
| 313 | P3 | `mat_tallow.png` | Grondstof | 1:1 | In de game | 115 |
| 314 | P3 | `mat_glass_vial.png` | Grondstof | 1:1 | In de game | 115 |
| 315 | P3 | `mat_rune_chalk.png` | Grondstof | 1:1 | In de game | 115 |
```

## Nieuwe opdrachten

### 310 · Iron bar

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_iron_bar.png · 1:1 · transparent PNG

Two short bars of hand-forged iron lying crossed, dark grey with hammer marks and a faint blue sheen at the edges. Slightly uneven ends, as if cut hot. No anvil, tools or background.

If supplied, use these references only for the indicated details. mat_cod.png — scale and quiet lighting.
```

### 311 · Silver blank

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_silver_blank.png · 1:1 · transparent PNG

One round, flat disc of bright silver, a little thicker at the rim, with a soft polished face and one small casting mark. Lying at a slight angle so the light catches the edge. No coins, runes or lettering.

If supplied, use these references only for the indicated details. mat_cod.png — scale and quiet lighting.
```

### 312 · Cured leather

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_cured_leather.png · 1:1 · transparent PNG

A folded square of cured brown leather, smooth on top with a rougher edge showing, tied with a thin thong. A few grains of salt still on it. No fur, tools or background.

If supplied, use these references only for the indicated details. mat_hide.png — leather colour. mat_cod.png — scale.
```

### 313 · Tallow

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_tallow.png · 1:1 · transparent PNG

A pale, creamy block of set tallow in a shallow wooden dish, the top surface slightly cracked and dull. Soft warm light. No candle, flame or background.

If supplied, use these references only for the indicated details. mat_cod.png — scale and quiet lighting.
```

### 314 · Glass vial

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_glass_vial.png · 1:1 · transparent PNG

One small empty vial of uneven green glass with a few bubbles in it and a cork stopper, standing upright. Clearly hand-blown, slightly crooked. Keep it opaque enough to read on a dark background. No liquid, label or background.

If supplied, use these references only for the indicated details. class_alchemist.png — glass treatment. mat_cod.png — scale.
```

### 315 · Rune chalk

Grondstof · 1:1 · 1024 × 1024 px aanbevolen

```text
mat_rune_chalk.png · 1:1 · transparent PNG

Two short sticks of white chalk pressed by hand, one with a worn tip, lying next to a small smear of white dust. A faint blue glint in the dust. No runes, writing or background.

If supplied, use these references only for the indicated details. mat_cod.png — scale and quiet lighting.
```

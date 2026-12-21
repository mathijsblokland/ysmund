# Nieuwe beelden voor fase B2 · handelsgoederen

Dit bestand is een **aanvraag**. Het is nog geen onderdeel van de productielijst. Fase B2 heeft de handel toegevoegd, met 11 handelsgoederen. Op de markt staat elk goed in een vierkant van 44 px, net als voorwerpen in de Pack.

Vier goederen hebben al een beeld in de lijst, als grondstof. De game gebruikt die gewoon:

| Goed in de game | Beeld | Nr. |
| --- | --- | ---: |
| Salt | `mat_salt.png` | 86 |
| Iron ore | `mat_iron_ore.png` | 89 |
| Frost crystals | `mat_frost_crystal.png` | 90 |
| Whale oil | `mat_whale_oil.png` | 91 |

Voor de andere **7 goederen** is een nieuw beeld nodig. Ze staan hieronder als **Grondstof**, net als 86–91, met dezelfde maat en hetzelfde soort opdracht.

## Voor wie dit verwerkt (bijvoorbeeld ChatGPT)

1. Verwerk eerst [nieuwe-beelden-b1.md](nieuwe-beelden-b1.md), die nummers 94–107 vastlegt. Deze aanvraag gaat verder bij **108**. Is B1 nog niet verwerkt, nummer dan door na het hoogste nummer in de lijst. Pas dan ook de verwijzing naar 109 bij opdracht 114 aan.
2. Voeg de 7 tabelrijen toe aan het **Productieoverzicht** in `beeldproductie.md` en de 7 opdrachtblokken aan het einde van **P4 · Fase B en hoofdstuk 2**.
3. Werk de aantallen bij: de kop, de tabel **Omvang en formaat** en de rij *Klassen, achtergronden, voorwerpen en grondstoffen* (1:1).
4. Draai `node artwork/sync.mjs` en daarna `node artwork/sync.mjs --check`.
5. Verwijder dit bestand in dezelfde PR.

De game kent de namen al. Zodra een beeld met `beelden-naar-pr` gekoppeld is, vervangt het op de markt het icoon.

## Gezamenlijke stijl

Elk goed is **één handelsvoorraad die je in een kar laadt**: een bundel, vat, kist of rol. Het is geen los voorwerp. Zo zien ze er op de markt uit als handelswaar, en blijven ze anders dan de gewone voorwerpen in de Pack. Houd ze herkenbaar op 44 px: een duidelijk silhouet, met één kleuraccent per goed. Er staat geen tekst op labels of kisten.

## Nieuwe tabelrijen

```text
| 108 | P4 | `mat_salted_fish.png` | Grondstof | 1:1 | Te maken | 86, 91 |
| 109 | P4 | `mat_furs.png` | Grondstof | 1:1 | Te maken | 86 |
| 110 | P4 | `mat_whalebone.png` | Grondstof | 1:1 | Te maken | 89 |
| 111 | P4 | `mat_tools.png` | Grondstof | 1:1 | Te maken | 89 |
| 112 | P4 | `mat_wine.png` | Grondstof | 1:1 | Te maken | 91 |
| 113 | P4 | `mat_spices.png` | Grondstof | 1:1 | Te maken | 86 |
| 114 | P4 | `mat_cloth.png` | Grondstof | 1:1 | Te maken | 86, 109 |
```

## Nieuwe opdrachten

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

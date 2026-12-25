# Nieuwe beelden voor de getekende kaart

De kaart van de Rimewild is nu geen los schilderij meer. De game tekent zee, kust, land, bossen, bergen en mist zelf (`js/mapart.js` met `data/mapterrain.js`), zodat de kaart bij elke zoom scherp blijft. Wat de code niet kan tekenen, zijn de plaatsen zelf. Daarom krijgt elke plaats een **klein rond plaatje** dat boven de stip verschijnt zodra je inzoomt tot het niveau *Roads*. Hiervoor zijn **5 nieuwe beelden** nodig.

Tot een plaatje er is, toont de game de naam van de plaats in het rondje.

## Wat de game nu laat zien

| Plek in de game | Beeld |
| --- | --- |
| Kaart, ingezoomd: Ysmund | `place_ysmund` (204, nieuw) |
| Kaart, ingezoomd: Hvitmark Camp | `place_camp` (205, nieuw) |
| Kaart, ingezoomd: Greyhold | `place_greyhold` (206, nieuw) |
| Kaart, ingezoomd: Saltmere | `place_saltmere` (207, nieuw) |
| Kaart, ingezoomd: de Drowned Spire | `place_ruin` (208, nieuw) |
| De kaart zelf | wordt getekend door de code; `map_rimewild` (75) staat op *Vervallen* |

## Waar je op let

- Het plaatje staat in een **rondje van 64 px** met een gouden rand. Alleen het midden is te zien. Houd het herkenbare deel binnen de middelste cirkel, ongeveer 70% van de breedte.
- Kijk een beetje van bovenaf, zoals een vogel die over de plaats vliegt. Zo past het bij een kaart.
- Elke plaats heeft één duidelijk kenmerk dat je op 64 px nog ziet: de toren van het baken, de tenten van walvisbot, de smeedvuren tegen de berg, de gestreepte zeilen, de half verzonken toren in zee.
- Laat de rand overlopen in transparantie. De game snijdt het rondje zelf uit.

## Nieuwe tabelrijen

```text
| 204 | P4 | `place_ysmund.png` | Kaartplaatje | 1:1 | In de game | 01, 02 |
| 205 | P4 | `place_camp.png` | Kaartplaatje | 1:1 | In de game | 38 |
| 206 | P4 | `place_greyhold.png` | Kaartplaatje | 1:1 | In de game | 61 |
| 207 | P4 | `place_saltmere.png` | Kaartplaatje | 1:1 | In de game | 63 |
| 208 | P4 | `place_ruin.png` | Kaartplaatje | 1:1 | In de game | 65 |
```

## Nieuwe opdrachten

### 204 · Ysmund op de kaart

Kaartplaatje · 1:1 · 768 × 768 px aanbevolen

```text
place_ysmund.png · 1:1 · transparent PNG

A tiny bird's-eye vignette of Ysmund for a map pin, seen from high above and slightly to the south. Crooked timber houses with steep snowy roofs huddle around a small frozen harbour with two fishing boats. On the sea cliff above the town stands the tall black Beacon, its iron fire bowl burning gold: the warmest spot in the picture. Keep the Beacon and the harbour together inside the central circle so both still read at 64 px. Grey sea with a few ice floes at one edge. Let every edge dissolve into a soft wash that fades into alpha, roughly round. No text, frame or pin.

If supplied, use these references only for the indicated details. intro_beacon.png — the Beacon tower and fire bowl. scene_arrival.png — harbour and roofs.
```

### 205 · Hvitmark Camp op de kaart

Kaartplaatje · 1:1 · 768 × 768 px aanbevolen

```text
place_camp.png · 1:1 · transparent PNG

A tiny bird's-eye vignette of Hvitmark Camp for a map pin, seen from high above. A ring of hide tents over curved whalebone ribs stands on a white snow plain, around one small campfire that gives the only warm light. Faint trails lead away through the snow. A thin veil of green northern light at the top edge. Keep the ring of tents and the fire inside the central circle so they read at 64 px. Let every edge dissolve into snow-white and blue washes that fade into alpha, roughly round. No figures larger than a few brush marks. No text, frame or pin.

If supplied, use these references only for the indicated details. scene_hvitmark.png — tent shapes and colours.
```

### 206 · Greyhold op de kaart

Kaartplaatje · 1:1 · 768 × 768 px aanbevolen

```text
place_greyhold.png · 1:1 · transparent PNG

A tiny bird's-eye vignette of Greyhold for a map pin, seen from high above. Grey stone houses climb a steep mountain flank in tight terraces, with the dark mouth of a mine at the top. Two or three forge fires glow orange between the roofs: the warm focal point. Snow on the slopes, smoke drifting sideways. Keep the terraces, mine mouth and forge glow inside the central circle so they read at 64 px. Let every edge dissolve into grey and slate washes that fade into alpha, roughly round. No text, frame or pin.

If supplied, use these references only for the indicated details. scene_greyhold.png — houses, stone colour and forge light.
```

### 207 · Saltmere op de kaart

Kaartplaatje · 1:1 · 768 × 768 px aanbevolen

```text
place_saltmere.png · 1:1 · transparent PNG

A tiny bird's-eye vignette of Saltmere for a map pin, seen from high above. Colourful merchant houses line a sheltered bay, three ships with striped sails lie at the quay, and a pale stone abbey stands on a rise behind the town. The south is warmer: little snow, ochre and rose roofs, calm blue-green water. Keep the bay, the striped sails and the abbey inside the central circle so they read at 64 px. Let every edge dissolve into warm washes that fade into alpha, roughly round. No text, frame or pin.

If supplied, use these references only for the indicated details. scene_saltmere.png — house colours and striped sails.
```

### 208 · De Drowned Spire op de kaart

Kaartplaatje · 1:1 · 768 × 768 px aanbevolen

```text
place_ruin.png · 1:1 · transparent PNG

A tiny bird's-eye vignette of the Drowned Spire for a map pin, seen from high above. A half-sunken, leaning stone tower stands on a black sea stack in grey water, with a thin line of slippery stepping stones running towards it at low tide. On top sits a cold stone fire bowl, unlit. White surf rings the rock. This is not the Beacon of Ysmund: no iron bowl, no fire. Keep the tower, the rock and the stepping stones inside the central circle so they read at 64 px. Let every edge dissolve into grey-blue washes that fade into alpha, roughly round. No text, frame or pin.

If supplied, use these references only for the indicated details. scene_drowned_spire.png — tower shape and rock.
```

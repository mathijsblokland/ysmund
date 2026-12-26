# Nieuwe beelden voor de getekende kaart

De kaart van de Rimewild is nu geen los schilderij meer. De game tekent zee, kust, land, bossen, bergen en mist zelf (`js/mapart.js` met `data/mapterrain.js`), zodat de kaart bij elke zoom scherp blijft. Wat de code niet kan tekenen, zijn de plaatsen zelf. Daarom krijgt elke plaats een **klein rond plaatje** dat boven de stip verschijnt zodra je inzoomt tot het niveau *Roads*, en groter wordt op *Detail*. Hiervoor zijn **5 nieuwe beelden** nodig.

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

**Deze vijf beelden worden opnieuw gemaakt.** De eerste versies hadden een geschilderde, gescheurde rand. In het rondje op de kaart zag je daardoor een rafelrand in plaats van een gevulde cirkel. Tot de nieuwe er zijn, gebruikt de game een uitsnede van de oude, zonder die rand.

- Het beeld **vult het hele vierkant**, tot in de hoeken. Geen getekende cirkel, rand of rafel, en geen transparantie. De game snijdt de cirkel uit en tekent de dikke gouden rand zelf.
- De game toont het rondje op **84 px** (niveau *Roads*) en **132 px** (niveau *Detail*). Houd het herkenbare deel binnen de middelste cirkel, 75% van de breedte. De hoeken vallen weg.
- Kijk een beetje van bovenaf, zoals een vogel die over de plaats vliegt. Zo past het bij een kaart.
- Elke plaats heeft één groot, duidelijk kenmerk dat je klein nog ziet: de toren van het baken, de tenten van walvisbot, de smeedvuren tegen de berg, de gestreepte zeilen, de half verzonken toren in zee.

## Nieuwe tabelrijen

```text
| 204 | P4 | `place_ysmund.png` | Kaartplaatje | 1:1 | Te herzien | 01, 02 |
| 205 | P4 | `place_camp.png` | Kaartplaatje | 1:1 | Te herzien | 38 |
| 206 | P4 | `place_greyhold.png` | Kaartplaatje | 1:1 | Te herzien | 61 |
| 207 | P4 | `place_saltmere.png` | Kaartplaatje | 1:1 | Te herzien | 63 |
| 208 | P4 | `place_ruin.png` | Kaartplaatje | 1:1 | Te herzien | 65 |
```

## Nieuwe opdrachten

### 204 · Ysmund op de kaart

Kaartplaatje · 1:1 · 1024 × 1024 px aanbevolen

```text
place_ysmund.png · 1:1 · opaque full-bleed PNG, no border

A bird's-eye view of Ysmund for the map, seen from high above and slightly to the south. Crooked timber houses with steep snowy roofs huddle around a small frozen harbour with two fishing boats. On the sea cliff above the town stands the tall black Beacon, its iron fire bowl burning gold: the warmest spot in the picture. Keep the Beacon and the harbour together inside the central circle (75% of the width) so both still read at 84 px. Grey sea with a few ice floes at one edge. The snowy cliffs and the cold sea run on past every edge and into all four corners. No text, circle, rim, frame or pin.

If supplied, use these references only for the indicated details. intro_beacon.png — the Beacon tower and fire bowl. scene_arrival.png — harbour and roofs.
```

### 205 · Hvitmark Camp op de kaart

Kaartplaatje · 1:1 · 1024 × 1024 px aanbevolen

```text
place_camp.png · 1:1 · opaque full-bleed PNG, no border

A bird's-eye view of Hvitmark Camp for the map, seen from high above. A ring of hide tents over curved whalebone ribs stands on a white snow plain, around one small campfire that gives the only warm light. Faint trails lead away through the snow. A thin veil of green northern light at the top edge. Keep the ring of tents and the fire inside the central circle (75% of the width) so they read at 84 px. The snow plain with its drifts and trails runs on past every edge and into all four corners. No figures larger than a few brush marks. No text, circle, rim, frame or pin.

If supplied, use these references only for the indicated details. scene_hvitmark.png — tent shapes and colours.
```

### 206 · Greyhold op de kaart

Kaartplaatje · 1:1 · 1024 × 1024 px aanbevolen

```text
place_greyhold.png · 1:1 · opaque full-bleed PNG, no border

A bird's-eye view of Greyhold for the map, seen from high above. Grey stone houses climb a steep mountain flank in tight terraces, with the dark mouth of a mine at the top. Two or three forge fires glow orange between the roofs: the warm focal point. Snow on the slopes, smoke drifting sideways. Keep the terraces, mine mouth and forge glow inside the central circle (75% of the width) so they read at 84 px. The mountain flank, pines and snow run on past every edge and into all four corners. No text, circle, rim, frame or pin.

If supplied, use these references only for the indicated details. scene_greyhold.png — houses, stone colour and forge light.
```

### 207 · Saltmere op de kaart

Kaartplaatje · 1:1 · 1024 × 1024 px aanbevolen

```text
place_saltmere.png · 1:1 · opaque full-bleed PNG, no border

A bird's-eye view of Saltmere for the map, seen from high above. Colourful merchant houses line a sheltered bay, three ships with striped sails lie at the quay, and a pale stone abbey stands on a rise behind the town. The south is warmer: little snow, ochre and rose roofs, calm blue-green water. Keep the bay, the striped sails and the abbey inside the central circle (75% of the width) so they read at 84 px. Hills, roofs and water run on past every edge and into all four corners. No text, circle, rim, frame or pin.

If supplied, use these references only for the indicated details. scene_saltmere.png — house colours and striped sails.
```

### 208 · De Drowned Spire op de kaart

Kaartplaatje · 1:1 · 1024 × 1024 px aanbevolen

```text
place_ruin.png · 1:1 · opaque full-bleed PNG, no border

A bird's-eye view of the Drowned Spire for the map, seen from high above. A half-sunken, leaning stone tower stands on a black sea stack in grey water, with a thin line of slippery stepping stones running towards it at low tide. On top sits a cold stone fire bowl, unlit. White surf rings the rock. This is not the Beacon of Ysmund: no iron bowl, no fire. Keep the tower, the rock and the stepping stones inside the central circle (75% of the width) so they read at 84 px. The grey sea with its foam and swell runs on past every edge and into all four corners. No text, circle, rim, frame or pin.

If supplied, use these references only for the indicated details. scene_drowned_spire.png — tower shape and rock.
```

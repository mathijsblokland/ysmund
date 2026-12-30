# Nieuw beeld voor de black-out na de drinkwedstrijd

Wie na de derde drinkwedstrijd niet meer kan opstaan, valt om. Het scherm wordt zwart en je kunt alleen nog op *Wake up* tikken. Hier komt één beeld dat de hele pagina vult, staand, net als het titelscherm.

| Waar | Beeld |
| --- | --- |
| Ysmund, de Frozen Kettle: je valt om na de derde drinkwedstrijd | `scene_blackout` (308) |

Tot het beeld er is, blijft het scherm zwart. Zodra `scene_blackout` in `data/images.js` staat, toont de game het vanzelf. De knop *Wake up* staat onderaan, op een donker verloop.

## Nieuwe tabelrijen

```text
| 308 | P3 | `scene_blackout.png` | Scène | 9:16 | In de game | 10, 257 |
```

## Nieuwe opdrachten

### 308 · Blacked out

Scène · 9:16 · 1080 × 1920 px aanbevolen

```text
scene_blackout.png · 9:16 · opaque full-bleed PNG, no border

One full-bleed vertical scene that fills the whole canvas, edge to edge and corner to corner. It covers a whole phone screen. Paint no border, vignette frame, torn or feathered edge or empty paper. This overrides every other rule about contours, margins and transparency.

You lie flat on your back on the floor of the Frozen Kettle after far too much cloudberry ale, and this is what you see: straight up, through your own half-closed eyes. Dark rafters lean in and turn slowly around the centre. Two hanging oil lamps have become four, each with a wide, soft, amber halo. At the edges of the upper half, three regulars bend over you, seen from below and out of focus: a bearded fisherman, a Rimeborn hunter and Greta with a cloth over her shoulder, more amused than worried. In the middle of the picture an empty wooden mug lies on the edge of the table above you, one last drop about to fall. Wet-in-wet washes, doubled outlines and drifting colour make the room swim. Warm and funny, not frightening.

Composition for a phone: keep the faces, the lamps and the mug between 12% and 65% of the height and inside the middle 80% of the width. The top 12% is dark timber only, behind the clock of the phone. The lowest third sinks into near-black brown shadow without detail: the game puts a button there. Do not show the hero: no hands, feet or clothes. No readable writing, lettering or interface.

If supplied, use these references only for the indicated details. scene_frozen_kettle.png — the room, the rafters and Greta. scene_drinking_contest.png — the mugs, the guests and the lamplight.
```

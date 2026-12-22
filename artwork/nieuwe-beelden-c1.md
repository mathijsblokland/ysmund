# Nieuwe beelden voor fase C1 · karavaan en crew

Dit bestand is een **aanvraag**. Het is nog geen onderdeel van de productielijst. Fase C1 voegt karren met crewplekken toe, en crew. De karren en de bekende personages staan al in de lijst:

| In de game | Beeld | Nr. |
| --- | --- | ---: |
| Handcart | `cart_handcart.png` | 66 |
| Mule Cart | `cart_mule.png` | 67 |
| Covered Wagon | `cart_covered.png` | 68 |
| Rurik (Guard) | `portrait_rurik.png` | 21 |
| Lies (Trader) | `portrait_lies.png` | 25 |

De kar staat bovenaan de tab **Hero → Caravan**, 170 px hoog, en wordt bijgesneden (4:3 past goed). Een crewlid krijgt een rond portret van 48 px. Zonder beeld toont de game de eerste letter van de naam.

Er is **1 nieuw beeld** nodig: Aslak, de Rimeborn-verkenner die je bij Hvitmark kunt meenemen. Hij legt je ook koken en verzamelen uit (de quest *Living off the Land*). Huurlingen uit herbergen hebben voorlopig geen eigen portret.

## Voor wie dit verwerkt (bijvoorbeeld ChatGPT)

1. Verwerk eerst de aanvragen van B1, B2 en B3 (94–133). Deze gaat verder bij **134**.
2. Voeg de tabelrij en het opdrachtblok toe in `beeldproductie.md`, bij **P4**.
3. Draai `node artwork/sync.mjs` en `node artwork/sync.mjs --check`.
4. Verwijder dit bestand in dezelfde PR.

## Nieuwe tabelrij

```text
| 134 | P4 | `portrait_aslak.png` | Portret | 3:4 | Te maken | 14, 21 |
```

## Nieuwe opdracht

### 134 · Aslak

Portret · 3:4 · 1200 × 1600 px aanbevolen

```text
portrait_aslak.png · 3:4 · transparent PNG

Aslak is a young Rimeborn scout, lean and quick, with frost-pale skin, long white hair tied back with a leather cord and the pointed ears of his people. Frame him from the chest up in three-quarter view. He wears a hooded white fur cloak thrown back over one shoulder and carries a coil of rope across his chest. His eyes are restless, looking past the viewer towards the horizon, as if searching for something. A thin scar runs through one eyebrow. Keep the expression hopeful rather than grim. No weapon raised.

If supplied, use these references only for the indicated details. race_rimeborn.png — Rimeborn features, skin and ears. portrait_rurik.png — portrait framing and painting treatment.
```

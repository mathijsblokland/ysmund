# UI colours

Every skill has one colour. The same colour is used everywhere that skill appears, so you can see at a glance which skill a choice tests:

- the shield with the choice number,
- the skill name above the choice,
- the test chip ("Test · Persuasion 2 vs 3"),
- the shield on the test screen,
- the ability circle on the Hero screen.

The colours live in `SKILL_STYLE` in `js/engine.js`. Change them there; nothing else needs to change.

| Skill | Colour | Shield and chip | Label text (on parchment) |
|---|---|---|---|
| Arms | teal | `#3F7778` | `#2E6566` |
| Arcana | blue | `#335C8C` | `#244A75` |
| Stealth | amber | `#B8752A` | `#8A5A1A` |
| Deceit | brick red | `#A8432F` | `#8E3524` |
| Persuasion | purple | `#6E5C9E` | `#5A4A8A` |
| Intimidation | wine | `#7A2E4A` | `#651F3A` |
| Lore | slate | `#5B6E7C` | `#3E4E5A` |
| Survival | moss green | `#5A6B2E` | `#4A5A24` |
| Craft | bronze | `#7A5A2A` | `#6A4A1A` |

## Choices without a skill

| Kind of choice | Look |
|---|---|
| No test | ink shield `#2B2118` with the number |
| Starts a fight | dark maroon shield `#5E1F1A`, label "Fight" |
| Way back (Leave, Back, Return, or to the town hub) | round ink badge with a gold "go back" arrow, no number |
| Locked | grey lock, dashed border, grey chip "Needs …" |

## Other chips

| Chip | Background | Text |
|---|---|---|
| Costs time (days or nights) | light gold `rgba(224,160,64,0.25)` | `#5A3A10` |
| Something bad (fight, damage, lost) | light red `rgba(176,74,52,0.12)` | `#8E3524` |
| Something good (gained, new clue) | light teal `rgba(94,154,155,0.18)` | `#2E6566` |
| Locked | `#6B6257` | white |

## Factions and folk

| | Colour |
|---|---|
| Class branches in the skill tree | gold `#E0A040` |
| Folk (racial) branch | sea green `#5E9A9B` |
| Origin skill | lavender `#8C7BB8` |
| City event frame | harbour blue `#2E4A66` |
| Road event frame | moss `#5A6B2E` |

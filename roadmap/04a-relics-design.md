# 04a · Relics: third slot design (REL-01 groundwork)

**Historical design notes.** See the [implementation record](04-relics.md#development-update--2027-01-01) and [2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) for the current build.

[Roadmap](README.md) · [Relics](04-relics.md) · **Design notes · no game behavior changed**

Definitions are in `source/trinkets.js` (not in the build) and checked by `node tests/trinkets.js`. REL-01 to REL-06 stay open.

## How relics work today

- An item is a dungeon id (0-19) plus a slot (0 ring, 1 headgear). There is no separate item id. Names come from the 20-row `catalog` in `base.html` (~8308).
- Save shape: `p.relics = {items:{[dungeonId]:{stock:[4], rank:[ring, helm], radiant}}, worn:[ringId|-1, helmId|-1], latest}`.
- Stats flow through `relicStats()` into `stats()`. No relic has an effect, a trigger or a cooldown today.
- Duplicates are converted on pickup: a second ring gives one rare material, a second headgear is lost, a second radiant gives two core materials.
- About 19 places assume exactly two slots (listed in the appendix below).

## Decision: keep the legacy shape, add a parallel one

Item ids are dungeon indices, so new items cannot reuse them without colliding. The third slot therefore lives beside the old data:

```
p.relics.trinkets  = { "<stable id>": { rank: 1..3 } }   // owned items
p.relics.slot3     = "<stable id>" | null                // the one worn item
p.relics.cooldowns = { "<stable id>": <absolute ms> }    // survives swaps and reloads
```

- `worn:[ring, helm]` and `rank:[x, y]` are untouched, so the 40 legacy items read exactly as before.
- Cooldowns are absolute timestamps keyed by item, not by the equipped flag, so unequip and re-equip cannot refresh them.
- `trinkets.migrate()` fills the three fields once and is idempotent.
- Unknown roll keys in saved drop packs are silently ignored by `takeRelics`. New pack keys need the same tolerance if a save is opened by an older build.

## The twelve items

| Type | Item | Source | Effect by rank 1/2/3 | Cooldown |
|---|---|---|---|---|
| Amulet | Sluice Locket | Hydra scale | Water damage taken ×0.78 / 0.74 / 0.70 | none |
| Amulet | Coal Heart | Kiln fang | Fire ×0.78 / 0.74 / 0.70 | none |
| Amulet | Tempest Eye | Drake scale | Storm ×0.78 / 0.74 / 0.70 | none |
| Amulet | Moon Pendant | Moon petal | Light ×0.78 / 0.74 / 0.70 | none |
| Charm | Thorn Knot | Heartwood | Root and snare shortened 30 / 45 / 60% (cap 75%) | none |
| Charm | Clockwork Spring | Brass heart | Perfect evade takes 0.8 / 1.2 / 1.6 s off dodge recharge (never below 1.5 s) | 6 s |
| Charm | Lantern Knot | Soul ember | Light pulse on interrupt, 40 / 60 / 80% of power | 8 s |
| Charm | Corsair Knot | Blackwake seal | Miss recovery 15 / 22 / 30% shorter (cap 50%) | none |
| Insignia | Brakka's Crest | War tusk | After a full combination, next skill cooldown 10 / 15 / 20% shorter | 6 s |
| Insignia | Prism Seal | Royal jelly | First hit after changing damage type +10 / 15 / 20% | 4 s |
| Insignia | Jarl's Mark | Jarl's ice | Knockback cut 40 / 60 / 80% while guarding (cap 90%) | none |
| Insignia | Dusk Seal | Night sapphire | After an interrupt, damage taken −10 / 15 / 20% for 1 / 1.5 / 2 s | 10 s |

**Crafted wards:** seven plain Wards, one per element, cost nothing rare and resist ×0.80 at every rank, so nobody depends on a drop. The four rare amulets beat them at every rank. A worn amulet or ward sets the hero's Ward, replacing today's free Ward selector once this ships. The weakness counter still shows beside the resistance.

Source materials come from [03](03-enemies.md) and the boss drops. They are **not yet verified** against existing drop tables, and recipe costs wait for the economy file ([07](07-economy.md)).

## Checks already enforced by the test

- 12 items, 4 per type, unique ids. Each rank improves after rounding to the whole percent shown.
- No effect exceeds its cap. Protective effects stay under 20% uptime, and every timed effect has a cooldown, so none can give permanent invulnerability.
- Rare amulets are stronger than crafted wards. All seven elements have a crafted ward.
- Migration leaves legacy fields alone.

## Needs a hook that does not exist yet

- **Perfect evade:** the game only knows that a hit returned 0. A new signal at the dodge wrapper (`hurtAmount`, `base.html` ~10944) is needed.
- **Interrupt, combination and damage-type switch:** need events from `castAbility`, `combatHits` and `impact`.
- **Rooting and snares on the hero:** no foe applies them today. Thorn Knot is inert until enemies from [03](03-enemies.md) do.

## Appendix: two-slot assumptions to change in the build step

`worn:[-1,-1]` defaults (`base.html` 8334, `gear.js` 124); `rank:[0,0]` (8386); `names`/`bonus` arrays (8330); `takeRelics` ring/helm mapping (8391); `lootPanel` labels (8467); `recipes` `[0,1].map` and `slot+2` material index (8500); `relicPlan` `.slice(0,2)` (8519); `equipment` `for slot of [0,1]` (8544); `workshop` footer (8529); `patches.py` lines 56, 60, 62 (`slot&&` radiant and icon cache key `id*8+slot*4`); `gear.js:69` ring/helm choice; `drops.js:105-107` and 122; `after.js:130-133`; tests `hero.py` and `after_nightspire.py` fixtures. Leave `p.gear` and `p.bag.owned` alone: they are weapon and vest slots.

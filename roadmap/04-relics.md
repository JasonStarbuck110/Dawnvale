# 04 · Relic types, crafting and collections

[Roadmap](README.md) · P1 · Depends on EL-01 and the reward audit in XP-02

Today each dungeon supplies materials, a ring and headgear. [Gear art](../source/gear.js), [drop resolution](../source/drops.js), [inventory and rewards](../source/base.html) and [the build patches](../source/patches.py) share assumptions about the two worn slots. Preserve all forty existing items, upgrades and radiant headgear.

## Proposed expansion

Keep ring and headgear. Offer **one additional slot** shared by three new relic types. This makes an offensive, defensive or utility choice meaningful without adding three layers of passive stats. Proposed first collection is 12 items.

| Type | First examples and their source | Intended tradeoff |
|---|---|---|
| Amulet | Sluice Locket from Hydra scale, Coal Heart from Kiln fang, Tempest Eye from Drake scale, Moon Pendant from Moon petal | Water, Fire, Storm or Light ward respectively. Show the counter weakness alongside the resistance. |
| Charm | Thorn Knot from Heartwood, Clockwork Spring from Brass heart, Lantern Knot from Soul ember, Corsair Knot from Blackwake seal | Brief root reduction, dodge recovery on a perfect evade, a short light pulse on interrupt, or a shorter recovery after a miss. One trigger per cooldown. |
| Insignia | Brakka’s Crest from War tusk, Prism Seal from Royal jelly, Jarl’s Mark from Jarl’s ice, Dusk Seal from Night sapphire | Reward a completed combination, switching damage types, bracing against knockback, or interrupting a caster. No permanent damage multiplier. |

Ordinary crafted wards must cover all seven elements even if a player never receives a rare relic.

- [x] **REL-01** Define stable item and effect IDs, source, type, rank, recipe, cooldown and equip restrictions. Specify the empty slot default. Keep existing numeric worn slots and old drop indices readable. Separate portable effects from item art.
- [x] **REL-02** Design the twelve recipes using existing dungeon cores and the seven new materials in [03](03-enemies.md). Set rank costs against the acquisition budget in [07](07-economy.md). Give early players a guaranteed first recipe and every rare item a fallback path.
- [ ] **REL-03** Implement each family in a separate batch with a comparison screen. Display current and next rank, tradeoffs, source, cooldown and an unequip action. Count only equipped effects. Swapping cannot refresh cooldowns, heal for free or repeatedly trigger an effect.
- [ ] **REL-04** Make every rank improve its stated effect after rounding. Check the Whisker Ring remains +1, +2, +3. Verify caps for dodge and healing so effects cannot sustain permanent invulnerability.
- [ ] **REL-05** Draw distinct pixel icons, ground pickups and silhouettes that agree across loot tables, inventory, recipes and vendor previews. Show multi-item bundles legibly. Never sell quest items or consume the Iron Hook as a crafting material.
- [ ] **REL-06** Specify conversion for duplicates at each rank. Inspect ground previews, auto-pickup, exit storage, rescue, save inside a dungeon, old saves with both slots filled, new heroes and both save slots. Compare all 40 original relics before and after migration.

**Exit evidence** — acquisition and upgrade ledger for 12 additions and 40 legacy items, before/after save fixtures and an example of each new effect working on all three classes.

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

All 12 trinkets have stable IDs, three ranks, one shared slot, direct drops and core recipes. The Sluice Locket can be made after one sewer victory. Seven single-rank optional wards use field materials. Verify the full on-route acquisition budget and all rank comparisons on player saves.

## Combat and economy · 2027-01-02

[59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md)

- [x] **REL-03a** Show rank comparisons, passive timing, matching core sources, owned quantities, cooldowns and amulet weaknesses. Verify the Dusk Seal cooldown survives a swap and save.
- [x] **REL-04a** Verify 120 ordinary rank values across all 40 pieces plus all 20 radiant upgrades. The Whisker Ring gives 1, 2 and 3 power.
- [x] **REL-05a** Draw 19 distinct third-slot icons. Check the actual gem color for every crafted ward and preview the correct core on repeat trinket drops.
- [x] **REL-06a** Verify ring, helm and radiant duplicate conversions across 20 sites and all 12 repeat trinket pickups.

Broader save migration, rescue cases, healing limits and full pickup readability remain open.

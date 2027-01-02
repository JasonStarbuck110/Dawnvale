# 07a · Economy ledger (ECO-01, ECO-03 groundwork)

[Roadmap](README.md) · [Economy](07-economy.md) · **Ledger · no game behavior changed**

The 2 January browser checks confirmed seven shops and 28 road traders. Dungeon income estimates still need fresh-save timing.

## Dungeon loot (same shape in all 20)

| Source | Gold | Material | Gear | Potion |
|---|---|---|---|---|
| Grunt A / B | 32% × 1 | everyday 1 or 2, always | none | 1% |
| Sigil keeper | 1+⌊L/15⌋ | rare, always | Ring 35% | none |
| Boss | 4+⌊L/8⌋ | core, always | Headgear 100% first win, Radiant 15% | none |
| Chest | 3+⌊L/15⌋ | both everyday always, rare 35% | Ring 8% | 35% if L<10, else 10% |

Boss salvage adds iron, moonstone and dawn crystal by level. First clear pays 16 gold and 2 potions under level 25, then 8 and 1, then 8 and 0 from level 45. Estimated repeat gold per clear runs from about 17 (early) to about 90 (Demon Castle).

**Recipes** · Ring ranks cost 2, 2 and 3 rare parts. Headgear comes from bosses or the hidden merchant. Upgrades cost 2 and 3 cores. Awakening ordinary rank 3 headgear costs 4 more. Two of each everyday part refine to one rare part, at most four times per dungeon.

**Duplicates** · Rings return one rare part. Headgear and third-slot drops each return one core. A second radiant upgrade returns two additional cores.

## Shops

Potion 8 gold (three for 22), cap 24. Meals 3 to 8 gold, shared cooldown, limit 5. Silver gear 90 / 85 gold at level 5. Moonstone, crystal, rare and core are never sold. Stock is infinite and prices fixed. Only materials can be sold (1 to 5 gold). Seven town shops (Nightspire has none) and ten road stall templates.

## Flags

**Update · 2027-01-01** · Development commit c7e7e42 caps refining at four rare materials per dungeon. The top ring rank requires drops. The merged build passed `tests/ring-refine.py`. The original cost analysis follows.

1. **Refining capped.** Rank 3 through regular crafting requires rare drops. The hidden merchant can sell rank 3 for four rare parts plus gold. Measure how often this creates a shortcut.
2. **Duplicate headgear pays one core.** The normal guaranteed core also drops.
3. **Spare cores** fund radiant upgrades and third-slot items, or exchange three for one Moonstone.
4. **Everyday materials** remain uncapped. Refining is limited to four uses per dungeon.
5. **Tier 2 and higher equipment** must be earned or crafted. Count boss salvage and Moonstone exchanges in campaign measurements.
6. **Loot panel** now lists boss salvage and first-clear extras. See development commit f32fc2c.
7. **No sell/rebuy loop** and no circular recipe found.
8. **Gear cannot be sold**, and early gold sources (quests, errands, ruins) are small next to materials.

## Effect on the relic plan

The twelve third-slot items use boss cores and field materials. The first Sluice Locket needs only a Hydra scale.

## Combat and economy · 2027-01-02

[59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md)

See the linked tables for regional prices, exact crafting costs and drop distributions. The hidden merchant offers dungeon relics separately from the 350 ordinary shelf items.

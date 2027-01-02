# 07a · Economy ledger (ECO-01, ECO-03 groundwork)

[Roadmap](README.md) · [Economy](07-economy.md) · **Ledger · no game behavior changed**

Facts read from the code. Income figures for dungeons are estimates. ECO-01 to ECO-08 stay open. Roadmap says 28 road traders; the source builds traders per road at runtime, so that count is **not confirmed**.

## Dungeon loot (same shape in all 20)

| Source | Gold | Material | Gear | Potion |
|---|---|---|---|---|
| Grunt A / B | 32% × 1 | everyday 1 or 2, always | none | 1% |
| Sigil keeper | 1+⌊L/15⌋ | rare, always | Ring 35% | none |
| Boss | 4+⌊L/8⌋ | core, always | Headgear 100% first win, Radiant 15% | none |
| Chest | 3+⌊L/15⌋ | both everyday always, rare 35% | Ring 8% | 35% if L<10, else 10% |

Boss salvage adds iron, moonstone and dawn crystal by level. First clear pays 16 gold and 2 potions under level 25, then 8 and 1, then 8 and 0 from level 45. Estimated repeat gold per clear runs from about 17 (early) to about 90 (Demon Castle).

**Recipes:** ring ranks cost 2, 2, 3 rare (7 total). Headgear ranks 2 and 3 cost 2 and 3 core (5 total), and the first headgear must drop from the boss. Refining gives 1 rare from 2+2 everyday. Core cannot be refined.

**Duplicates:** ring → 1 rare; boss headgear → nothing; radiant → 2 core.

## Shops

Potion 8 gold (three for 22), cap 24. Meals 3 to 8 gold, shared cooldown, limit 5. Silver gear 90 / 85 gold at level 5. Moonstone, crystal, rare and core are never sold. Stock is infinite and prices fixed. Only materials can be sold (1 to 5 gold). Seven town shops (Nightspire has none) and ten road stall templates.

## Flags

1. **A purchasable endgame ring tier. Fixed 2027-01-01:** refining now stops after four rare per dungeon (ranks 1 and 2), so rank 3 needs rare drops (`tests/ring-refine.py`). Original finding: Rare materials refine from everyday ones, and both halves of the everyday pair are sold for twelve dungeons after one entry. A rank-3 ring costs about 224 gold, whatever the dungeon level (for example the level 49 Corsair Ring). Eight dungeons are not fully buyable because the second half is not sold.
2. **Boss headgear duplicates are wasted** (100% roll, no refund).
3. **Core is nearly a dead end. Eased 2027-01-01:** three cores now exchange for one Moonstone in the relic workshop (`tests/ring-refine.py`). Original finding: Only 5 are needed per dungeon, the rest sell for 5 and cannot be refined or bought.
4. **Everyday materials are uncapped.** Grunts drop them every kill, so refining can be farmed without limit.
5. **Tiers 3 to 12 of weapons and vests are not for sale.** Moonstone and crystal come only from wild foes, chests, wards and roaming bosses. Tier 12 needs 4 crystal with an 8% wild drop as the main source.
6. **Fixed 2027-01-01:** boss salvage now lists counts and first-win extras, and material sources show wild drop chances. Original finding: loot panel text and the inventory's "where to find materials" do not match the actual drop rules exactly.
7. **No sell/rebuy loop** and no circular recipe found.
8. **Gear cannot be sold**, and early gold sources (quests, errands, ruins) are small next to materials.

## Effect on the relic plan

The twelve new relics need recipe costs set against this ledger. Flag 1 matters most: new relics must not be buyable outright with everyday materials. Recommend using rare-only ingredients from the new enemy families (roadmap 03) and giving each a fallback exchange route.

## Secret merchant (2027-01-01)

A hidden room (20% of runs, not Echo or grotto runs) sells rank 1 to 3 relics for gold plus rare material. Price is (18 + 3 × level) gold times 1, 2.5 or 5, plus 1, 2 or 4 rare. Rank odds 55% / 35% / 10%. Flag 5 (tier 3 to 12 gear is not sold) is still open.

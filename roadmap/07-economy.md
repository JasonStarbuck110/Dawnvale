# 07 · Rewards, merchants and crafting

[Roadmap](README.md) · P1 · Run alongside [relics](04-relics.md) and [weapons](05-weapons-attacks.md) after XP-02

Power should come primarily from the skill tree, thoughtful equipment and practice. Shops should rescue a struggling player and give them interesting choices. The best gear should come from the world.

- [ ] **ECO-01** Record available gold, potion use, materials, gear tier and skill contribution at the dam, each town and the castle. Compare buying, crafting, exploration and farming runs. Flag a purchasable endgame tier or excessive wealth before Mira.
- [ ] **ECO-02** Budget seven shops and 28 road traders by reachable region. Keep prices, stock and specialty goods distinct. Verify only shops and traders sell, no quest conversations open trade, and travel cannot bypass stock gates.
- [ ] **ECO-03** Publish source, chance, quantity, eligibility, first-clear reward, duplicate conversion and recipe sink for each item. Ordinary enemies supply everyday materials. Rare enemies offer signature parts and occasional gear. Bosses guarantee an identity-defining component with a chance at an exceptional reward. Keep repeat runs worthwhile without restoring first-clear XP.
- [ ] **ECO-04** Test drop distributions over repeated seeded runs. Report the median, mean and 90th percentile of runs until acquisition. Set a predictable craft or exchange route for rare equipment. No critical story item can depend on random rolls.
- [ ] **ECO-05** Check rank and infusion costs at the first place their parts can be earned. Flag circular recipes, obsolete materials, sell/rebuy profit loops and item sales that block required travel. Preview requirements and resulting stats before spending.
- [ ] **ECO-06** Compare current scaling potions with separately priced tiers. Choose a model from survival and cost data. Preserve the shared food/potion cooldown and legacy over-cap inventory. Check sustain from Water, Paladin, equipment, food and level-up healing together.
- [ ] **ECO-07** Verify physical drop icons, automatic pickup, full bag, unreachable pit drops, repeated taps, room exit, dungeon rescue and saved loot. Compare pickup, preview and inventory totals. Return quests to the original giver and show the actual grouped rewards once.
- [x] **ECO-08** Design one optional signature endgame recipe for each class. A fully upgraded build should remain a choice among strategies. Compare against basic gear at level 60 and the level cap, including how much power comes from skills.

**Exit evidence** — a per-region price and income sheet, loot probability report, tested fallback recipes and a normal campaign without required grinding. Start with [shop.js](../source/shop.js), [drops.js](../source/drops.js), [quests.js](../source/quests.js) and [item art](../source/items.js).

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

- [x] **ECO-04a** Check 24,000 seeded direct trinket acquisitions. Mean 10.19, median 7, 90th percentile 23 boss victories. Verify core drops on all 20 bosses and a deterministic forge alternative for every third-slot item.

Measure the other equipment pools, prices, sales and actual time to acquire items in fresh campaigns.

## Combat and economy · 2027-01-02

[59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md)

- [x] **ECO-02a** Export the 350 base offers from seven shops and 28 road traders. Check all matching resale prices. Recheck the hidden merchant and reject negative offer prices on save import.
- [x] **ECO-04b** Measure 120,000 searches for keeper rings, treasure rings and radiant headgear. Publish per-dungeon means, medians and 90th percentiles. Verify the four-core rank 3 awakening recipe at all 20 sites.
- [x] **ECO-05a** Compare all 72 standard gear crafts against actual stat changes and deductions. Remove the tier 4 price spike. Protect repeat taps.

ECO-08 adds the Eclipse Scepter, Dawnedge and Horizon Bow. A maxed tree grants 66 raw power while tier 12 grants 84. Check that split in fresh saves before retuning. Campaign earnings, sustain and time to acquire remain open.

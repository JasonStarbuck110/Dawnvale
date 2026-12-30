# 01 · Progression and difficulty

[Roadmap](README.md) · First work after a development go-ahead · P0

**Player report** — level 10 in about ten minutes. **Player target** — level 3 at most after ten minutes. Measure active play from first control, including travel and fights. Report total elapsed time separately. No hard clock gate, forced waiting or reduced rewards for reading dialogue.

## Why start here

In [the current build](../source/base.html), level 1 needs 180 XP, level 2 needs 227 and level 3 needs 278. Reaching level 4 costs 685 cumulative XP. Level 10 costs 3,648. With the curve unchanged, a fresh hero at level 3 after ten minutes has earned 407–684 net XP. Use these figures to diagnose reward sources. Test the opening separately from late-game rewards.

The level 4 Sluice Hydra illustrates the problem. A level 2 hero receives about **777 XP** for a first victory under the current formula, versus **65** for the same fight on repeat at that level. The formula uses the level 4 threshold of 333, a 1.2 gap factor and a first-clear rate of 5 ÷ 30.6 + 1.78. This award can take a level 2 hero with an empty bar to level 4 with 272 XP toward level 5. The actual route is unknown. Raising the curve alone also raises many payouts.

| Source to measure separately | Where to look |
|---|---|
| Field and room kills, level gap, elite, boss, first victory | `killXP`, `fieldKill`, `defeatFoe` in [base.html](../source/base.html) |
| Ward, guardian, town and outpost discovery | `expeditionXP` and its callers in base.html |
| Contracts, story promises, side jobs and grouped payments | [quests.js](../source/quests.js) |
| Grotto fights, keepers and repeated visits | [chambers.js](../source/chambers.js) and room combat in base.html |
| Rescue, lost XP, stat and skill awards | [impact.js](../source/impact.js), `reward` and `xpGoal` |

## Tasks in order

- [ ] **XP-01** Record a fresh, unmodified baseline with each class on three routes. Follow Father and the dam, repeat the fastest accessible combat loop, then combine exploration, contracts and first clears. Log XP by source, level timestamps, deaths, gold and consumables at 5, 10, 20 and 30 minutes. Preserve the route and seed.
- [ ] **XP-02** Reconcile the ledger against the saved bar after each event. Reproduce the Hydra calculation, simultaneous turn-ins, repeated keeper kills, rescue, quitting before pickup and reload before payment. Identify the three biggest jumps before proposing values.
- [ ] **XP-03** Budget the opening from the desired level at each road. Separate first-clear bonuses from ordinary kill XP. Keep first victories rewarding through materials, recipes and exploration. Reduce excessive early payouts and test the curve and source changes independently.
- [ ] **XP-04** Verify increasing thresholds, level-gap scaling, at least 1 XP per defeated enemy below cap, zero overflow at 75, three stat points per level and the existing skill cadence. Preserve earned levels, partial-bar percentage and unpaid promises in migrated saves.
- [ ] **XP-05** Replay all nine class/route combinations on three seeds each. No ordinary ten-minute route exceeds level 3. Investigate any optimized outlier. Check that an engaged new player can still reach the level 2 specialization choice in the opening. Report time to levels 5, 10, 16, 40 and 60.
- [ ] **XP-06** Plot actual arrival levels against all road gates and the 20 dungeon recommendations. Check the Hydra is fair at the new arrival level and that the route to the level 60 castle never depends on repeating one dungeon for hours. Recheck after loot and attack changes.

## Difficulty beyond XP

- [ ] **DIF-01** Compare stationary held attack, active dodging and deliberate skill use on the same encounters. Log damage taken, fight duration, healing, deaths and reset time. Baseline the existing 10% current-bar death loss before changing any penalties.
- [ ] **DIF-02** Add pressure through readable attack windows, flanks, positioning, interruptible casts and punishable misses. Keep starter enemies forgiving. Standard play should sometimes require evasion or a chosen skill by the first boss. Avoid multiplying all enemy HP or damage.
- [ ] **DIF-03** Check every required fight at recommended and slightly lower levels with ordinary gear and no favorable element. Eliminate unavoidable chains, stun locks and one-shot openings. Compare later builds against these recorded targets.

**Exit evidence** — paired route logs, changes by reward source, real-player ten-minute results, a late-game progression graph and documented exceptions. See [playtest record](13-playtest-record.md).

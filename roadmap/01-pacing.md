# 01 · Progression and difficulty

[Roadmap](README.md) · [Tracker](00-tracker.md) · [Run sheet](13-playtest-record.md) · P0 · **In progress on development**

**The opening should give the player time to learn a class.** A player reports reaching level 10 in about ten minutes. The target is **level 3 at most after ten active minutes**, with the level 2 specialization choice still within reach. Make fights a little harder by rewarding a well-timed dodge or skill. Do not impose a timer, a forced pause, an artificial level cap or a requirement to farm the Sewers.

**Development build [862c5c2](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md)** · 2026-12-31

The [campaign report](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md), [checkpoint table](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/pacing/campaign.csv) and [raw trials](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/pacing/campaign.json.gz) cover all six scripted campaigns. All reached Fern after 20 distinct clears at level 63. The journal now offers training suggestions and regional jobs. Keep the build on development pending human review.

- [x] **XP-03a** Compare the revised ramp, room rewards and first-clear bonus against the previous build with identical training rules. Crypt visits fell from 107 to 73, total visits from 301 to 290. Repeat pressure remains at Clockwork Vault and Mirage Tomb.
- [x] **XP-05b** Check the 27 simulated opening routes and nine on a fresh seed through 30 minutes. All reached level 3 at ten minutes and survived with brewing. The separate 45-run opening check includes overlapping seeds.
- [x] **DIF-03d** Repeat the stationary and active comparison with guarded critical hits. Replay first boss levels, gear and potions from six earlier campaigns. All 120 checkpoint fights passed, including 73 below the recommended level. Stationary Archer wins fell from 59 to 32 of 66. [0682a10 · arena guide and test results](https://github.com/JasonStarbuck110/Dawnvale/blob/0682a10cd17f3b2627e15ee45474f911b61a259da246087b22fe5ef480cb2d45/docs/arena/README.md)
- [x] **DIF-03c** Recheck all 342 recommended and legal lower-level fixtures, plus nine later-skill Castle attempts. All won. In 198 neutral-basic comparisons stationary wins fell from 180 to 92. Archer still won 59 of 66 stationary fights. Check this with players. [eb1e89c · fight results and mobile previews](https://github.com/JasonStarbuck110/Dawnvale/blob/eb1e89c038a79e3d33464fe47001a859f9a579fc7ff0a112b7c6a0f284f180d9/docs/counterplay/README.md)
- [x] **DIF-03b** Test 342 isolated encounters across 20 bosses with earned skill ranks fully spent. Two Swordsmen lost to the Demon Lord. All nine additional Castle trials with later skills and Frost gear passed.

**Earlier build [3c61210](https://github.com/JasonStarbuck110/Dawnvale/blob/3c612108f4b3f2cbc09c19790c4813a94386d95830456d45f5cee266d7564bb4/docs/recovery.md)** · 2026-12-31

All 45 accelerated openings reached level 3 at ten minutes. The closest was 13 XP short of level 4. The empty bottle now offers the existing potion recipes, food and local merchants. In eight 30-minute Mage trials the same build recorded 34 deaths without brewing and none with it. The player still has to choose to spend materials. See the [checkpoints](https://github.com/JasonStarbuck110/Dawnvale/blob/3c612108f4b3f2cbc09c19790c4813a94386d95830456d45f5cee266d7564bb4/docs/pacing/recovery.csv) and [replay archive](https://github.com/JasonStarbuck110/Dawnvale/blob/3c612108f4b3f2cbc09c19790c4813a94386d95830456d45f5cee266d7564bb4/docs/pacing/recovery.json.gz).

Verified parts of open tasks on this build

- [x] **XP-02a** Check burn and poison last hits in the field and a dungeon, including the saved payout and a dungeon reload.
- [x] **XP-05a** Compare earned potion refills against no brewing on Mage routes A and C over 30 simulated minutes. Check touch, Q, hotbar, ingredient costs, cooldown, food, town shops and trader distance.
- [x] **DIF-03a** Test the level-one Sewer entrance and isolated level-one and level-two Hydra encounters with all three classes. Confirm the castle refuses 59 and permits 60 after the story gates. These checks do not count as a full dungeon clear.

**Earlier build [7fa15ae](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing.md)** · 2026-12-31

The first swarm completed the save and fixed-level combat checks and the isolated Hydra prototype. See the [test report](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing.md), [checkpoint table](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing/opening.csv) and [event logs](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing/runs.json.gz). These accelerated diagnostics support a candidate for testing. The real-time opening matrix, player observations and wider campaign review remain open.

| Open task | Evidence so far | Next check |
|---|---|---|
| XP-01 | 27 baseline simulations, field scout and 14 initial corner stalls retained | Collect real-time runs with wall clock and separate profiles |
| XP-02 | 41 event fixtures per build and all simulated checkpoints reconciled | Link real-time transactions to milestones and reproduce the top sources |
| XP-03 | Compared first-clear, claim and curve scenarios. Tested 8% and 5% pilots and raised the story floor | Review real player difficulty, supply use and pacing before adopting this model |
| XP-05 | 45 ten-minute runs and 36 extended runs with brewing, including fresh seed 3571 | Observe new and returning players on desktop and physical touch devices. Watch for Refill discovery, especially on Mage A and C at seed 1031 |
| DIF-03 | All bosses isolated, six full scripted campaigns and Castle lock checked at 59 and 60 | Check touch-only combat, every mandatory boss and escape options at recommended, lower and arrival levels |

[Swarm assignments](#swarm-assignments) · [Opening routes](#opening-routes) · [XP accounting](#xp-accounting) · [Tuning experiments](#tuning-experiments) · [Combat trials](#combat-trials) · [Campaign checks](#campaign-checks) · [Completion](#completion)

## Swarm assignments

Use **one lead and three workers**. Split the investigation and test evidence. Only the lead edits this checklist, integrates shared game changes or publishes a build. The first three assignments can run simultaneously against the same frozen build. Each worker returns observations even when an assumption fails.

| Owner | First independent assignment | After the baseline review | Handoff |
|---|---|---|---|
| Lead | Record game commit, build identity, clock, fixtures, seeds, route scripts and permitted inputs. Coordinate XP-01. | Own XP-03, XP-05 and XP-06. Integrate one candidate at a time and review all exceptions. | Comparison table, final recommendation, rejected alternatives and rollback reference |
| A · Rewards | XP-02. Trace each XP source from event to saved bar. Reconcile the Hydra and guardian cases. | Model source-only and curve-only changes on the same event log. Review quest payment and level-up accounting. | Source ledger, top three spikes, repeat-farm yield and proposed values |
| B · Combat | DIF-01. Record matched fights and the reasons attacks hit or miss. | DIF-02 and DIF-03. Isolate one change to attack timing or positioning per trial. | Fight records, cue timings, counterplay clips, unavoidable-hit reports and neutral clears |
| C · Saves and independent checks | XP-04. Specify boundary and migration fixtures with [SAFE-01 and SAFE-02](12-release.md). Independently reproduce a sample ledger. | Check old and new saves, retest exploits and challenge candidate results on unused runs. | Before/after state comparisons, failing cases and signed-off regression list |

### Task dependencies

| ID | Start when | Finish with |
|---|---|---|
| XP-01 | Frozen baseline and route manifest exist | 27 baseline runs and a record of any route that could not be reproduced |
| XP-02 | First XP-01 log arrives | All baseline balances reconciled, with reward spikes ranked |
| DIF-01 | Matched baseline fixtures exist | Three-tactic comparisons before tuning |
| XP-03 | XP-01 and XP-02 pass | Isolated reward comparisons and one proposed XP model |
| XP-04 | Baseline fixtures exist | Original and candidate save results after XP-03 |
| DIF-02 | DIF-01 identifies a weakness | An isolated encounter comparison with the smallest effective change |
| XP-05 | XP-03, XP-04 and DIF-02 pass | Final combined opening matrix and human observations |
| DIF-03 | Candidate and measured arrival levels exist | Mandatory fights verified at legal levels |

### Coordination and handoffs

1. **Agree on inputs.** Assign a run ID of the form `build-route-class-seed-attempt`. The lead shares a manifest of fixtures, route rules and version. Use separate browser profiles so the same storage key cannot contaminate another run.
2. **Survey in parallel.** A takes the opening Mage runs, B the Swordsman runs and C the Archer runs alongside their specialist reviews. Each captures the same columns. Rotate one class per worker for the independent replay. The lead resolves discrepancies before changing any numbers.
3. **Choose a hypothesis.** Stop if the ledger does not reconcile, the rules differ across runs or a suspected exploit remains unexplained. If level 10 cannot be reproduced, publish the highest reproducible result and plausible causes. Do not invent the missing route.
4. **Run separate trials.** A compares reward models. B tests tactics with levels, damage and gear held fixed. C tests migration and duplicate claims. The lead combines changes only after each passes alone. Any worker can flag a blocker. The lead records the decision and the evidence behind it.
5. **Validate together.** Replay the complete candidate. Each failed case returns to its owner with the run ID, earliest divergence and a reproduction. Recheck the affected cases and the full opening matrix after any tuning edit.

**File ownership for later implementation.** Use isolated worktrees or separate patches. A owns reward test cases, B owns encounter test cases and C owns save fixtures. The lead owns shared source edits, especially [base.html](../source/base.html), [patches.py](../source/patches.py), the build and generated output. Do not have multiple workers rewrite one HTML file. Workers return their own evidence and never push to the live branch. If only one person is available, follow the same handoffs in order.

## Opening routes

- [ ] **XP-01** Produce the baseline matrix, source logs and route definitions from an unchanged game. Preserve attempts that fail or stall.

**Clock.** Start on first controllable movement. Count travel, puzzles, combat, active retreat, failed attempts and normal death recovery. Pause for menus, dialogue, cutscenes, loading, hidden tabs and declared breaks. Count time spent standing still while fighting. Record wall time independently. The fantasy calendar, rest skips and an accelerated simulation cannot measure this target.

**Controls.** Begin with a clean hero and no imported gear. Use normal pickups, no cheats, forced travel, equipment gifts or scripted finishing blows. Fix a stat allocation, purchase rule, skill order, potion rule and input style per class in the manifest before replay. Use Fire, Knight and Sharpshooter for the first comparison. Include all nine paths in later verification. Never require a player to read a speedrun guide to pass.

| Route | Instructions for a reproducible opening | Risk being isolated |
|---|---|---|
| A · Story | Talk to Father. Follow the marked sewer route. Defeat the required keepers and Hydra, recover the hook, return for the rope, open the dam and head to Marin. Continue the current objective. Take ordinary path encounters. Skip deliberate loops and contract stacking. | Can a first-time player progress comfortably without skipping early learning? |
| B · Repeat combat | In a short scouting pass compare the nearest legal field circuit and repeatable sewer runs, including travel and re-entry. Freeze the faster repeat route by sustained XP per active minute after first-time rewards. Use normal respawns, healing and exits. Report both candidates. | Can an efficient player still race to level 10? Does farming dominate exploration? |
| C · Mixed rewards | Accept eligible Briarbrook jobs before hunting. Combine the patrol, Willow Bend, the sewer clear, a reachable ward or guardian and NPC turn-ins. Revisit the giver with several completed objectives. Continue toward the next unlocked district. Log unavailable objectives and never bypass a road. | Can discovery, first clears and grouped turn-ins compound into an accidental jump? |

**Coverage.** For each build run 3 classes × 3 routes × 3 recorded seeds = **27 sessions**. Use the same three controlled random streams in the paired baseline and candidate, record generated room seeds and visit counts, and preserve the same route decisions. Record diverging events if an RNG call changes. With no seed control, label runs observational and retain start saves. Do not call them exact replays.

Record at 0, 5, 10, 20 and 30 active minutes. Finish the 30-minute window even when the hero dies or exceeds the goal. The baseline plus final candidate alone represent 54 sessions, or 27 hours of active play at normal speed. Use accelerated diagnostics to narrow candidates before real-time validation. Keep physical-device observations separate.

**Run record.** Use [the template](13-playtest-record.md). Add timestamps for first hit, level 2 choice, first dungeon entry, first boss attempt and victory, first turn-in, each death and each level reached. Capture levels, XP in bar and to next level, potions, gear, gold, kills, repeat clears, location and objective. Leave unreached milestones explicitly marked “unreached.”

## XP accounting

- [ ] **XP-02** Reconcile every award and loss, including overlapping rewards. Retain the three largest individual jumps and three highest-yield recurring sources per route, with a reproduction for each.

### Reference values from the live baseline

The [release used for planning](https://github.com/JasonStarbuck110/Dawnvale/commit/ad043ea2c44c47960bfbe3d3d5caac374891f5e2003613d944f0f79e4dadd262) uses `180 + 45 × (level − 1) + 2 × (level − 1)²` for the next threshold. Recalculate this table if the baseline changes.

| Current level | Bar size | Net XP range from a new hero |
|---|---:|---:|
| 1 | 180 | 0–179 |
| 2 | 227 | 180–406 |
| 3 | 278 | 407–684 |
| 4 | 333 | 685–1,017 |
| 10 | 747 | Starts at 3,648 |

The opening threshold is 685 net XP for level 4. The practical check is the **level actually reached**. If a candidate changes thresholds, use its own curve. A level 1 hero who never gains a skill would also be under the ceiling, so assess the level 2 milestone separately.

**Worked example.** At hero level 2 with an empty bar, the level 4 Sluice Hydra uses a 333 XP reference, a 1.2 gap factor and a role rate of 5 ÷ 30.6. The first-clear term adds 1.78 before multiplication. Rounding gives **777 XP for the first kill** and **65 XP for a repeat at the same level**. Subtract 227 and 278 and the first award leaves a level 4 hero with 272 XP. The formula predicts this result. A timed playthrough still needs to establish how soon the player reaches this fight. Any hero who beats this boss early can exceed the goal through a single award.

### Event ledger

| Event | Current path and specific check |
|---|---|
| Wilderness and dungeon kills | Trace `fieldKill`, `defeatFoe` and `killXP` in [base.html](../source/base.html). Log actual enemy level, hero level before the hit, role, gap, first flag and prior clears. Distinguish boss bonus from repeat base. Check poison and burn last hits. |
| Guardian | Trace the base field kill, the extra 0.75 expedition award and later contract payment separately. Verify the extra payment is one-time even after rescue, reload or fast travel. |
| Discovery and wards | Record first town 0.35, outpost 0.20 and ward 0.55 through `expeditionXP`. Check level clamping, low-level decay, minimum payout, repeats and map revisits. |
| Grottos | Compare the half-kill room award with [keeper victory](../source/chambers.js) at 0.24 expedition rate. Keeper success must not also count as an ordinary dungeon boss clear. Replay after retreat and after opening a tunnel. Check repeat keeper kills where permitted and verify a reopened tunnel cannot duplicate a one-time reward. |
| Contracts | In [quests.js](../source/quests.js) record the prize when completed, then record the XP only when paid. Check patrol 0.85, dungeon 0.80, ward and guardian 1.05. Cover acceptance after an eligible previous victory. |
| Story and errands | Trace Father’s 40 XP promise, Mira and Fern’s 0.65 scaled promises, and the 0.85 errand payment. Record offer, eligibility, turn-in and bundled receipt. No payment for replaying a scene or revisiting the wrong giver. |
| Losses and summaries | [Rescue](../source/impact.js) removes 10% of the current bar rounded up. Separate that loss from level rollover. Room totals, receipts, drop text and XP notices are observations of rewards already counted. |

For every event record time, source and stable ID, transaction ID, eligible or paid state, gross XP, loss, overflow at cap, level and bar before and after, points, healing and linked reward flags. Preserve the original sequence. A bundled claim has several component lines and **one** balance change. A promised reward contributes zero until paid.

**Reconciliation rule.** Sum all thresholds below the current level plus the bar. Ending total must equal starting total plus paid XP minus rescue losses and cap overflow. Require zero unexplained difference per action, reload and run. Also report gross XP per active minute so repeated deaths cannot disguise an excessive payout.

## Tuning experiments

- [ ] **XP-03** Compare isolated alternatives, choose the smallest change meeting the targets and document rejected alternatives. Keep meaningful first-clear loot and avoid weakening late-game progress.

| Candidate | Change one variable | Decision |
|---|---|---|
| 0 · Control | Current formula and encounters | Freeze a reproducible comparison. |
| 1 · First victory | Model an early first-clear term of 0.15 or 0.25 instead of 1.78 while retaining the repeat rate. At level 2 the Hydra example becomes 125 or 165 XP. | Compare the whole dungeon’s XP, including room kills and turn-ins. Check whether the first clear still feels worthwhile. |
| 2 · Other awards | Starting from control, adjust only the largest verified non-boss source. Compare 75% and 50% of that source’s current payout. | Reject if another source simply replaces the same exploit or ordinary exploration no longer pays. |
| 3 · Curve | Starting from control, model higher early thresholds with nominal payouts held fixed. Separately report what happens if level-scaled formulas rise with the curve. | Prefer a source fix when increasing thresholds also increases rewards. Do not change every level automatically. |
| 4 · Combined | Combine only the smallest effective changes. Taper early adjustments smoothly and test either side of each boundary. | Re-run actual play. Replaying old XP events cannot capture different kill speeds, healing or player choices. |

Keep first victories attractive through signature materials, recipes and exploration rewards. Before assigning values, reconstruct each route’s first ten minutes as kills + clear bonuses + discoveries + claims − losses. Calculate the remaining room below level 4 immediately before each large award. Budget by encounter, never by the amount of time a player has spent in-game. Keep progression scalable beyond Briarbrook. A slower opening must not make the castle an exercise in grinding.

### Preserve progression and saves

- [x] **XP-04** Pass the boundary and migration checks below on both save slots. Retain original earned progress and honor outstanding rewards exactly once.

| Fixture | Required result |
|---|---|
| Threshold minus one, exact threshold, surplus and multi-level claim | Verify strictly increasing thresholds through level 74 and correct rollover and remainder. Three stat points per level. Existing skill cadence from level 2 every three levels through 59. Preserve separate quest skill points, level healing and notifications. |
| Enemy far below, equal, above and beyond the gap clamp | At least 1 XP per eligible kill below cap. Compare the same enemy role at the same hero level. No incentive to repeatedly farm the weakest enemy. |
| Empty, 1 and 117 XP bars on death | Lose 0, 1 and 12 XP respectively. A second rescue callback cannot deduct again. No loss of levels, equipment, collected items, gold or points. |
| Level 74 near cap and level 75 | Stop at 75, leave zero overflow on the bar and retain non-XP rewards. Log discarded XP separately. |
| Old hero, permanent path, old unopened reward and unclaimed contract | Preserve choice, rank, gear, hotbar, flags and promised numeric value. Do not pay a pre-promise save twice. A wrong giver or an outpost cannot settle a quest. |
| In-run save, kill before pickup, return through exit, reload after grouped claim | XP is earned at the intended action. Items stay collectible. The first-clear flag, hook, payout and rescue loss cannot duplicate. |
| Curve migration, only if thresholds change | Keep level and fractional progress. Round down old bar × new threshold ÷ old threshold and clamp below the next level. Mark the migration once. A second load changes nothing. Preserve a rollback copy and test both legacy slots. |

Use the fixtures in [release safety](12-release.md). If thresholds stay fixed, require the exact saved bar and skip new migration logic. Preserve the starter path choice and all earned skill ranks.

## Combat trials

- [x] **DIF-01** Establish how much survival depends on player decisions at fixed levels. Record damage taken, fight duration, potion use, missed cues, healing by source, deaths, recovery time and XP lost for each tactic.

Match hero, gear, difficulty, room seed, enemy group, starting health and supplies. Run three trials per tactic with each class. Start with a single meadow foe, a mixed sewer room, the Hydra and a guardian. Use the same consumable rule across tactics. Log any healing from leveling separately.

| Tactic | Inputs | Interpretation |
|---|---|---|
| Hold | Start at normal range, hold basic attack, stand still | Measures how far passive damage and sustain can carry a hero |
| Evade | Same attack plus movement and dodge in response to cues | Measures the value of reading and avoiding danger |
| Adapt | Movement plus deliberate skill timing, interrupt or guard | Measures whether the available build creates a useful decision |

- [x] **DIF-02** Prototype modest encounter changes only where the baseline shows a problem. Change one cue, recovery window or enemy behavior per trial. Test a flanking angle or an interruptible cast before considering any broad increase in health or damage. Preserve identical XP when isolating combat difficulty.

**Hydra pilot.** Identify the current first dangerous attack, cue length, safe lane and recovery. If standing still reliably wins, try a clearly marked jet across the hero’s last position with time to step out, then an opening long enough for a Swordsman to strike and retreat. When water rises, verify a route to the safe lane. If the attack already rewards moving, leave it alone and inspect the next encounter. Avoid adding late-game phase mechanics during this test.

**Troubleshooting.** If dodging helps only ranged classes, inspect melee recovery and reach. If skill use trivializes every fight, check chaining, cooldowns and sustain before raising health. If ordinary enemies are tedious, shorten downtime or reduce overlapping waves. If deaths spike after slower leveling, compare equal-level results against natural arrival levels before changing the attack. Keep the current rescue penalty during these trials.

- [ ] **DIF-03** Verify required fights with ordinary reachable gear, at recommended level and one level lower where legal. Also test the actual post-tuning arrival level. Clear each fight without a favorable element or rare drop. Use all three classes and a touch-only run. Verify one readable escape for every attack combination and a viable melee punish.

For Briarbrook use level 1 entry, the observed Hydra level and level 2 practice. For the level 60 castle, test refusal at 59 and legal entry at 60 with the story complete through its gate. Never bypass the lock to count a win. Investigate any unavoidable opening death, permanent stun, hazard covering all exits or attack that lands before its warning on the slower device.

**Proposed pilot test.** Across three matched seeds per class, each class should defeat the Hydra using active play on at least two seeds. In at least two of the three class comparisons, active play should reduce median damage taken by at least 20% versus holding attack, or turn a majority of losses into wins. Review zero-damage controls and fast failures manually. Do not count dying sooner as damage avoidance. These are design review thresholds, not player-approved balance values.

## Campaign checks

- [ ] **XP-05** Replay the 27 opening sessions on the final combined build. Run an additional previously unused seed on each high-yield route, plus uncoached human checks. Report every outlier with route, class, build and first divergence.

| Acceptance check | Pass condition | If it fails |
|---|---|---|
| Ten-minute ceiling | No ordinary, repeat or mixed test route reaches level 4 in the first 600 active seconds. Include the action at 600 seconds. | Trace the first award crossing the threshold. Review individually, without averaging it away. |
| Early progress | Proposed floor of level 2 by minute 10 for each engaged story run, with the skill choice available and usable. Investigate if the choice arrives too late for the first boss. | Redistribute early XP from spikes to ordinary learning encounters. |
| Beyond the opening | Record time to levels 5, 10, 16, 40 and 60. Flag stretches where the next reasonable activity is unclear or rewards dry up. | Adjust recommendations, progression or quest context. Recheck adjacent levels. |
| Real play | Observe a new and returning player, including desktop and physical touch play between them. Record both active and wall time and ask what felt dangerous or repetitive. | Keep a gap open if hardware or player evidence is unavailable. Never label simulation results as human results. |

- [x] **XP-06** Plot level, XP to next threshold, elapsed time, potion use and optional clears at every district transition and all 20 dungeon entrances. Revisit the chart after [new attacks](05-weapons-attacks.md), [boss updates](06-dungeons.md) or [economy changes](07-economy.md).

Verified on [862c5c2](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md) for two routes per class. The chart covers all eight district unlocks and all 20 entrances, with separate counts for distinct optional clears and repeats. See the [gap estimates and comparisons](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md#where-progress-slows). This completes the measurements. Human assessment of repetition remains with XP-05.

### Road-by-road review

[Road order and wilderness caps](../source/passages.js) are distinct from dungeon recommendations. Preserve current access rules unless a separate design decision changes them.

| District | Wilderness cap | What the comparison must explain |
|---|---:|---|
| Briarbrook | 5 | Time to specialization, first Hydra, hook retrieval, return to Father and opening the dam |
| Mossport | 10 | Bell errand and turn-in, Saltwind availability, first easy farming loop |
| Emberleaf | 15 | Amber seed return, guardian oak and the climb to Mira’s suggested level |
| Sunmill | 28 | Level 15 guidance, Father’s letter, freeing four slimes and the reward for reporting back |
| Rosehaven | 37 | Level 35 guidance, Moonpetal Shrine, returning to Fern and opening Frostwatch |
| Frostwatch | 45 | Sunstone, route to the coast and sustained potion costs |
| Tidefall | 56 | Tide key, first visit to the final district and available alternatives to repeated farming |
| Nightspire | 60 | Distance to the level 60 requirement, level 65 Demon Lord, reward at cap and post-victory play |

Use [the dungeon list](06-dungeons.md) for the complete recommended order. Run a story-led route and a mixed route for each class. Record optional visits separately from repeat clears. On first reaching a gate underleveled, list reachable unfinished activities and estimate the gap after completing them. Flag a compulsory repeat of the same dungeon, a sharp increase in travel with no progress or an easy exploit that skips a region’s difficulty. For each flagged section, record one replay showing the proposed remedy. Track conclusions per path in [the run sheet](13-playtest-record.md).

## Completion

### Evidence package

| Deliverable | Minimum contents | Reviewer |
|---|---|---|
| Run manifest and paired opening sheet | Build IDs, route scripts, controls, seed list, every attempt and checkpoint, observed versus simulated status | Lead |
| Reward ledger and comparison | Reconciled balances, top sources, each candidate’s ten-minute range, first-clear and repeat yield, rejected changes | C |
| Encounter sheet | Matched tactics, timing, damage, healing, clips, class and device differences, unresolved failures | A |
| Safety report | Both save slots, grouped payments, duplicates, threshold edges, legacy migration and rollback | Lead |
| Campaign chart and release note | Road and dungeon comparisons, actual milestone times, remaining risks and a concise player-facing explanation | B |

### Verification sequence for later development

1. Verify the frozen build against the existing game and retain the old fixtures. Add focused XP, cap, loss, replay and timing checks. Use [the testing guide](../TESTING.md) to select existing regression tests.
2. For later builds, reproduce the standalone pages using [the build tool](../tools/build.py). Verify both HTML entry points and the offline worker. Cover reward and claim behavior with [quests](../tests/quests.py), [rewards](../tests/rewards.py) and [drops](../tests/drops.py). Cover gates, rescue and persistence with [passages](../tests/passages.py), [keepers](../tests/keepers.py), [hero effects](../tests/hero_effects.py), [unified saves](../tests/unified.py) and [offline updates](../tests/offline.py).
3. Inspect [the campaign harness](../tests/campaign.cjs) for assumptions about old routes and accelerated clocks. Use it for regression comparisons only. Validate elapsed time and difficulty with the real-time trials above.
4. Stop a release on a broken save, double award, unreachable required objective, failed opening limit or unavoidable mandatory fight. Retain the last good artifact, save fixtures and offending run ID. Roll back the candidate as a unit if the cause is unclear. Never downgrade a migrated player save without a compatible reader or preserved copy.
5. Check off each ID only when its own acceptance criteria and evidence are complete. Record the build and evidence in [the tracker](00-tracker.md). Reopen a failed task under the same ID. Keep future changes on the existing game branch workflow and synchronize checklist edits through the planning branches.

**Out of scope for this file** — developing new elemental systems, producing the full boss roster, redesigning the skill tree, adding difficulty modes or deciding the final game length. Their later effects on pacing still require a comparison against this baseline.

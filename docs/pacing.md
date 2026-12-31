# Dawnvale opening playtest · development build

**Decision: keep this build on development.** All 27 primary runs reached level 3 at ten simulated minutes. The previous game reached levels 7–13. A separate seed produced eight level 3 heroes and one level 2 Mage. These are accelerated Chromium diagnostics. A new player, a returning player, real-time pacing and physical touch controls still need observation.

[Checkpoint table](pacing/opening.csv) · [Compressed event and combat logs](pacing/runs.json.gz) · [Opening inputs](../tests/pacing.js)

| Route, 9 paired runs each | Before at 10 min | Candidate at 10 min | Candidate gross XP at 10 min | Candidate at 30 min |
|---|---:|---:|---:|---:|
| A · Story, then Crypt training | 10–11 | 3 | 563–608 | 3–8 |
| B · Repeated Sewers | 7 | 3 | 483–529 | 5 |
| C · Jobs, guardian, story and Crypt | 13 | 3 | 550–667 | 3–8 |

All 27 candidates reached the Hydra at level 2. The first specialization became available 37–64 simulated seconds into these fast runs. Level 4 still needs 685 cumulative XP. The closest run was Swordsman C at seed 619, just 18 XP short. Other routes and gear could still exceed the target.

## What changed

The existing threshold curve, three stat points per level, skill schedule, XP loss on rescue, quest items and loot remain intact. No timer or temporary level cap was added.

* A new hero earns 115% of the ordinary kill rate at level 1. After specialization, kills and first-clear bonuses use 5% of the former rate through level 3. The rate then increases linearly to 100% at level 15. Every eligible kill still pays at least 1 XP. At low levels this compresses some different enemy payouts to the same minimum.
* Expeditions, discoveries, guardians and wards use the same taper with their existing 10 XP minimum. Story and errand rewards use at least 15% to keep the main route viable. The letter still pays 40. Numeric promises already in a save are honored.
* A tap route could stop at a grazing dungeon corner when a coordinate missed the edge by less than a billionth of a unit. Completed steps now snap to their waypoint within a tiny tolerance. Fourteen early baseline runs stalled. The comparison script can take a step away from the corner and tap again on the old build.

## Why the reward sources changed together

The transaction fixture started the Hydra at level 2 with an empty bar. The first clear paid 777 XP before and 39 now, compared with 65 and 3 on repeat. In a separate mixed fixture the four Briarbrook jobs paid 1,001 XP together before and 52 now. The guardian’s two payments changed from 21 + 294 to 1 + 12. This fixture gives finishing blows to isolate accounting and does not measure time. All 41 transaction records reconciled on both builds.

The largest single award types in the first ten minutes of the baseline were the first Hydra, first Crypt boss and an errand on A (777, 583, 444 XP at peak). B saw a first Hydra, a repeat Hydra and rare rat kills. C saw a grouped turn-in, a first Hydra and an errand (1,001, 777, 568). Across each set of nine runs, the largest recurring sources by total were field enemies, repeat Crypt bosses and Crypt ranged enemies on A and C. On B they were Spout Toads, repeat Hydras and Gilt Rats. The field scouting route reached level 4 on seed 77 versus 7 in the Sewers. B used the faster circuit.

The following estimates replay the first ten minutes of recorded payouts with levels and inputs held fixed. The first-clear experiments replace only the 1.78 term in the kill formula. The hand-in experiments scale the entire transaction, including grouped claims. These comparisons isolate the size of the change. Only the combined candidate reruns gameplay with the resulting stats and healing.

| Baseline replay, gross XP | A | B | C |
|---|---:|---:|---:|
| Original | 4,362–4,710 | 2,036–2,221 | 6,294–6,705 |
| First-clear term 0.15 | 3,281–3,661 | 1,421–1,582 | 5,427–5,889 |
| First-clear term 0.25 | 3,347–3,724 | 1,461–1,618 | 5,480–5,939 |
| Hand-ins at 50% | 3,814–4,139 | 2,036–2,221 | 4,968–5,379 |
| Hand-ins at 75% | 4,087–4,424 | 2,036–2,221 | 5,631–6,042 |

Even doubling the thresholds alone leaves every route over the resulting 1,370 XP limit. Doubling scaled payouts as well would roughly cancel that change. An 8% pilot still reached level 4 on two mixed runs. At 5% across all rewards two Mages on the story route were still level 2 after 30 minutes. Raising the story and errand minimum gave every primary hero level 3 before the first Crypt kill.

## Remaining difficulty risk

See the [follow-up tests](recovery.md) for the spell fixes and potion shortcut. The numbers below describe the earlier build.

The test heroes keep their starting gear and usually fight without dodging. They rush past the suggested levels for Sunmill and Rosehaven and enter the level 4 Crypt early. The Mage had 15–21 deaths in 30 minutes on A and C and often stayed level 3. Seed 1031 on C was worse outdoors. The Mage ran out of potions, died 18 times on the way to Mira and finished ten minutes at level 2. This needs human review before release.

Four additional Mage runs used the actual shop after rescue, buying up to three potion trios with earned gold. Both routes on seeds 77 and 1031 finished at levels 6–7 after 30 minutes with one or two deaths each. Next, test how easily players find supplies, try appropriate gear and compare active dodging with a first-time player's approach. The full road and 20-dungeon progression chart is outstanding.

## Hydra counterplay

Each combat build uses four encounters, three classes, three seeds and three tactics. The original opening allowed a Swordsman to finish before the first threat. With only a warning added, all three active Swordsmen could still finish in 0.92 seconds without a dodge. Increasing only the Hydra's starting HP from 93 to 135 gave every active hero time to dodge. The red circle locks onto the hero's position, lasts about 0.95 seconds and leaves a recovery window before the regular pattern. No extra damage multiplier was applied.

| Level 2 Hydra · median damage / seconds | Original hold | New hold | New evade | New evade + skills |
|---|---:|---:|---:|---:|
| Mage | 14 / 2.84 | 28 / 4.52 | 7 / 4.52 | 0 / 3.40 |
| Swordsman | 21 / 2.68 | 14 / 3.56 | 7 / 3.56 | 0 / 2.24 |
| Archer | 7 / 2.04 | 14 / 3.64 | 7 / 4.04 | 0 / 2.44 |

All 27 Hydra fights were wins without potions. The Hydra remains forgiving. In the other 81 fights, duration, outcome and damage were unchanged. Post-fight HP changed where XP no longer triggered a level heal. Five stationary guardian trials ended in death and four stationary mixed rooms timed out in each build. The isolated encounters place the hero at a controlled distance. They do not prove all boss arenas, paths or touch inputs are fair.

## Save safety and replay

Old saves on both slots retained 117 bar XP, their permanent path and loadout, and 184 pending XP payable once. New fixtures owed 70 instead. The old 703 XP first kill survived an exit and hook collection without another award. Both slots passed all 74 transitions, cap overflow, grouped claims, the pre-promise format and rescue losses of 0, 1 and 12 on bars of 0, 1 and 117. The curve is unchanged, so no save conversion is needed.

Use Python Playwright with Chromium. The original HTML comes from development commit `237492c`, identical to the game on main at `ad043ea`. The candidate HTML SHA-256 is `7cccf70478397c3d3f176cece16485ea816b93d0849cd68a45494d5326a0b6ea`. Use the original commit for comparison or rollback.

```sh
git show 237492c:Dawnvale.html > /tmp/dawnvale-before.html
python3 tools/build.py
python3 tests/pacing.py --game /tmp/dawnvale-before.html --output /tmp/before.jsonl
python3 tests/pacing.py --check --output /tmp/candidate.jsonl
python3 tests/pacing.py --check --seeds 1031 --minutes 10 --output /tmp/extra.jsonl
python3 tests/pacing.py --check --classes 0 --routes ac --seeds 77 1031 --output /tmp/shop.jsonl
python3 tests/pacing_ledger.py
python3 tests/pacing_saves.py --baseline /tmp/dawnvale-before.html
python3 tests/pacing_saves.py
python3 tests/pacing_combat.py --json /tmp/fights.json
```

The opening harness uses fresh heroes, cleared storage, a 50 ms game tick, fixed random streams 77, 207 and 619, no render or save overhead, instant menus, tap routes and frequent attacks. It invests two points in offense and one in defense, takes Fire, Knight or Sharpshooter, spends legal skill points and drinks below 48% health. A and C follow Father, the hook and dam, Marin, Rowan, Mira and Fern, then train in Whisper Crypt. C also accepts the four jobs, visits Willow Bend and the ward, clears the Sewers before Briarback, completes patrol and returns to Father. B repeats the Sewers. F hunts near home. Lowercase variants buy supplies after rescue. Combat fixtures use 40 ms steps with seeds 77, 281 and 991.

The archive contains attempts, failed pilots and the separate transaction and fight fixtures. Opening class IDs are 0 Mage, 1 Swordsman, 2 Archer. Event columns are simulated milliseconds, XP paid, previous level and bar, resulting level and bar, dungeon ID, room, road, caller and optional enemy data (level, role, prior clears). Losses record time and XP lost. Runs record time, dungeon ID, arrival level and generated seed. Checkpoints record minute, level, bar, gold, potion count, deaths, road and sewer clears. The CSV reconciles paid XP minus losses to every recorded checkpoint. A checkpoint is sampled after the tick and before the next input at the same timestamp.

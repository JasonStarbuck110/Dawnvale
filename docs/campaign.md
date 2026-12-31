# Dawnvale · Progression through Demon Castle

**All six automated campaigns cleared all 20 dungeons and returned to Captain Fern at level 63.** The opening stayed at level 3 at ten minutes. Repeating Whisper Crypt is less profitable than exploring once a new dungeon is within reach, but the route still visits it 9–15 times. This remains a balance candidate on development.

[Checkpoint table](pacing/campaign.csv) · [Raw trials](pacing/campaign.json.gz) · [Phone journal](training.png) · [Previous build](recovery.md)

![Level by simulated minute for all six campaigns](pacing/campaign.png)

## What changed

The quest journal shows XP remaining, dungeons cleared, training options and regional jobs for prior clears. An unfamiliar entrance still requires discovery. The atlas identifies road, local errand and castle requirements. Castle preparation advice is optional.

Through level 3 the reward curve is unchanged. Levels 4–14 use a square-root ramp toward the full rate at 15. From level 4, non-boss dungeon enemies have 25% more weight. The first boss bonus coefficient tops out at 0.85 before level-gap adjustments. This redistributes XP toward rooms. Saved bars, pending quest amounts, thresholds and stat allocations retain their units. To roll back use build `3c61210` and its matching offline cache.

## Opening and campaign results

All 45 ten-minute trials across three classes, three routes and seeds 77, 207, 619, 1031 and 2719 reached level 3. The 36 extended tests repeated the first three seeds and added 3571. All reached level 3 at ten minutes and survived through 30 minutes with brewing. These sets overlap. Closest to level 4 was Swordsman C on 2719 with 265 of 278 XP. Route B repeats the Sewers. Opening routes A and C train in the Crypt after reaching Fern.

Campaigns use seed 77. A follows the story with dungeon training. C adds starter contracts, a ward and a guardian. Times below are simulated active minutes. Both builds use the same route rules in the comparisons.

| Class and route | Lv 5 | Lv 10 | Lv 16 | Lv 40 | Lv 60 | Final report | Potions used | Crypt visits, previous → current | Total visits, previous → current |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mage A | 16.0 | 20.0 | 23.8 | 44.9 | 65.6 | 70.7 | 65 | 20 → 14 | 53 → 50 |
| Mage C | 13.7 | 18.3 | 21.9 | 42.4 | 63.2 | 66.9 | 52 | 14 → 9 | 46 → 45 |
| Swordsman A | 14.7 | 18.8 | 22.8 | 41.8 | 63.2 | 67.6 | 43 | 21 → 15 | 53 → 51 |
| Swordsman C | 12.7 | 16.7 | 20.5 | 40.7 | 63.5 | 68.4 | 27 | 17 → 11 | 50 → 47 |
| Archer A | 14.9 | 19.4 | 22.5 | 39.4 | 55.1 | 58.2 | 19 | 19 → 13 | 51 → 49 |
| Archer C | 12.7 | 15.8 | 19.1 | 35.8 | 53.5 | 56.5 | 21 | 16 → 11 | 48 → 48 |

The matched build recorded two deaths, both Mage A. The candidate recorded none in 290 visits. The script knows destinations, skips reading time, advances the game in 50 ms steps, dodges warnings, uses earned gear, learns Fire, Knight or Sharpshooter skills and brews from collected materials. It uses visited waypoints and the skiff where allowed. It chooses the lowest available uncleared training dungeon up to one level ahead, or two from level 5, then repeats the highest eligible dungeon. These are efficient scripted routes. They give no estimate of ordinary human completion time.

## Where progress slows

The checkpoint table records road unlocks, entrances, boss encounters, clears and final turn-in. Road unlocks can precede actually arriving in town. Optional counts exclude the Sewers, Shrine and Castle. A repeat counts only after a successful previous clear.

- **Briarbrook and Mossport.** Specialization came at 0.7–1.0 minutes before the Hydra. The hook, Father, dam and bell route opened the next district at level 2. Saltwind Grotto recommends 7. A return to the Sewers or a starter contract can bridge the first gap.
- **Emberleaf and Sunmill.** The amber seed, oak, letter and slime errands let these scripts progress at level 2. Sunmill's level 15 guidance does little to slow a player who knows the way.
- **Rosehaven.** The road opened at level 2–3 despite level 35 guidance. Before Moonpetal Shrine the routes cleared Whisper Crypt, Saltwind Grotto, Sunken Abbey, Ember Burrows, Ashen Forge, Honeycomb Hollow, Thornroot Den, Clockwork Vault and Goblin Fortress. Their first clears alone left an estimated 20,557–21,710 XP gap to level 34. The runs fought the Shrine boss at 33, then returned to Fern. Clockwork Vault still drew six or seven visits.
- **Frostwatch and Tidefall.** Frostwatch opened at 34–35 after 18–41 potions. The Sunstone and tide key errands opened Tidefall at 36 and Nightspire at 37–38 with no additional potions. The Mage used substantially more supplies across the campaign.
- **Nightspire.** Crystal Mine, Starfall Archive, Glacier Hall, Skyfall Spire, Veil Labyrinth, Blackwake Hold, Slime Castle and Mirage Tomb left an estimated 37,863–45,145 XP gap to 60 from first clears alone. Every route ran Mirage Tomb seven times. The level 65 Demon Lord faced heroes at 61–62 with gear tiers 10 and 11. All earned the final report before the level cap. Cap behavior is covered separately by save tests.

These estimates subtract observed first-visit entrance-to-clear XP from the road-opening deficit. They exclude field kills, repeat visits and separate claims. Later dungeons become reasonable as the hero grows. The estimates do not assume every site is immediately accessible or prove that repeats are mandatory. Each matched replay tests the revised rewards. Combined Crypt visits fell from 107 to 73, but total visits only fell from 301 to 290. Regional contracts are an alternative worth testing with players.

## Boss checks and limitations

The isolated fixture starts a legal run with story flags set, moves directly to the boss room and uses three potions, no relics, starter gear below 5 and Silver thereafter. It checks recommended level and one lower where legal across three classes and seeds 77, 281 and 991. The Sewers start at 1 and the Castle requires 60.

An early test left earned skills unspent and understated survival. The corrected run allocated all available ranks and fixed the hit counter. **340 of 342 encounters were wins.** The two losses were level 60 Swordsmen facing the Demon Lord on 77 and 991. With later attack skills and Frost gear, all nine Castle trials passed. The strong win rate warrants human difficulty checks. Full campaigns covered one path per class and one seed. Uncoached new and returning players, wall-clock timings, physical touch controls and escape routes still need testing.

## Reproduction and evidence

Build SHA-256 `699bbbb33b7e6397e2ec1dceaa82cfb1753a094a94a1da2d48cfea96180acfbf`. Run from the repository root with Chromium and Playwright available.

```sh
python3 tools/build.py
python3 tests/training.py
python3 tests/pacing.py --check --brew --minutes 10 --seeds 77 207 619 1031 2719 --output /tmp/opening.jsonl
python3 tests/pacing.py --check --brew --seeds 77 207 619 3571 --output /tmp/matrix.jsonl
python3 tests/pacing.py --campaign --check --brew --seeds 77 --output /tmp/final.jsonl
python3 tests/pacing_combat.py --roster --json /tmp/roster.json
python3 tests/pacing_combat.py --castle --tier 6 --json /tmp/frost.json
```

Use the same campaign command with `--game` pointing at the older HTML for the matched comparison. The compressed JSON contains matched and final campaigns, opening and matrix trials, finalboss and finalkit encounters. Earlier exploratory records include baseline with a one-level lead, split with a lower first-clear bonus, trial with a three-level lead, same with two, rooms with a larger room bonus, and kit1 with later skills and Silver. The three-level lead produced early Saltwind deaths. The larger room bonus cut visits to 40–41 in two trials. Neither was selected. See [opening evidence](pacing.md) for the original fixtures.

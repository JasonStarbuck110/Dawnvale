# Dawnvale · Mage survival and opening pace

**Keep this build on development.** All 45 accelerated opening runs finished ten minutes at level 3. The fastest Swordsman was 13 XP away from level 4. Brewing prevented a cycle of repeated deaths for the test Mage, but the test player knew exactly when to open the menu. We still need to see whether players notice Refill in combat.

[Phone screenshot](refill.png) · [Checkpoint table](pacing/recovery.csv) · [Raw trials](pacing/recovery.json.gz) · [Earlier balance report](pacing.md)

## Combat and supplies

A fire skill's stronger burn now runs to completion through weaker hits. Upgrading a burn keeps the earlier next tick. Pure offensive blasts such as Arcane Burst keep their cooldown when the targeting search finds a foe outside the blast. Healing skills can still help their caster. Basic attacks still work without a target. No hero stats, XP formulas or enemy health changed in this pass.

Tap **Refill**, press **Q** or use an empty potion hotbar slot. Each recipe lists the cost and how many potions the bag can supply. The player chooses whether to use three Slime resin or one of each common ingredient from a single dungeon. Brewing gives one potion and leaves the healing cooldown intact. Food, walking to a shop in town and visiting a nearby road trader are separate choices. There is no remote buying.

In a touch test the Mage hit a rat across a canal, pushed it past the edge of attack range and started walking to a distant bridge. After the fix the Mage holds the bank. Another tap on the rat starts pursuit. The test waits for knockback to finish before checking position on both viewports.

## Opening results

The final build used a fresh hero on each of three routes, all three classes and seeds 77, 207, 619, 1031 and 2719. The last seed was new to this round. All 45 heroes entered the Sewers at level 1. No rescues occurred by ten minutes with brewing enabled.

| Route | Runs | Level at 10 minutes | XP in level 3 out of 278 | Potions brewed across runs |
|---|---:|---:|---:|---:|
| A · Story and Crypt | 15 | 3 | 158–199 | 2 |
| B · Repeat Sewers | 15 | 3 | 68–122 | 0 |
| C · Jobs, story and Crypt | 15 | 3 | 226–265 | 14 |

A mixed Swordsman on seed 619 came within 6 XP of level 4 in the earlier pilot. Changing pursuit altered encounter timing and drops. The closest final run was seed 2719 on the same route and class. A faster player or stronger equipment could still cross the threshold. There is no time gate.

## Mage comparison

On the original six Fire Mage trials (A and C on seeds 77, 207 and 619), 30-minute deaths fell from 114 in the previous development build to 57 with the spell fixes alone. With the change to cross-gap pursuit, those six trials saw 15 deaths without brewing.

The final comparison adds both routes on seed 1031. Five of the eight heroes died at least once without brewing. With brewing enabled six heroes used the shortcut, spending materials for 34 potions in total. The eight finished without a rescue. The runs use matching starting seeds and decisions, but diverge after combat and loot changes.

| Final build, 30 minutes | Runs | Deaths | Ending levels |
|---|---:|---:|---:|
| Story without brewing | 4 | 20 | 4–7 |
| Story with brewing | 4 | 0 | 7 |
| Mixed without brewing | 4 | 14 | 6–8 |
| Mixed with brewing | 4 | 0 | 8 |

The test player uses starter gear, takes Fire and drinks below 48% HP. With `--brew` it checks the empty bottle every 250 ms of simulated time when ready to heal, selects the first available recipe and drinks immediately. Actual players must perform both actions. Spending materials this way competes with crafting and sales. No materials, levels or gold were granted to the opening routes.

## Hydra and progression gates

The 135 isolated fights include 27 level-one trials with starter equipment and no specialization. These start through the Sewer entrance and jump directly to the boss room. Each class won all nine level-one attempts across the three tactics. Movement reduced median damage from 64 to 16 for the Mage and Archer and from 48 to 8 for the Swordsman. The Swordsman took 32 when mixing in skills and used one potion per attempt. At level 2, all nine active skill trials took zero damage. Standing still and drinking potions still worked at both levels. The Hydra remains forgiving.

The separate road regression exercised the story gates and refused Demon Castle at 59, then allowed entry at 60. It uses fixtures to advance progress. Actual campaign timing, all 20 dungeon arrivals, mandatory boss clears, physical touch play and uncoached desktop play are outstanding.

## Replay

Use Python Playwright and Chromium from the repository root.

```sh
python3 tools/build.py
python3 tests/recovery.py
python3 tests/gap_attacks.py
python3 tests/pacing_combat.py --entry --json /tmp/fights.json
python3 tests/pacing.py --check --brew --minutes 10 --seeds 77 207 619 1031 2719 --output /tmp/opening.jsonl
python3 tests/pacing.py --check --classes 0 --routes AC --seeds 77 207 619 1031 --output /tmp/control.jsonl
python3 tests/pacing.py --check --brew --classes 0 --routes AC --seeds 77 207 619 1031 --output /tmp/refill.jsonl
```

The archive records SHA-256 for each build. The final HTML begins with digest `59bcc31b3fdf`. Use `opening`, `refill`, `control` and `combat` for this build. The eight extended brewing runs include the same ten-minute checkpoints as their opening counterparts. Count them only once at ten minutes. Earlier evidence includes `prior` from 7fa15ae, `spells` before the shortcut and `pilot` variants before the pursuit fix. The [event key](pacing.md#save-safety-and-replay) applies. Each brew records time in milliseconds and material source, with −1 for Slime resin and dungeon IDs starting at 0. The checkpoint table reconciles XP from awards and losses against level and bar.

# Dawnvale · Reading a boss fight

From Saltwind Grotto onward, most bosses learn your position. Land three basic hits from the same spot and a small shield fills beside their health bar. The next basic hits deal 42% of their usual damage. Move one body length from where you began attacking, land a damaging skill or turn a trap against the boss to break the guard. A turquoise mark signals the opening. The Sewers, Whisper Crypt, grotto keepers and Demon Castle use their own rules.

Open **Menu → Enemy strengths and effects** during a fight for a reminder. On a phone, tap clear floor to move, then tap the boss to resume attacking.

| Boss | What to watch for |
|---|---|
| Sluice Hydra | The second head waits for the first jet before aiming. Sidestep twice and move uphill as the room floods. |
| Furnace King | Stand close enough to bait his rush. Step out of the gold circle so the hammer stuns him. |
| Queen Ambrosia | Touch the yellow seal before the swarm lands. A successful interrupt also opens her guard. |
| Old Thornheart | Keep moving and lead him through the roots behind you. Each snare catches him once. |
| Warchief Brakka | Move across the banner arrows. Step on a plate to light its fuse, then get clear and let him chase you into the blast. |
| King Slime | The crown previews the next element. Interrupt the first strike to prevent that swap. At half health or lower a completed crown strike calls two helpers once. |
| Demon Lord | Leave the burning seals. Keep some distance to use the opening between the inner bolts. After the volley there is a 1.45 second recovery window. |

## Portrait previews

These 390 × 844 captures use staged warning states in Chromium. The level-one hero is a test fixture.

[![Furnace King](hammer.png)](hammer.png) [![Brakka](brakka.png)](brakka.png)

[![Ambrosia](honey.png)](honey.png) [![King Slime](crown.png)](crown.png)

## Combat checks

[747 attempts](fights.csv) · [Previous results](../adventure/checks.md) · [Interaction checks](../../tests/counterplay.py)

The pilot in `tests/pacing_combat.py` uses three classes, each on its first path, with seeds 77, 281 and 991. It enters isolated boss fights with three potions. It accelerates the clock and skips drawing, sound and storage. It uses normal combat formulas and cooldowns. No rare equipment or relics are required. Regular fixtures use starter equipment through level four and Silver afterward. Echo fixtures use grade nine.

| Option | Result |
|---|---|
| `--roster` | 342 of 342 active wins across 20 sites, at recommended level and one lower where permitted. The previous run had three Mage losses against the Demon Lord. |
| `--castle` | All nine level 60 attempts with Silver equipment and two later path skills won. Median duration was 22.04 seconds. |
| `--compare` | Across 20 regular bosses and two Echo fights, neutral basic attacks plus potions won 92 of 198 stationary attempts, previously 180. Movement, dodges and skills won 198 of 198, previously 195. Skills retain their own elements. |

The stationary Archer won 59 of 66 attempts, compared with 18 Swordsman and 15 Mage wins. Check ranged balance with human players before tightening any further. The pilot responds to danger in 200 ms and can use skills as soon as they are ready. Its win rate does not establish real player difficulty.

The ledger records the first 12 characters of each HTML build digest. The roster and comparison ran before the final marker placement changes. Castle ran after those changes. The final revision moves the duplicate victory check ahead of expedition processing. Run `python3 tests/counterplay.py --screens` to repeat the final interaction checks and capture previews.

- Browser touch taps broke four guards and interrupted the swarm. These were scripted inputs on a portrait viewport.
- 380 isolated wave checks found a clear destination within 60 room pixels, sampling five positions and two rotations per boss. The test checks one warning at a time. Overlapping hazards still need route checks.
- The interaction suite tests aim, fuse plates, movement, spell resets, one-use roots, hammer stuns, the volley gap, crown cancellation, capped reinforcements and reload.
- The finish checks stage two defeats per boss, during the first warning and after the first impact. They check the animation deadline, hostile effect cleanup, repeated callback, saved victory, reload and retrieval of the first-clear relic at the entrance. They do not measure frame delivery or operating system interruption.
- Full touch-only runs, real device testing, all path combinations and ordinary campaign arrivals remain open.

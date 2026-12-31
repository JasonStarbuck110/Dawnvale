# Local stories · File 08

Open **Quest journal → Neighbors** to find the new local stories. Field objects use the existing tap and interaction controls. Seven errands end with an in-person conversation. Nightspire begins at the watch log south of the gate and ends with the survivor after victory. No local story is required for the campaign.

## What changes on a return visit

These paired captures use the game renderer at the same location and hour before and after each errand. They include calendar and dungeon recovery fixtures. The route tests play each step separately.

![Briarbrook, Mossport, Emberleaf and Sunmill before and after helping](towns-1.png)

| Town | First step | What to look for afterward |
|---|---|---|
| Briarbrook | Ask Kit about the dry post once the dam opens. | Nell keeps letters by her cottage. Father remembers the crossing. |
| Mossport | Return the bell to Marin, then help Bram splice and tension the line. | A returning boat answers at dusk. Bram remembers the toy fleet’s sail colors. |
| Emberleaf | Once the oak recovers, meet Perrin and walk Ada to the hive. | Bees return to the orchard. The Sunmill shop gains Amber honey for 5 gold, healing 18 HP. |
| Sunmill | Help Jory replace the peg in the mill wheel. | The sails turn evenly and children gather around the cart on festival mornings. |

![Rosehaven, Frostwatch, Tidefall and Nightspire before and after helping](towns-2.png)

| Town | First step | What to look for afterward |
|---|---|---|
| Rosehaven | Help Lark trace the cutting to the old garden. | A couple stands beneath the decorated trellis after at least one local dungeon clear. |
| Frostwatch | Bring warm oil to the watch lamp for Hal. | Three lamps light the snowy southern road at dusk. |
| Tidefall | Bring Finn’s lens to Glasswater Light. Use the boat to cross the water. | The ships answer. Tell Hal in Frostwatch, independently of Finn’s earlier message. |
| Nightspire | Read the three watch logs in order. | After victory, listen to Mara by the eastern pillar. Watchmen return to the approach. |

## Route and continuity report

Based on development `60e7365`. Tested standalone HTML SHA-256 `400639d3716d5b2907db284efc3f8900fbc30ad17c9e8a564582d8813f76cedb`. The optional `townStories` save record stores progress by town ID and a separate message flag. Older saves start with no new errands accepted. Food ID 6 is appended when needed. Existing item counts, calendar, letters, road unlocks and project choices remain separate.

- **Story walkthrough.** Headless Chromium started with no new save fields, used the regular walking callbacks for 17 objectives and the seven returns, reloaded between steps, checked out-of-order and duplicate actions, and spoke to Mara after the victory flag. The test moved the hero to each starting resident, opened the districts and removed combat. It used normal skiff launches, tested an old six-slot food bag, both family messages, and fresh-hero isolation. No extra XP, gold or skill points were awarded by the stories.
- **Roads.** Closed and reopened crossings were checked in both directions with the movement solver. The dam and western ford use measured deep-water distance and the existing breath, rescue and bypass tests. After drainage 88.3% of the sampled main pond remained. All sampled wet points were present on the map. The passage suite checks the dry road edges and stationary trees during drainage.
- **Continuity.** All seven completed town projects and stories were loaded together. The 84 combinations of seven towns, four celebrations and three recovery stages preserved shop and main quest interactions through time skips. The separate neighbors and almanac suites checked both conversation orders, return letters, working hours and all seven wildlife sightings.
- **Travel.** Geography and entrance tests covered 20 dungeon landings, 14 outposts, 24 wards and all 33 original loot IDs including eight grotto rewards. The route suite rendered those locations plus the six landmarks in both cameras, 194 views in total, and checked labeled map pins. Terrain checks covered 83 stair approaches, 423 corners, 19 joins and four flooded rooms. The regional test also checked overhead portrait and scenic landscape taps in Chromium touch emulation.
- **Other checks during development.** Market, settlements, rivers, landmarks, relief, dungeon rooms, gap attacks, unified saves and offline loading passed. The offline suite included interrupted responses and an offline update with a saved Archer.

Run `python3 tools/build.py` then the three [regional tests](../TESTING.md#local-stories). Additional checks use the existing test scripts in [tests](../tests). The generated comparison sheets come from `python3 tests/town_views.py docs`.

## Remaining player check

A first-time player has yet to try the clues unaided. The eight trails use sealed letters, floats, flowers, grain, roses, stones and shells. They retire when the original treasure or grotto reward is claimed. The automated check verifies the placement and region of each group. It cannot establish how noticeable the trail is.

For a human run, leave the quest arrow off the optional destination. Record the first clue noticed, route taken, any wrong turn, hints used, whether the player found the reward and device. Check the forest corners and town exits in both camera modes during that run. The 194 automated views check projection and rendering. They do not establish that every seam looks natural on real devices.

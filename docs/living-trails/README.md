# Following the little things in Dawnvale

In Briarbrook, walk east past the shop and look for Kit’s torn satchel. Use **Examine** or tap a letter. Keep an eye on the color of the wax as you head down the lane. Once you find the box, go back and ask Kit **About your find**.

Open **Menu → Calendar → Field notes** to revisit a sketch. You can also press **C** outdoors. An entry appears the first time you examine a clue or claim its treasure. The notes leave the current quest selected. The scattered clues disappear after the find, and a small white flower grows beside the remaining landmark.

![Eight trail beginnings in the game](clues.png)

<details>
<summary>Route and wildlife guide with spoilers</summary>

| Place | Look for | Clues | Find | Listen to |
|---|---|---:|---|---|
| Briarbrook | Satchel and red seals east of the square | 5 | Roadside chest | Kit |
| Mossport | Blue net floats east along the north bank, then south and uphill | 18 | Shore chest | Bram |
| Emberleaf | Spoon and amber flowers past the north roofs, then west | 12 | Woodland chest | Perrin |
| Sunmill | Split sack and grain by the wheat | 3 | Field chest | May |
| Rosehaven | A white ribbon and wild pink roses northwest of town | 8 | Grotto | Lark |
| Frostwatch | A red mitten on stacked blue stones to the northeast | 6 | Patrol chest | Mina |
| Tidefall | Shell chimes south of the market and a draft from the east | 9 | Grotto | Vela |
| Nightspire | Red stones leading southwest through the court | 3 | Watch supplies | Mara after The last watch |

Look for hares on the mail road, deer by the amber flowers and finches over spilled grain. At night, foxes visit the verges, owls hunt over the wheat and lantern moths gather among the roses. Watch the water off Mossport’s north bank for trout. The animals stay after the clues disappear.

</details>

![Field notes at phone width](notes.png)

## Reproducing the checks

Run `python3 tools/build.py` and `python3 tests/living_trails.py docs/living-trails` from the repository root with Playwright and Chromium installed. Omit the directory argument to skip screenshots.

The browser test opens the packaged game. It checks a new hero, closed roads, an older save with a claimed chest, and the seven wildlife sightings. It taps each first landmark at 390 × 844 and 844 × 390 with the two camera settings. It then starts at each town, follows the clues with game navigation, examines each one, and checks for changes to quest tracking, rewards and story progress. It opens the six outdoor chests and enters the two grottos. For the grotto reward check it sets the lamps lit and bats defeated. It checks return conversations, save import, the timing of Mara’s reveal, and the field notes layout at phone width.

These runs use a clear route with enemies disabled and known coordinates. The outstanding playtest needs a first-time player. Keep this guide out of sight, leave another quest selected, and record the first clue they notice, turns they miss, where they ask for help, and whether they reach each find. Use the [navigation log](../regional-stories.md#remaining-player-check) for those observations.

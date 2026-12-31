# The sound of home

## Continuity

Years ago the Demon Lord tried to keep sunrise over Nightspire forever. He feeds his dawn with the sounds that guide people home. Mother died holding the tower door while the last families escaped. She sealed away the stolen sounds, including her own last words. Mira walked the survivors out. Fern was one of the children. Mother had left Father a sealed letter before the watch.

The first morning a sound slips through the failing seal, a sun appears on her thirteen-year-old son's hand. Father promised to wait for that sign. The mark can loosen one binding at a time. Each release draws warmth from the boy's hand. It warms again with rest. At the tower he can spend the light itself to open the seal for good. This ends the mark, leaving his learned skills intact. The rain, the beavers and the lost bell have ordinary causes. The missing sounds are the first evidence of the curse.

## Knowledge and triggers

Each row adds to earlier knowledge. Other contacts retain their own local knowledge until the roads reopen. Father, Marin, Rowan, Mira, Fern, Una and Dorian are the seven road contacts. Kit carries the first news. Nobody knows the contents of Mother's last message before victory.

| Gate | Witness and new information | Live trigger and resulting state |
|---|---|---|
| Briarbrook | Father recognizes the sign. The boy knows Mother died, but has never read the letter. | Accept Father's letter. Keep the reward pending through Sunmill. |
| Beaver Pond | Kit can carry the post again. A family has lost the sound of its doorbell. | The water finishes receding. Find Marin. |
| Mossport | Marin needs a signal in fog. Mother's three strokes are cut inside the bell. | Return the harbor bell. The quarry crew opens the road. |
| Emberleaf | Rowan fears for the roots. The oak answers the three knocks with two. | Return the amber seed. The bridges open. |
| Sunmill | Mira knew Mother on the last watch. The seal is leaking sounds into living creatures. | Deliver the letter. Release four slimes. |
| Both reports | Father explains the promise and the family knock. Mira hears the missing bell and explains the cost. Neither assumes the other report is complete. | Return to each in either order. Both unlock Rosehaven. |
| Rosehaven | Fern remembers the evacuation. The Demon Lord speaks through the fountain. His theft silences it. | Meet Fern. Returning the shrine flame lifts the shadow and opens the pass. A prior clear resolves both in one visit. |
| Frostwatch | Una spots the tower door in the beacon beam. | Return the sunstone. The bridge crews can work. |
| Tidefall | Dorian knows the key opens the outer ward only. Father knows the knock will still work without magic. | Return the tide key. Optional visit home before victory. |
| Nightspire | The Demon Lord wants the last sound. The boy chooses to give up the mark. Mother left a recording in the seal. | Inspect the open castle at level 60. First campaign victory unlocks the memory before the loot panel. |
| Home | Fern hears the fountain. Father recognizes the knock. | Collect Fern's payment, walk home and choose a way to announce your return. |

## Playing the ending

The first eligible gate inspection unlocks the Demon Lord's offer. Victory unlocks Mother's answer even if the player reloads before the boss animation ends. Loot stays with the existing dungeon system. Fern alone pays her promise. After payment, selecting the journal entry points home. The player can keep adventuring at each step.

Father offers a knock or a call. The game saves that choice before playback. It remembers the first completed neighborhood project in road order and the most recent festival keepsake by festival day. Later changes to the town or calendar leave the ending intact. Both details have fallback lines. Credits lead to Memories or the open world. The victory and optional farewell each use their own condition. Players with older saves can replay the milestones their progress records without recreating payments.

[Dialogue and staging](../source/stories.js) · [Quest hand-ins](../source/quests.js) · [Road gates](../source/passages.js)

## Captures from the game

![The demon speaks from Rosehaven’s fountain](story/fountain.png)
![A mage returns to the kitchen](story/supper.png)

<details>
<summary>Nightspire ending spoiler and save fixture</summary>

![The last message](story/echo.png)

The [synthetic post-victory save](story/post-victory.json) comes from the phone test. It has a paid final quest, a mage, blue lights, a Firefly Night keepsake and the knock ending. It uses accelerated progress and does not represent a balanced playthrough. Inspect it in an isolated browser context, away from a player's saved game.

</details>

## Verification record

Chromium automation used the built standalone game. The phone sizes are emulated. Tests advance dialogue immediately, move between objectives directly and supply some quest items, clears and finishing blows.

| Test under `tests/` | Coverage |
|---|---|
| `homecoming.py` | Mage at 390×844 and Archer at 1280×720 view the scenes. Swordsman at 667×320 skips live scenes, reloads after victory and replays the archive. Both report orders, early shrine clear, level 59 rejection, level 60 entry, optional farewell, both greetings, project and festival fallbacks, saved choices, credits and unchanged replay state. |
| `stories.py`, `people.py` | Keyboard, touch, reduced motion, responsive layout, character art and replay. |
| `quests.py`, `passages.py` | All road gates, four item returns, reward position and timing, legacy payments, wrong NPC, 28 job directions and grouped receipts. |
| `story_contracts.py` | Real field kill and rune handlers for seven regions. Before and after acceptance for guardians and wards. Simulated dungeon clears. All 24 completion orders for four jobs per region, 168 cases in total. Also checked all 112 combinations of a story or road hand-in with zero to four local contract prizes, plus an older winner returning all four errands late. |
| `town_stories.py`, `neighbors.py`, `almanac.py` | All eight local stories, 17 objectives, both project conversation orders, keepsakes, four festivals and return visits. |
| `pacing_ledger.py`, `pacing_saves.py` | Existing rewards and save compatibility. Both save slots imported from the previous development build, e724107. |

The delayed-return test loads a synthetic winner from before road flags, with four items awaiting return and seven unclaimed guardian prizes. All 24 return orders passed. Each run also visits all eight local stories, checks journal instructions, reloads between reports and alternates which type of reward is claimed first. The test places the hero on the interaction points. The separate local story test checks the walking routes.

The tests below cover interrupted and overlapping objectives. Together these checks exercise the distinct quest transitions and payment orders. They do not enumerate every possible playthrough. Dialogue awaits the creator’s read-through. Reading speed and audio still need a check on a physical phone.

## Quest order audit and victory saves

A saved hero can return to Demon Castle after the first victory. The level 60 requirement still applies. The final quest, loot and credits have separate triggers.

| Save after the first clear | What the player can do | What survives a rematch |
|---|---|---|
| [Before Fern pays](story/saves/unpaid.json) | Leave the castle, gather loot, resume local tasks or report to Fern. Father reminds the player to see Fern first. | Fern keeps the original promise. The repeat fight cannot replace the amount. |
| [After Fern pays](story/saves/paid.json) | Collect other outstanding payments, visit Father or continue exploring. | The greeting stays available. No new promise or automatic credits. |
| [After homecoming](story/saves/home.json) | Continue from Briarbrook, revisit the castle or choose Memories for the ending and credits. | The saved greeting and original ending remain available. No automatic replay. |

Every boss clear has its own ordinary drops. Uncollected items move to the entrance. A first clear also has a one-time cache. A reload checks accepted contracts against saved kills, wards and dungeon clears, including a save made between the kill and the contract update. Existing offers keep their amounts. A missing story promise on an older hero is treated as paid. Recorded promises remain collectible from the proper giver, even past the original chapter.

The dialogue review covered both early reports, late letter and trial payments, the unpaid return from Nightspire, the family greeting, repeated conversations and local objectives. Mira can now settle an old trial without repeating it. Father gives current directions. The journal shows the next local step or the return contact. Lark recognizes an already recovered Rosehaven.

### Checks

- `tests/story_transitions.py` exercised 37 report sequences across chapters two through five. It checked the missing slime counter, an interrupted contract update and older victories with an outdated road index.
- Twelve accelerated first victories covered 75 interruptions. These pair 17 field steps and eight report or survivor stages with three times to finish the task, before payment, after payment or after supper. The test reloads during the victory transition and checks the same three rematch states. Some runs use a level 75 hero with a full potion pouch.
- The three example saves use test amounts and accelerated progression. They are for isolated browser tests. Keep personal saves separate.
- `tests/castle_rematch.py` loaded all three fixtures, collected the first stash and re-entered Demon Castle. In every case a second clear preserved the ending, promises and local progress, returned to the ordinary loot panel and left one new drop. Collecting it and reloading did not duplicate gold. The [silent repeat-clear recording](story/rematch.mp4) shows the scripted final hit, defeat animation, loot panel and exit after homecoming. The test skips traversal and most of the fight.
- The regression run included `quests.py`, `story_contracts.py`, `homecoming.py`, `town_stories.py`, `passages.py`, `pacing_ledger.py` and `pacing_saves.py` with both slots imported from e3b0e29. All passed in Chromium.

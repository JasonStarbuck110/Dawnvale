# 00 · Task tracker and decisions

[Roadmap](README.md) · [Playtest record](13-playtest-record.md)

## Four development passes

1. Combat and economy covers equipment, relics, elemental interactions, crafting and rewards.
2. World and immersion covers exploration, environmental stories, residents and visual consistency.
3. **Polish and optimization · in progress** covers mobile controls, animations, sound, performance and accessibility. See [f750415 · animation, mixer and performance checks](https://github.com/JasonStarbuck110/Dawnvale/blob/f750415e296fcbd9678b2f41b01f1729a734027f50e84e78c7a0055b6af12a74/docs/polish/README.md), [polish tasks](11-polish.md) and [QA-08](12-release.md). Next, address cold travel stalls and check performance, controls and audio on physical devices.
4. Release candidate covers full playthroughs, remaining bugs and version 1.0 preparation. Human feedback on challenge and enjoyment is still needed.

## Planning record

- [x] **PLAN-01** Compare the supplied Hidden Grottos roadmap with the playable repository. Baseline is main at `ad043ea`, following the seasons release. See the scope notes below.
- [x] **PLAN-02** Establish `deployment` from that live baseline and a separate `codex/roadmap` branch from `deployment`. The two pre-existing branches are unchanged by planning.
- [x] **PLAN-03** Write the remaining backlog, proposed content, dependencies, test criteria and completion procedure in this folder. No game task is credited for drafting a description.

**Combat and economy** · [59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md) · 252 weapon builds, 72 gear recipes, 20 radiant recipes and 350 merchant offers checked. Next measure campaign income, skill contribution and healing.

**Arena balance** · [0682a10 · arena guide and test results](https://github.com/JasonStarbuck110/Dawnvale/blob/0682a10cd17f3b2627e15ee45474f911b61a259da246087b22fe5ef480cb2d45/docs/arena/README.md) · All three classes completed 20 boss fights each through emulated touch controls. Review on physical devices and test interrupted fights next.

**Boss fights** · [eb1e89c · fight results and mobile previews](https://github.com/JasonStarbuck110/Dawnvale/blob/eb1e89c038a79e3d33464fe47001a859f9a579fc7ff0a112b7c6a0f284f180d9/docs/counterplay/README.md) · Guard breaks, arena interactions and victory reloads verified on development.

**Adventure pass** · [2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) on development. Files 02–07, 12 and 14 record what shipped to development and what remains. Main is unchanged.

**Current activity** — [Progression and difficulty](01-pacing.md) paused at [862c5c2](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md) on development. Four of nine parent tasks and six checks within open tasks are verified. Human timing, physical touch controls and difficulty review remain open. Main is unchanged.

**Regional work** — [08 · World](08-world.md) on [e724107](https://github.com/JasonStarbuck110/Dawnvale/blob/e724107a6996571d97e7321c3affbc95aee2738809912fa046c73de7d22a957a/docs/regional-stories.md). Ten of twelve parent tasks verified. The forest and town seam review and first-time navigation observation remain open.

**Story work** — [09 · Story](09-story.md) on [d45673a](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/docs/story.md#quest-order-audit-and-victory-saves). All ten parent tasks verified. Creator dialogue review remains open. [10 · Life after Nightspire](10-endgame.md) has all three required tasks verified on [be82e23](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/docs/after-nightspire.md). Five optional ideas remain open.

## Activity log

| Date | Build and owner | Tasks | Result and next check |
|---|---|---|---|
| 2026-12-31 | 237492c · lead, rewards, combat and saves | XP-01–04, DIF-01–02 | Froze the playable baseline. Captured accelerated opening, ledger, combat and save fixtures. Real-time observations remain open. |
| 2026-12-31 | [7fa15ae](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing.md) · saves | XP-04 complete | Both slots passed all 74 transitions, pending claims, rescue, hook and cap fixtures. No migration needed. |
| 2026-12-31 | [7fa15ae](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing.md#hydra-counterplay) · combat | DIF-01 and DIF-02 complete | 108 baseline fights and matched trials for the warning, Hydra health and combined game. All nine active Hydra trials dodged and won. |
| 2026-12-31 | [7fa15ae](https://github.com/JasonStarbuck110/Dawnvale/blob/7fa15ae72056780e6b414b0718f1db08b21fe95f48aa70382ae6f792faed6c20/docs/pacing.md#remaining-difficulty-risk) · lead and rewards | XP-01–03, XP-05–06, DIF-03 in progress | 27 paired runs and nine additional candidate runs met the simulated ten-minute range. Test Mage survival, restocking, physical controls and full campaign before release. |
| 2026-12-31 | [3c61210](https://github.com/JasonStarbuck110/Dawnvale/blob/3c612108f4b3f2cbc09c19790c4813a94386d95830456d45f5cee266d7564bb4/docs/recovery.md) · lead | XP-02a, XP-05a and DIF-03a complete | Verified status payouts, potion recovery and isolated Hydra trials. All 45 simulated openings reached level 3 at minute ten. Real-time sessions, physical touch tests and the full campaign remain open. |
| 2026-12-31 | [862c5c2](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md) · lead | XP-06, XP-03a, XP-05b and DIF-03b complete | Recorded all eight districts and 20 entrances per route. All six scripted campaigns reached the final report. Repetition and player difficulty need human review. |
| 2026-12-31 | 60e7365 · world | WR-01–12 started | Isolated the regional work on codex/regional-world alongside 02 and 03. |
| 2026-12-31 | [e724107](https://github.com/JasonStarbuck110/Dawnvale/blob/e724107a6996571d97e7321c3affbc95aee2738809912fa046c73de7d22a957a/docs/regional-stories.md) · world | WR-01–09, WR-10a, WR-11a and WR-12 complete | Eight stories and 17 field objectives. Verified 84 seasonal combinations, 88.3% pond retention and old saves. [Evidence](https://github.com/JasonStarbuck110/Dawnvale/blob/e724107a6996571d97e7321c3affbc95aee2738809912fa046c73de7d22a957a/docs/regional-stories.md) |
| 2026-12-31 | e724107 · story | ST-01–10 started | Isolated the campaign scenes on codex/homecoming. Check the two report orders and one-time payment before expanding the ending. |
| 2026-12-31 | [0a2c405](https://github.com/JasonStarbuck110/Dawnvale/blob/0a2c405dff6db1518d829cb90f303b778d12f9268167010962a72adcf7564436/docs/story.md) · story | ST-01–09 and ST-10a complete | Fourteen scenes, optional farewell, playable homecoming and credits. [Verification](https://github.com/JasonStarbuck110/Dawnvale/blob/0a2c405dff6db1518d829cb90f303b778d12f9268167010962a72adcf7564436/docs/story.md#verification-record) covers 168 contract orders, 112 mixed receipts, both save slots and three classes. |
| 2026-12-31 | [e3b0e29](https://github.com/JasonStarbuck110/Dawnvale/blob/e3b0e29af240feeb4f21defcd757fdeaa9d158c3c5f90e38f5408c2e91a5199c/docs/story.md#verification-record) · story | ST-10b complete | All 24 delayed return routes passed with seven pending guardian prizes, all eight local stories and an older winner. Game files unchanged from 0a2c405. |
| 2026-12-31 | e3b0e29 · story | ST-10c and END-01 started | Follow unfinished work across the first victory, Fern’s payment, homecoming and a return to the castle. |
| 2026-12-31 | [d45673a](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/docs/story.md#quest-order-audit-and-victory-saves) · story | ST-10c, ST-10 and END-01 complete | 37 report sequences, 75 interrupted objectives, three rematch states and seven regression suites passed. Checked dialogue and older saves. |
| 2026-12-31 | d45673a · postgame | END-02 and END-03 started | Work on codex/after-nightspire. Check returning families, road scenery, journal routes and level 75 rewards. |
| 2026-12-31 | [be82e23](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/docs/after-nightspire.md) · postgame | END-02 and END-03 complete | Checked road and town changes, family conversations, discovery tracking, level 75 receipts, purchases and rematches. Physical phone and economy playtests remain. |
| 2027-01-01 | 4c7694d · safeguards | SAFE-01–04, UX, WR-10–11 and expansion work started | Isolated on codex/safeguards. Preserve occupied slots, check imports and audit terrain. |
| 2027-01-01 | [Development record · 5ebc7cd](https://github.com/JasonStarbuck110/Dawnvale/blob/5ebc7cdf40608786271cdf110b9451ae5ccd6bfe82c362c2e2095cc879032b45/docs/safeguards/README.md) · safeguards | SAFE-01, SAFE-04, WR-10 and verified subtasks | Two-slot recovery, optional activities, two camera audits, controls and display. Integrated the Reed Rod from eb15015. Outstanding checks are listed in files 08, 10, 11, 12 and 14. |
| 2027-01-01 | 5ca5220 · adventure pass | EN, REL, ARM, DG, ECO and QA | Started on codex/adventure-pass. Check save compatibility, drops, attack timing and full fights. |
| 2027-01-01 | [2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · Codex | EL-04, REL-01–02, ARM-02 and ARM-04 complete. EN-06a, DG-21a, ECO-04a, EX-06a and QA-03a verified. | [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md). See the [747 combat attempts](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/fights.csv). Standing tactics remain strong. Verify complete campaigns, the intended dungeon interactions, physical devices and player experience before release. |
| 2027-01-01 | Codex · 2102e93 | DIF-03 and DG-01–24 | Started encounter tuning on codex/boss-counterplay. Compare stationary and active tactics, recheck earned gear and review arena escapes. |
| 2027-01-01 | [eb1e89c · fight results and mobile previews](https://github.com/JasonStarbuck110/Dawnvale/blob/eb1e89c038a79e3d33464fe47001a859f9a579fc7ff0a112b7c6a0f284f180d9/docs/counterplay/README.md) | DIF-03c, DG-21b, DG-23a, DG-24a | Verified 747 simulations, 380 individual warnings, four touch routes and 40 staged victory reloads. Main unchanged. |
| 2027-01-01 | Codex · eb1e89c | DIF-03, DG-01–24 | Started codex/arena-balance. Check guarded critical hits, finish arena mechanics, exercise overlapping hazards and touch controls. |
| 2027-01-01 | [0682a10 · arena guide and test results](https://github.com/JasonStarbuck110/Dawnvale/blob/0682a10cd17f3b2627e15ee45474f911b61a259da246087b22fe5ef480cb2d45/docs/arena/README.md) | DIF-03d, DG-21c, DG-22a, DG-23b, DG-24b | Published arena mechanics and Ricochet fix. Rechecked the ring cap from c7e7e42. |
| 2027-01-02 | Codex · f32fc2c | REL, ECO, ARM and EL | Started combat and economy on codex/combat-economy. Claude owns world and immersion. |
| 2027-01-02 | [59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md) | ARM-01, ECO-08 and related checks | Pushed to development with the secret merchant room preserved. World and immersion remain with Claude. |
| 2027-01-02 | Codex · 59b2928 | WR-11 | Started codex/living-trails. Check optional route continuity, local responses and physical clues in both cameras. |
| 2027-01-02 | [bf38288 · trail tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/bf38288873dbcc598efc51e336778c56497460cdd35fb60fac6a75a709249a10/docs/living-trails/README.md) | WR-11c, WR-11d | Verified 64 clues, eight treasure routes, field notes, local memories and seven wildlife sightings. Uncoached player observations are still open. |
| 2027-01-02 | Codex · bf38288 | UX-02, UX-04, UX-05 | Started codex/combat-readability. Check field and keeper inspection, warning visibility, effect expiry and mobile layouts. |
| 2027-01-02 | [5d65fe1 · encounter and control checks](https://github.com/JasonStarbuck110/Dawnvale/blob/5d65fe13486fb9bf19fb2bf7e592cb902815cb79b0d67cfea0c6a1c7bfeb2959/docs/combat-readability/README.md) | UX-02b, UX-03b, UX-04b, UX-05b | Verified field, keeper and dungeon combat notes. Corrected second-finger casting, pause timing and warning contrast. |
| 2027-01-02 | Codex · 5d65fe1 | Phase 3 · QA-08, SND-01, UX-05, ART-01 | Started codex/polish-performance. Measure frame costs and review animation, sound, mobile controls and accessibility. |
| 2027-01-02 | [f750415 · animation, mixer and performance checks](https://github.com/JasonStarbuck110/Dawnvale/blob/f750415e296fcbd9678b2f41b01f1729a734027f50e84e78c7a0055b6af12a74/docs/polish/README.md) | UX-04c, UX-05c, ART-01b, SND-01b, QA-08a | Verified walk timing, plant rendering, cooldowns and mixer controls. Measured 42 arrivals. Leave device testing and cold travel open. |

## Where changes go

The canonical checklist is [deployment/roadmap](https://github.com/JasonStarbuck110/Dawnvale/tree/deployment/roadmap). Stage planning edits on `codex/roadmap` and bring completed documentation back to `deployment`. That branch name does not change the Pages publishing source. Keep the existing game workflow on `development` and merge finished releases into `main`. A roadmap update alone never triggers implementation.

## How to mark work done

1. On starting authorized work, list the ID, owner, build and next check in the activity log. Leave the checkbox open while designing, coding, testing or blocked.
2. Verify the task’s acceptance criteria on the stated build. Attach a test result, comparison, save fixture or review record. Name real devices when required. Track partial progress by adding child tasks if useful.
3. In the same documentation update, change only the verified task from `- [ ]` to `- [x]` and append a dated log entry with the game commit and evidence link. Sync the roadmap to deployment. Never count writing a plan, implementing without testing, or deferring a task as finishing it.
4. If a regression reopens work, uncheck the same ID and append a reason. Keep completed history. Do not renumber IDs. Record added, deferred or removed scope explicitly.

| Date | Task | Owner | State | Build or change | Evidence or next check |
|---|---|---|---|---|---|
| 2027-01-02 | UX-04c, UX-05c, ART-01b, SND-01b, QA-08a | Codex | Child tasks verified | [f750415 · animation, mixer and performance checks](https://github.com/JasonStarbuck110/Dawnvale/blob/f750415e296fcbd9678b2f41b01f1729a734027f50e84e78c7a0055b6af12a74/docs/polish/README.md) | Chromium, emulated touch and synthetic refresh rates. Cold town arrivals took up to 212 ms. |
| 2027-01-02 | UX-02b, UX-03b, UX-04b, UX-05b | Codex | Child tasks verified | [5d65fe1 · encounter and control checks](https://github.com/JasonStarbuck110/Dawnvale/blob/5d65fe13486fb9bf19fb2bf7e592cb902815cb79b0d67cfea0c6a1c7bfeb2959/docs/combat-readability/README.md) | Chromium desktop and emulated touch checks passed. Real devices and other engines remain open. |
| 2027-01-02 | WR-11c, WR-11d | Codex | Child tasks verified | [bf38288 · trail tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/bf38288873dbcc598efc51e336778c56497460cdd35fb60fac6a75a709249a10/docs/living-trails/README.md) | Browser navigation and save checks passed. WR-11b still needs a first-time player. |
| 2027-01-02 | ARM-01, ARM-06a, EL-07a, REL-03a–06a, ECO-02a, ECO-04b, ECO-05a, ECO-08 | Codex | Verified | [59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md) | Browser simulations, recipe tests and price tables. Physical devices and fresh campaign runs remain open. |
| 2027-01-01 | DIF-03d, DG-21c, DG-22a, DG-23b, DG-24b | Codex | Child tasks verified | [0682a10 · arena guide and test results](https://github.com/JasonStarbuck110/Dawnvale/blob/0682a10cd17f3b2627e15ee45474f911b61a259da246087b22fe5ef480cb2d45/docs/arena/README.md) | 858 simulations, 60 emulated touch fights and 216 stacked scenarios. Physical checks remain open. |
| 2027-01-01 | DIF-03c, DG-21b, DG-23a, DG-24a | Codex | Child tasks verified | [eb1e89c · fight results and mobile previews](https://github.com/JasonStarbuck110/Dawnvale/blob/eb1e89c038a79e3d33464fe47001a859f9a579fc7ff0a112b7c6a0f284f180d9/docs/counterplay/README.md) | Next check ranged balance and overlapping hazards on a phone. |
| 2026-12-31 | [01 · Progression](01-pacing.md) | Lead | Awaiting playtests | [862c5c2](https://github.com/JasonStarbuck110/Dawnvale/blob/862c5c217c2d606eb1d0faece34232c141ff2104159517e88f85fc573ef855ea/docs/campaign.md) | Observe new and returning players on desktop and physical touch devices. Check combat escapes, Refill discovery and late repeat pressure. |
| 2026-12-31 | [08 · World](08-world.md) | World | In review | [e724107](https://github.com/JasonStarbuck110/Dawnvale/blob/e724107a6996571d97e7321c3affbc95aee2738809912fa046c73de7d22a957a/docs/regional-stories.md) | Check forest and town seams and observe a first-time player following an optional clue without an arrow. |
| 2026-12-31 | [09 · Story](09-story.md) | Story | Verified | [d45673a](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/docs/story.md#quest-order-audit-and-victory-saves) | Creator read-through and physical phone check remain open. |
| 2027-01-01 | [08](08-world.md), [10](10-endgame.md), [11](11-polish.md), [12](12-release.md), [14](14-life-on-the-road.md) | Safeguards | Development verified in part | [Development record · 5ebc7cd](https://github.com/JasonStarbuck110/Dawnvale/blob/5ebc7cdf40608786271cdf110b9451ae5ccd6bfe82c362c2e2095cc879032b45/docs/safeguards/README.md) | Real devices, blind navigation, candidate QA and full neutral clears remain open. |
| 2026-12-31 | [10 · Life after Nightspire](10-endgame.md) | Postgame | Core verified | [be82e23](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/docs/after-nightspire.md) | Check the new journal on a phone and review spending during ordinary play. Leave EX-01–05 open. |
| 2026-12-30 | EN-01 (groundwork) | Claude | Open, in design | `claude/elements` | [Enemy map](03a-enemies-mapping.md). Access order and guardian regions still to verify. |
| 2027-01-01 | ARM-03, ARM-04 | Claude (first three weapons), Green Leaf (remaining six weapons, twelve techniques) | Open, implemented, needs playtest | `development` · `source/namedweapons.js`, `source/techniques.js` | `tests/named-weapons.py` and `tests/adventure.py` pass on 2102e93. Still to check on a device: in-hand art in every direction and while moving, cave rooms with named weapons, timings recorded from real fights. |
| 2026-12-31 | ARM-01 (estimates), ARM-02 (groundwork) | Claude | Open, in design | `development` | [Weapons audit](05a-weapons-audit.md). Figures are estimates from constants, not recorded fights. Three open decisions listed. |
| 2026-12-31 | ECO-01, ECO-03 (groundwork) | Claude | Open, in design | `development` | [Economy ledger](07a-economy-ledger.md). Eight flags, including a purchasable rank-3 ring. Income figures estimated. |
| 2026-12-31 | REL-01 (groundwork) | Claude design, Green Leaf build | Open, implemented, needs playtest | `development` · `source/trinkets.js`, `source/heirlooms.js` | `node tests/trinkets.js` and `tests/adventure.py` pass on 2102e93. Third slot and materials exist in the build; the drop rates and upgrade costs still need the ECO-03 price check. |
| 2026-12-31 | EL-03, EL-04, EL-05, EL-06, EL-07 (partial) | Claude | Open, implemented, needs playtest | `development` · `source/elements.js` | Spell, basic and enemy hits use affinity; Ward and Basic choices in the hero panel; ▲/▼ cues and remembered matchups. `tests/elements.py` and `node tests/affinity.js` pass. Also: cave-room basics use affinity, and a Matchups page in the quest journal shows only discovered pairings. The first hit on a typed foe names its element and counter once (the first slimes are Water). Not done: a dedicated Briarbrook encounter, an inspection icon, unlock gating, touch and reduced-motion review. |
| 2026-12-30 | EL-01, EL-02 (groundwork), EL-07 (partial) | Claude | Open, in design | `claude/elements` · `source/affinity.js`, `tests/affinity.js` (not in build) | [Design notes](02a-elements-design.md). `node tests/affinity.js` passes 256 matrix cells. Five open decisions listed there. |

## Scope notes

| Established in the current game | Remaining verification or expansion |
|---|---|
| Three classes, nine permanent paths, five quick slots, level cap 75 | Keep saved choices and path access. Verify the new economy, new patterns and neutral clears. |
| Three weapon styles per class, two worn relic slots, materials and crafting | Add identity and tradeoffs without invalidating tiers, duplicate handling or upgrade ranks. |
| Real-time combat, damage over time, status effects and spell visuals | Define enduring elemental strengths and weaknesses and apply them consistently to all attack paths. |
| 20 dungeons, room traits, rare drops, themed bosses, 28 contracts, seven guardians | Verify full fights, repeat rewards, progression, enemy tactics and class balance without assisted kills. |
| Connected terrain, grottos, roads, settlement gates, day/night, festivals, wildlife and local recovery | Preserve routes and save IDs. Add regional moments and lasting consequences. |
| Fourteen story scenes, family homecoming, Memories, credits, the blue post and victory journal on development | Creator dialogue review and postgame playtests remain open. |
| Touch controls, browser and offline builds, legacy saves, regression suites | Verify both save slots on fresh builds and physical devices. Historical accelerated clears do not establish human playtime. |

## Decision log

| Topic | State | Rule for the next pass |
|---|---|---|
| Scope and branching | Requested | Roadmap edits go through codex/roadmap to deployment. Authorized game work goes to development. Keep unfinished builds off main. |
| Difficulty | Requested | Address the reported level 10 in about ten minutes. Use the earlier level 3 maximum as the opening benchmark. Do not impose a timer. |
| Combat depth | Proposed | Seven affinities plus neutral, seven common/rare pairs, three new relic types sharing one slot, nine named weapons and twelve new player techniques. Pilot before rollout. |
| Campaign length | Open | Measure time to every town and level 60 before choosing a total duration. Record observed and desired times separately. |
| Optional content | Proposed | Separate the five EX tasks from the 1.0 release decision. |

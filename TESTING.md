# Walking, audio and performance

Run `python3 tools/build.py` followed by `python3 tests/polish.py` and `python3 tests/sound.py`. Run `python3 tests/frame_cost.py` and `python3 tests/travel_cost.py` separately on an idle machine. The [measurement notes](docs/polish/README.md) describe the test scenes, output, comparison build and remaining device checks.

# Combat and controls

Run `python3 tools/build.py`, then `python3 tests/combat_notes.py`, `python3 tests/stick.py` and `python3 tests/rewards.py`. See the [coverage and screenshots](docs/combat-readability/README.md).

# After Nightspire

Build with `python3 tools/build.py` and run `python3 tests/after_nightspire.py`. An optional output directory saves the journal and gate captures. Use `python3 tests/castle_rematch.py` for all three rematch saves. Its optional argument is an MP4 file path. See [postgame coverage](docs/after-nightspire.md#verification).

# The sound of home

Build with `python3 tools/build.py`. Run `python3 tests/homecoming.py` with an optional output directory for captures and a synthetic save. Run `python3 tests/story_contracts.py` for guardian, patrol, ward and grouped contract checks. See [story triggers and coverage](docs/story.md) for companion tests.

Run `python3 tests/story_transitions.py` for interrupted quests. Pass a new directory to export the three test saves. Run `python3 tests/castle_rematch.py` to replay the checked-in saves in an isolated browser. An optional MP4 output path records the last rematch with FFmpeg. See [victory states](docs/story.md#quest-order-audit-and-victory-saves).

# Local stories

Run `python3 tests/living_trails.py` for the [optional trails and field notes](docs/living-trails/README.md). Pass an existing output folder to regenerate the two screenshots.

Run `python3 tests/town_stories.py`, `python3 tests/town_routes.py` and `python3 tests/town_views.py` after building. For the paired screenshots, pass an output folder to the last command. See the [results and remaining player checks](docs/regional-stories.md).

# Campaign pacing

Run the [campaign checks](docs/campaign.md#reproduction-and-evidence) for opening, campaign and isolated boss comparisons. Use the same training lead on both builds. Keep human timing and device observations separate from scripted runs.

# Mage survival and resupply

Run `python3 tests/recovery.py` after building. It checks casting, burn strength and duration, poison and burn XP, ingredient costs, healing cooldowns, touch and keyboard shortcuts, and walking to the shops. Use `python3 tests/gap_attacks.py` for bank targeting after knockback. See the [recovery report](docs/recovery.md) for the opening comparisons and level-one Hydra trials.

# Opening progression

See [the pacing report](docs/pacing.md) for routes, evidence, exceptions and replay commands. Run the focused checks after building with `python3 tools/build.py`. The opening tests use Python Playwright and Chromium. Use `--check` on the candidate to flag unfinished runs or any ten-minute result outside levels 2–3. The automated clock does not measure human playtime.

# Town calendar

Run `python3 tests/almanac.py` after building. It checks migration and save isolation, the paused clock, a full year of festivals, shared memories, one action per date, travel restrictions on resting, both recovery steps in all seven towns, day and night shifts, wildlife sightings and touch controls at 390 × 844 and 844 × 390. Compare [the four celebrations](docs/seasons.png) and check the lamps at dusk.

# Neighbors

Run `python3 tests/neighbors.py` on the rebuilt game. It checks the walking lanes, both conversation orders, all seven projects, animals, returning letters, the family message, save isolation and touch navigation. Also run `tests/people.py`, `tests/quests.py` and `tests/passages.py` with Python to check sprite frames, quest interactions and road access.

# Landmarks

Run `python3 tests/landmarks.py` after building. It checks the six interaction points, solid foundations, clear archways and dry pier connections. It also tests both camera modes, save data, closed roads, tracking, map tabs and touch actions in Chromium.

# Road progression

Run `python3 tests/passages.py` after building. It tests all eight travel stages, walking and water boundaries, bridge repairs, town order, quest targets, the Hydra drop, the trip back to Father, opening the dam, the drained pond (wadeable on both sides, at least 85% of the main flood retained, dry road across the bend), the shrine report, four errands, returning to Father after the slime trial, enemy levels, castle requirements, old saves and the map’s touch controls. The test uses direct positioning and simulated boss defeats for quest transitions. It checks each stage on a 24-unit grid with ordinary water treated as traversable. For the flooded meadow and western ford it also searches an 8-unit grid with diagonal movement, a full breath at every shallow and a four-step safety margin. Movement tests cover the east bank, direct and tap swimming, dodge and boat restrictions, mid-swim saves and returning to dry land.

The test compares rendered tree positions and collision boxes before, during and after drainage and on a return visit after reloading. It also checks the artwork at all twelve overland crossings, the distance from trader patrols, the Mossport banner and the removal of each blockage. Compare the [closed and open roads](docs/passages.png) to check the visuals.

Terrain and subsystem tests that need the whole map set the travel stage explicitly. The geography test then verifies every destination using the game's collision solver.

# Cloudperch and Frostwatch

Run `python3 tests/settlements.py` after building. It walks both bridges in both directions, checks the lake and pier, visits all three houses, rests at the inn, reloads the discovery and tests access to Frostwatch’s plaza and Una.

# Mouse cursor

Run `python3 tests/cursor.py` to check pointer images and hotspots, click accuracy in both cameras, the map drag cursor, dungeon controls, and persistence across reloads. Pass an existing output directory for previews. Headless screenshots omit native pointers, so the preview places the computed cursor PNG at its declared hotspot. The test removes the preview before checking input. The touch-only check lives in `tests/play.py`.

# Rivers, entrances and reward controls

- Run `python3 tests/rivers.py` to compare the riverbanks across terrain boundaries and check roads, bridges, piers, islands, the sewer outfall and water travel. Pass an output directory for six landscape screenshots.
- Run `python3 tests/entrances.py` for the south stair, tap navigation, sewer discovery, dungeon entry and reload in both camera modes. It also checks the terrain at each new doorway and the landing and interaction prompt at all 20 dungeons.
- Run `python3 tests/rewards.py` to check keeper and boss dialogs with and without loot on nine screen sizes, including 1917 × 876 and its equivalent at 125% zoom. Pass an existing directory for screenshots.

# Sewer water and terrain edges

Run `python3 tests/terrain_art.py` to check the flood and drain cycle in four sewer layouts, collision over gaps, cliff corners, stair rendering across tile boundaries and all 19 town exits. Pass an existing output directory to save `surge.png`, `corners.png` and `exits.png` for visual inspection.

# Overworld contours

Run `python3 tests/country.py` for forest collision, bay water, a projection round trip across each raised cell, both directions of every new staircase, blocked faces, and atlas zoom. Pass an existing directory for a map screenshot. Run `python3 tests/play.py path/to/previous/Dawnvale.html` to check save migration, six touch layouts, the projected grotto entrances and combat across tiers.

# High roads and lakes

Run `python3 tests/relief.py` to check height projection, stair and dock access, tap movement in both camera modes, blocked attacks, pathfinding around a cliff, and all four errand gates through reload. Pass an output directory to capture four field screenshots. Run `python3 tests/geography.py` to check the main roads and destinations, then `python3 tests/grotto-and-routes.py` for route timings and cave rescue.

# NPC sprites

Run `python3 tests/people.py` to check sprite frames, portrait matching, all road traders, indoor hosts and resident interactions in both cameras. Pass an existing directory to export a labeled sheet of the cast. Run `tests/stories.py`, `tests/quests.py` and `tests/market.py` with Python for the related story, dialogue and shop flows.

# Story scenes

Run `python3 tests/stories.py` to test both scenes, one-time triggers, skips, replay, keyboard and touch controls, reduced motion and quest state. Pass an existing output directory to save sample frames for three layouts and classes. The two scenes can also be replayed under **Menu → Memories** after speaking to Mira.

# Animated title and sound

Run `python3 tests/sound.py` with Chromium or `python3 tests/sound.py chromium firefox webkit` with all three Playwright engines installed. Firefox needs a working audio output, which can be a virtual sink on a headless machine.

Chromium checks autoplay and a simulated gesture restriction on a real audio context. Both paths must produce a signal from a single looping source. The suite checks both orientations, reduced motion, first interaction, a live Web Audio signal, mute, saved sliders, all 25 music tracks and 63 effects, regional transitions, music previews, all 20 dungeon entrances, the five exploration themes, boss fights and the return to exploration, pause, hotkeys and startup without Web Audio. Test actual speaker balance and device mute switches separately.

Run `python3 tests/foley.py` to check attack cues across three classes and nine paths, all 63 ability definitions, cooldowns, missed casts, Meteor timing, 20 field and 80 dungeon enemies, the crowd sound limit, footstep materials, boats and blocked movement.

# Offline startup

Run `python3 tests/offline.py` after building. Use `python3 tests/offline.py firefox chromium` to include Playwright Firefox. The loopback server simulates ten-minute browser caching, stalled and interrupted downloads, a server error and offline mode. It deploys a new release during play and checks that a player can load the update from the title screen after going offline. Each game route must restore the same character. The suite also checks the release digest, unrelated caches and a missing page.

# Hero animations

Run `python3 tests/hero_effects.py` after building. Pass `docs` to capture the [level-up and defeat frames](docs/hero-effects.png). Chromium checks lethal hits from field enemies, casters, guardians, cave bats and dungeon projectiles. It checks XP rounding, empty bars, single deductions across rescue and page exit, voluntary dungeon exits, input, pickups and delayed attacks, plus the gold text’s timing, movement and opacity in both camera modes and indoor scenes.

# Shops and wandering traders

Run `python3 tests/market.py` after building. Pass `docs` as the output folder to refresh both shop screenshots. Chromium compares stock at every counter and cart, checks square cards and touch controls across nine viewport sizes, and exercises purchases, healing, saving, capacity, selling across 80 dungeon stacks, gear limits and merchant proximity.

# Dungeon mechanics

Run `python3 tests/traits.py` after building. Chromium exercises each mechanic with controlled positions and room clocks. Checks include warning windows, damage, movement, spent blessings after reloads, portal taps, pause, site placement, safe rooms and the Demon Lord’s second phase. Pass `docs` as the output folder to update the [visual guide](docs/traits.png).

# Basic attacks

Run `python3 tests/gap_attacks.py` to test all three classes across sewer channels, raised walkways, dungeon and outdoor pits, and solid cover. The test checks spell impacts, free attacks, range, movement and pickup restrictions, and tapping a target on the far bank after reloading a save.

Run `python3 tests/free_attack.py` after building. Chromium checks the three classes and nine paths with distant and nearby enemies, empty rooms, walls, cooldowns, pause and victory locks. It also checks keyboard taps and holds, mobile attack taps and indoor interactions.

# Mobile movement

Run `python3 tests/stick.py` after building. Chromium emulates touch input at six viewport sizes. The checks cover drags beyond the rim, loss of pointer capture, browser height changes, two-finger combat, pause, blur, cancellation, and walking through a dungeon door. Attack tests cover missing capture notifications, off-button release, touch fallback, interrupted holds, simultaneous steering, mouse and Space release, and cancelling dungeon auto-attacks. Physical device edge gestures require separate testing.

# Character and dungeon checks

- Run `python3 tests/hero.py` to check touch controls for path confirmation, switching weapons, the Whisker Ring recipe and reloads. It also renders 2,457 poses, exercises 20 field and 80 dungeon death effects and checks the level animation.
- Run `python3 tests/rooms.py` to check all 20 dungeons across six seeded visits, verify door and spawn routes, match raised floors to collision boxes, test spike damage and warnings, navigate a sewer bend by touch and light both braziers across reloads. Both scripts accept an optional directory for sample images. A second argument to the room check can point to the previous HTML release for save compatibility checks. Use `python3 tests/rooms.py docs` to refresh the [room sampler](docs/rooms.png).

# Ground loot

Run `python3 tests/drops.py` after building. An optional directory argument saves mobile screenshots. These Chromium checks cover automatic pickup while walking or standing still, touch navigation, all 80 dungeon material sprites, workshop art, pickup animation cleanup, an obstructing wall, full potion capacity, save persistence, grouped pickup, equipment and relic rolls, guardian drops, the victory screen, all 20 dungeon entrances and grotto loot. They use controlled drops and accelerated kills. `python3 tests/keepers.py` also checks pickup and tunnel use at all eight north exits.

# Quest rewards

Run `python3 tests/quests.py` after building. The Chromium checks cover story turn-ins, all four errands, 28 regional contracts, incorrect NPCs, grouped payments, save compatibility and reward animation at four screen sizes. Pass an existing directory to capture screenshots. Tests simulate travel and selected objectives, including the last hit on the Demon Lord.

# Combat and sprite checks

Run `python3 tests/impact.py` after building. It checks 600 sprite combinations across the 20 overworld enemy types, five scales, both directions and three poses. It also checks attack distances, recoil, collision, spell impacts, effect cleanup and three different victory panels. Supply an existing output directory as the first argument to save sampled frames.

Boss checks use an accelerated finishing hit. These tests cover the reward and animation sequence. Full difficulty balance and physical phone performance still need playtesting.

# Unified release checks

Rebuild with `python3 tools/build.py`. Use Python with Playwright and Chromium available on PATH, or Playwright’s installed Chromium. All tests run against local files using a disposable browser profile.

- `python3 tests/unified.py` checks identical builds at the site root and direct game URL, the legacy exploration link, two save slots, journal tracking, a full touch puzzle, guard fights and the keeper menu. Pass the prior main and Exploration HTML files as two arguments to generate saves in the original engines.
- `python3 tests/keepers.py` checks all eight puzzles, keeper reloads, finishing hits, tunnels, cliff drops, pit recovery, swimming, rescue and boats. It reduces each keeper to one HP for the final hit.
- `python3 tests/grotto-and-routes.py` checks lanterns, hidden nooks, 715 walks, 300 route searches and defeat recovery. Long routes run over multiple frames. Timings measure the longest slice per search.
- `python3 tests/geography.py` checks the connected map, dungeon discovery, stairs, gates, wards, camps and treasure flags.
- `python3 tests/play.py` checks six viewport sizes and three classes. Supply the previous main HTML file as an optional argument to check a legacy Archer save.

Physical device performance, full campaign balance and complete fights still need human playtesting. The notes below describe prior releases.

# Cave Routes addendum
Run `python3 tests/grotto-and-routes.py` and `python3 tests/geography.py` (Playwright with Chromium). Results for this release: grotto rooms 8/8, 715 in-room paths with none stuck, 300 sample routes averaging 0.6 ms; geography suite passed. Earlier logs below describe earlier builds.

# Highlands verification

These checks ran in headless Chromium with the packaged game code. The current logs are routes.log, play.log and texture.log in tests/logs. Other logs came from the uploaded archive.

- Run `python tests/geography.py` for the connected routes check. It traces a conservative 24-unit grid back to Briarbrook with the movement collision solver and uses the game's pathfinder for local approaches. All 20 gates, 14 outposts, 24 wards, seven towns and 33 reward locations passed. The test opened all 33 rewards and checked the eight grotto payouts again after reload. All 249 stairs, 48 rear passages, 177 road and gate trail segments and 297 enemy spawn positions passed.
- Run `python tests/play.py` for simulated touch entry, chest opening, return and map checks at 390×844, 844×390, 320×568, 667×375, 768×1024 and 1366×768. The test also exercises each class near a cliff. Pass the old Mountain Passes HTML as an argument to include the legacy save test. An Archer save retained progress, items, gear, loot IDs and hotbar assignments.
- Run `python tests/texture.py` for deterministic terrain. Eight regional tiles re-rendered identically after cache eviction. All 320,000 patch samples matched when computed separately and in larger regions.

These tests require Python with Playwright and Chromium. Adjust the executable path in the scripts for other installations. The checks do not establish physical iOS or Android performance, visual quality at every point, a complete campaign, or every weapon and encounter combination. Fresh chunk generation may cause a brief pause on slower hardware.

## Historical Arsenal results

These older results are from the Arsenal build. The test harness runs the game's JavaScript in a simulated DOM with native Canvas; movement, combat, state updates, XP, loot, equipment and dungeon generation use real engine code. It accelerates time and automates targeting, stat allocation, skill learning, crafting, potion use, and simulated purchases. It does not measure a human playthrough's duration.

## Campaign results

The earlier Frontier build required 66, 67 and 66 clears in the corresponding baseline simulations. All six updated runs defeated the level-65 Demon Lord and finished at level 63 without changing the existing 20 dungeon locations or their recommended levels.

| Class/path | Simulation | Dungeon clears | Final level | Gold | Potions |
|---|---|---:|---:|---:|---:|
| Fire Mage | Basic attacks, original seed | 22 | 63 | 603 | 1 |
| Knight | Basic attacks, original seed | 22 | 63 | 544 | 5 |
| Sharpshooter | Basic attacks, original seed | 22 | 63 | 993 | 17 |
| Water Mage | Active abilities + contract acceptance, new seed | 22 | 63 | 1009 | 20 |
| Paladin | Active abilities + contract acceptance, new seed | 22 | 63 | 974 | 21 |
| Rogue | Active abilities + contract acceptance, new seed | 22 | 63 | 1058 | 20 |

The active-ability runs cast available combat abilities and guard/heal when appropriate. They accepted unlocked regional contracts from visited settlements, but did not deliberately complete every optional hunt, ruin or guardian quest. A player who completes more optional content may require fewer repeat clears. The five-slot assignments themselves were checked separately.

## Functional and responsive checks

89 assertions passed, including:
- The five default slots, empty slots, ability swapping, number-key activation, cooldown gating and saved custom loadouts.
- Old save migration, including absence of the new hotbar/expedition/style fields.
- Unlock and assignment of all nine specializations' final techniques; activation and effect of each ultimate.
- Dodge movement and brief immunity; shared potion cooldown, carry cap, and preservation of legacy over-cap stock; class guard and Water healing.
- Weapon style costs, unlocks, damage and attack speed.
- Hunt acceptance, actionable tracking, completion based on field kills, accessible ward points, correct and wrong rune sequences, one-time guardian rewards, and reload persistence.
- Viable field hunt populations for all seven regions; guardian warning telegraphs; a Clockwork Vault trap warning.
- Dungeon canvas rendering at 320×568, 390×844, 768×1024, 667×375, 844×390 and 1366×768.
- Level 59 entry rejection at Demon Castle; level 65 Demon Lord generation.

New hotbar controls use at least 44px touch targets and separate the bottom-center row from the joystick/attack controls in portrait layouts. Hotbar assignment uses a scrollable dialog and does not require dragging or right-clicking.

## Reproduce

Node 24 and @napi-rs/canvas 0.1.100 were used. From the tests folder, run npm install, then npm run check, npm run mage, npm run swordsman, or npm run archer. For an active-ability run on macOS/Linux:

    ACTIVE=1 CONTRACTS=1 PATHIDX=1 SEED=314 node advanced.cjs 0

In PowerShell set environment variables with $env:ACTIVE='1', $env:CONTRACTS='1', $env:PATHIDX='1', $env:SEED='314', then run node advanced.cjs 0. Paths use indices 0, 1, 2; class indices 0, 1, 2 mean Mage, Swordsman, Archer.

Raw logs are in tests/logs. campaign.cjs is the original automation body consumed by advanced.cjs; use advanced.cjs to run the simulated environment rather than executing campaign.cjs directly.

## Remaining work

A normal interactive browser was not available in this workspace, so CSS geometry was designed for standard mobile sizes and canvas rendering was tested with simulated viewports. Actual interactive browser layout and physical touch-device testing remain unverified, as do real-time manual pacing and independent human difficulty. Terrain and existing dungeon art were preserved; no full-world visual inspection was performed. Separate potion tiers, substantially expanded regional narrative scenes, and bespoke postgame dungeons remain future work.

## Pixel-art interface revision

The revision retains the balance and save logic from Adventurer's Arsenal. New UI styling uses the existing Dawnvale pixel font, square enamel frames, purple/slate panels, and gold borders. The new 20×20 sprite painter creates distinct iconography for all 33 active class and specialization spells, plus dodge, empty slots, settings, weapon styles, contract types and runes. The potion keeps its original game sprite. Icon_Preview.png is an actual rendered sprite atlas (not a live browser screenshot).

The expanded verification passed **105 assertions**: the original 89 plus 16 new UI checks, including distinct spell PNGs across all nine specializations, accessible slot numbering, assignment panel markup, weapon and regional job cards, contract progress indicators, and rune controls. All three baseline full campaigns were rerun on the polished HTML. Each again defeated the boss at level 63 in 22 dungeon clears, with identical final gold and potion counts to the baseline table above. The existing six simulated viewport canvas checks passed again. CSS placement and physical touch-device appearance still require native browser/device inspection.

## Storm & Wilds additions
- `tools/foetest.py` / `foesheet.py` — roster spawn counts and sprite sheet.
- `tools/walktest.py` — footprints. `tools/hiddentest.py` — hidden gates and atlas.
- `tools/sitetest.py`, `tools/colltest.py` — set pieces render and collide; bridges are crossable.
- `tools/delvetest.py` — casts every spell inside a dungeon. `tools/icons.py` — spell icon sheet.
- `tests/routes.js` now checks gates are hidden until discovered, then reachable once found.
- `tests/elements.py` and `node tests/affinity.js` check the elemental damage matrix in the game and in the rules module.

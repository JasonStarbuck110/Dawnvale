# Saves, accessibility and optional adventures

The [player guide](../../Guide.md) covers the controls and unlocks. This record covers the development build with release ID `0d28f7286cc486a1`. The HTML entry points have SHA-256 `c014d0ca7f53ac4e90e042343fb8ecd890e132c459b597a159cabb8724c6ab89`. Two successive builds produced identical HTML and worker bytes.

## Save compatibility

Storage is local to the browser profile and origin. Opening another site, port, profile or local file can produce a different save list. To transfer progress, export the hero first. Keep the file until the transferred character has loaded. Export before downgrading. An older game may ignore new records or read an Echo as its original dungeon.

The two primary keys remain `dawnvale1` and `dawnvale-exploration1`. A normal write checks the last observed value before saving. A stale tab stops saving and can still export. This is a stale-write check, with no exclusive lock across processes. An earlier valid save is copied to `.auto` on the first changed write and at most once per minute thereafter. Confirmed replacement snapshots the exact previous bytes in `.prior` before committing the new hero. The previous copy rotates on the next replacement. An unreadable copy can be downloaded. Insufficient space can prevent a save. Export the active session if warned.

Exports use a Dawnvale format 1 envelope with a hero object. Imports accept that envelope or a raw supported save up to 1 MiB. Preview, cancel and invalid input leave both heroes alone. Validation checks IDs and ranges before migration. Initialization runs with writes suppressed before a confirmed replacement. All changes use the game's existing loading path. Save files should be treated as personal data.

- Version 2 keeps the current map. Older map versions relocate to a safe visited town. The existing pre-frontier migration caps excess XP just below the current threshold. Earlier unspecialized characters receive their skill points back. Gear IDs persist and absent owned items are restored to the bag. Use the previous copy or exported original to recover pre-migration values.
- Class and path numbers keep their original order. The five quick slots use the ability keys in spells.js. Affinity names are the eight entries in affinity.js. Absent infusion follows the chosen path and absent ward stays neutral.
- Equipment uses tiers 0–12. A named weapon must match its owner class and the equipped ID must be in the owned list. The Reed Rod from eb15015 remains available to Mages. New Game Plus carries regular styles only. Relics and normal dungeons retain IDs 0–19. Keeper IDs are 20–27. Echoes retain the original gate ID and set the echo flag. Only the alternate run uses that floor and boss. Expedition IDs, dialogue, pending prizes and the calendar retain their existing keys. Missing clock and neighborhood records are initialized by almanac and neighbors. The optional homestead record starts empty. Its two set IDs are 0 and 1, with −1 for unequipped. The cycle flag is absent on regular heroes.

## Fixture ledger

[Five synthetic fixtures](../../tests/saves) were generated from [4c7694d](https://github.com/JasonStarbuck110/Dawnvale/commit/4c7694d69c12612392e2b37f93d9a94d9fddfac2e9d72edeee8211ee4eb53740) by [save_samples.py](../../tests/save_samples.py). The early fixture removes the version, world, calendar and neighborhood fields to exercise the migration. The [three ending fixtures](../story/saves) came from d45673a.

| Fixture | Expected progress |
|---|---|
| fresh, early | Level 1 Swordsman, 8 gold, 0 XP, no path, Briarbrook |
| dawnvale1 | Level 28 Mage, 1,943 XP, 200 gold |
| dawnvale-exploration1 | Level 28 Archer, 1,943 XP, 202 gold |
| Both specialized heroes | First path, manual action bar, both rank 3 relics, Fire ward, Water infusion, bare Iron Hook and Father's pending 40 XP and 3 gold |
| dungeon | Level 1 Archer in the sewer boss room with the run intact |
| unpaid | Level 61 Mage after victory, 4,052 XP, Captain Fern owes 12 XP, 3 gold and 3 potions |
| paid, home | Level 61 Mage, 4,064 XP, 3 gold. Only home has the supper choice recorded |

## Checks during this pass

Run Python suites from the repository root using Chromium and Playwright. The terrain comparisons were made against the starting landscape. Integration and regression checks ran as features landed. These are development results. Repeat the full matrix on a frozen release candidate.

| Area | Evidence |
|---|---|
| Build and saves | python3 tools/build.py checks replacement counts and relic boundaries. tests/safety.py checks identical entry points, worker integrity, all 20 generated floors, two loads of each fixture, export/import, cancel, restore, invalid IDs, quota errors, stale writes, disabled storage and compact panels. tests/unified.py covers both slots and a keeper. tests/named-weapons.py checks forging, skipping bolts, class restrictions and the Reed Rod save. tests/pacing_saves.py with the pre-change HTML checks 74 thresholds per slot and pending payments. |
| Offline | tests/offline.py recovered an Archer after timeout, incomplete response, HTTP error, offline navigation, network update and a cached release change. |
| Activity tests | tests/homestead.py checks cancellation and new-cycle carryover, all six lesson exits, fishing, regrowth, both recipes, four villages, cottage items, both Echo maps, vault requirements, telegraphs, rewards, gear swaps and reloads. Boss deaths are triggered programmatically. |
| Controls and audio | stick, free_attack, market, sound, foley, hero and elements passed. Coverage includes simultaneous touch release, 35 vendors, nine market display sizes, all 25 music tracks, 63 skills, 100 enemy deaths, 117 weapon combinations and nine paths. node tests/affinity.js checked 256 cells. |
| World | country, terrain_art, settlements, town_routes, entrances, geography, rivers, landmarks, relief, passages, almanac and keepers passed. These cover 83 stairs, 423 cliff ends, 676 inner turns, 19 road junctions, four flood layouts, Cloudperch and Frostwatch. after_nightspire and castle_rematch passed for normal postgame progress. |
| Visual samples | Run python3 tests/edges.py with an output directory. Each pair shows a town exit and a nearby exposed forest corner. [Overhead](overhead.jpg) and [scenic](scenic.jpg) each contain 38 views. |

## Remaining checks

- Try the first hour without coaching, including one optional find per region. Collect fresh timing and route mistakes from players.
- Compare movement, targeting, warning rings, damage text and labels on snow, grass, water, dusk and dark floors. Recheck all frames on bridges, behind scenery and with reduced effects. Check the cottage, settlement art and quest cards at native phone scale.
- Verify actual touchscreen devices, Waterfox, a second browser profile and local-file transfers. Listen for transition gaps and repeated hit volume with headphones and phone speakers.
- Play through each Echo without shortcuts using each class and a neutral basic attack. Check vault reach, skill cooldowns, healing costs, level 70 tuning and the new sets against alternative gear. Play a full second cycle before finalizing the difficulty increase.

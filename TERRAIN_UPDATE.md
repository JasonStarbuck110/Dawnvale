# Cave Routes release notes

Built from the attached Dawnvale_Highlands.zip.

## Changes
- Cave combat: the west lantern wakes a fast cave bat and the east lantern a slow, sturdy cave slime. Bats chase around the stalagmites, hit for level-scaled damage, and must be defeated (normal attack button, Space or tap) before the chest opens. Defeating one grants half a kill's XP. If the hero falls, they are restored to full health and leave the cave. The health bar and attack button now show inside grottos.
- Cliff faces cast a longer soft shadow on the ground below.
- Grotto puzzle: two lanterns must be lit before the chest unseals (per visit; the loot itself stays saved). Taps find a route around the stalagmites by grid search.
- Grotto rooms now have stalagmites to walk around (movement steers past them), a hidden west-side nook with its own one-time cache (saved in `p.nooks`, added to older saves automatically) and the existing chest and exit. Treasure IDs 0-32 are unchanged.
- Very long trips stop searching after 150 ms and head along the best partial path; routes refresh as the player moves.
- Overworld route search is faster. Only convex corners of the combined obstacle are searched, and a whole cliff chain is taken at once. On 300 sample 800-3,000 unit routes: Highlands averaged 6.8 ms (worst 459 ms, 5 over 100 ms); this build averaged 0.6 ms (worst 14 ms, none over 100 ms). Route results are unchanged.
- Safety net: a player found embedded in a solid (after a load or teleport) is moved to the nearest free point every 1.5 s.

## Verified (headless Chromium)
- Highlands geography suite (all gates, towns, outposts, wards, chests, grotto entrances/rewards, 297 spawns): passes unchanged.
- New tests/grotto-and-routes.py: 8/8 grotto rooms (lanterns, bat fights, nook, chest, exit; flee-and-heal check); 715 start/goal pairs inside a grotto, none stuck; route-time limits.

## Decisions and not done
- Pits stay impassable barriers (no fall damage, so no recovery case to soft-lock). Water is already sailable, so no new water rule was added.
- Cave encounters are two small enemy types (bat, slime); no bosses.
- Character occlusion was judged unnecessary: the view is top-down, cliff faces face south, and nothing stands between the camera and a hero. It is not changed; only the ground shadow below faces was added, and it has not been inspected in a full-world screenshot.
- Soak test: 7,398 frames on a 390x844 touch viewport while visiting gates and outposts and fighting; median 16.7 ms, 95th percentile 18 ms, one 123 ms hitch, no errors (software-rendered headless Chromium, not a real phone). A full campaign playthrough and real-device testing were not performed.

# Highlands release notes

Built from the attached Dawnvale_Mountain_Passes.zip. The roadmap described a later Hidden Grottos package that was unavailable. The eight entrances, interiors and payouts here are new implementations. Save compatibility was checked against Mountain Passes only.

## Changes

- Reserved fixed landmarks, routes, hydrology and the original nine cache hills before placing ridges, minor terrain, trees and ground cover. Terrain and foliage use separate seeded streams. Added local collision indexing and line-of-sight checks across saddles.
- 14 major ranges, 221 terraces including 73 upper tiers, 48 rear passes, 178 pits and 346 puddles. All 25 existing treasure IDs are preserved. The eight new grotto rewards occupy IDs 25 through 32.
- Each biome has its own palette and ground details. Multiscale grass patches, snow drifts, leaves, dune marks, petals, gravel, moss, worn cart tracks, pool margins and tree shade use the native pixel grid. The terrain artwork is cached. It does not change movement or loot.
- Improved map visibility by hiding the hotbar over dialogs.

## Corrections and scope

The first stair check assumed a straight line through nested hills. It rejected an existing summit approach. The updated generator checks each flight, and the route test follows actual detours around the upper cliffs. A temporary build error during the basin artwork change was fixed before the final checks. Grotto rooms offer exploration and a cache. Additional puzzles, cave encounters and fall damage remain future work.

## Previous Mountain Passes notes
Ground, first-tier hills and nested second-tier hills use stair access and collision boundaries. Deterministic landscape generation adds 177 impassable pits and 347 slowing puddles, avoiding reserved destinations. Field enemies use periodically refreshed obstacle-aware routes. Field attacks require matching elevation and clear line of sight. Existing save schema and hotbar remain unchanged.

Chromium smoke test: game booted without page errors; generated 179 terraces including 45 upper tiers; sample upper-tier staircase route reached its target exactly; cross-tier attack rejected; 20 dungeon definitions present. Full dungeon accessibility, combat regression, visual occlusion and physical mobile testing remain outstanding. Pits block movement rather than causing fall damage. Prior test logs describe earlier builds.

Landscape refinement pass: biome-dependent cliff palettes, crown shading, irregular puddle edges and pit wall highlights. Collision and terrain coordinates unchanged. Chromium smoke test: 179 terraces, 45 upper tiers, 524 pools, sample route error 0, cross-tier attack blocked, 20 dungeons, no page errors. Full regression and mobile testing pending.

## Contours and mountain caches
- Deterministic stepped hill side contours, shared by rendering, elevation and collision strips.
- Selected lower hills have rear passes in addition to their front stairs.
- Nine upper-tier caches appended after the original sixteen treasure IDs; opening requires same elevation and clear terrain.
- Chromium smoke tests cover initialization, sample upper-tier route and cache approach routes. Full world accessibility, physical mobile testing, caves, connected mountain ranges and fall recovery remain outstanding.

## Set pieces and hidden gates
Five set pieces are placed deterministically in empty country (`src/setpieces.js`) with collision rectangles and a chunk-painting hook. Dungeon gates swap to a camouflaged sprite until `p.found[id]` (or a visit or clear) is set.

# 12 · Saves, quality assurance and release

[Roadmap](README.md) · P0 safety work begins before the first schema change. Final verification follows the content passes.

### Save and build safety

- [x] **SAFE-01** Archive clean fixtures for a fresh hero, a pre-calendar hero, both legacy slots, a specialized hero with custom actions, max-rank relics, pending rewards, the dam quest, a mid-dungeon run and a completed campaign. Record expected state and the build that produced each fixture.
- [ ] **SAFE-02** Define stable IDs and additive defaults for attacks, affinities, items, clock, dialogue and quests. Document migration and rollback of XP and equipped items. Run migration twice. Unknown IDs must fail safely without discarding the original save. Test interrupted writes, storage limits and disabled storage.
- [ ] **SAFE-03** Add user-controlled backup and restore with validation, preview, cancel and a recoverable prior copy. Confirm local-file, hosted and different-browser saves stay distinct. Test invalid, older and newer formats. Never silently replace a hero.
- [x] **SAFE-04** Audit the source-to-build pipeline. [build.py](../tools/build.py) combines [base.html](../source/base.html), [patches.py](../source/patches.py) and modules. Guard replacements against missing targets. Test the generated game, stable data IDs and identical HTML entry points with the matching offline worker.

### Verification queue

Each check requires new evidence on the candidate commit. Historical simulations and accelerated boss kills demonstrate logic only. Use the existing suites below as starting points and record any gaps.

- [ ] **QA-01** **Campaign and gating** — Complete a real-time uninterrupted run with each class. Exercise the six other paths from specialization through representative bosses. No debug damage. Audit all roads and quest turn-ins. Use [the run sheet](13-playtest-record.md).
- [ ] **QA-02** **Travel and combat geometry** — Run geography, passages, keepers, grotto-and-routes, rivers, entrances, rooms, gap_attacks and free_attack tests. Check neutral and infused attacks over pits, bridges, elevation, walls and boss arenas.
- [ ] **QA-03** **Progression and item integrity** — Run quests, rewards, market, drops, hero, impact and traits. Add XP ledger, affinity, rank/duplicate, trigger cap and equipment migration cases. Resolve differences between simulated and real runs.
- [ ] **QA-04** **World and story continuity** — Run almanac, neighbors, stories, landmarks and people. Test skip, replay, travel after victory, scene interruption, night visits, seasonal rollover and first-time rewards.
- [ ] **QA-05** **Desktop** — Play in Chromium, Firefox and Waterfox on Linux Cinnamon, and Safari where available. Check keyboard, mouse, focus loss, fullscreen, offline return and clean profiles. Record actual OS and version.
- [ ] **QA-06** **Mobile** — Run stick, cursor, hero_effects and play checks. Also use a physical iPhone with Safari and an Android phone with Chrome. Test both orientations, notches, two fingers, rotation, interruptions, heat and a long save/reload session. Emulation alone is insufficient.
- [ ] **QA-07** **Sound and startup** — Run sound, foley, unified and offline. Test cold load, offline after first load, partial responses, stale caches, deployment during a run and loading the new version from title. Keep the last valid game and both saves.
- [ ] **QA-08** **Performance** — Measure cold start, frame times, long input stalls, peak memory and growth after repeated zone changes. Include crowded weather, projectiles, routing and final-boss effects. Provisional goals are sustained 30 fps on the agreed lower-end phone and 60 fps on the reference desktop. Record device and percentile frame times.
  - [x] **QA-08a** Profile HUD updates, two town scenes, a boss volley and six travel circuits in Chromium. Record startup, retained JavaScript heap and first arrival costs. See [f750415 · animation, mixer and performance checks](https://github.com/JasonStarbuck110/Dawnvale/blob/f750415e296fcbd9678b2f41b01f1729a734027f50e84e78c7a0055b6af12a74/docs/polish/README.md).
  - [ ] **QA-08b** Investigate the first town arrivals that took 67–212 ms, compare input stalls on physical devices and check peak memory across longer runs.
- [ ] **QA-09** **Independent play** — Observe a new player and a returning player without coaching. Capture where they get lost, misread a counter, stop caring about an objective or exploit rewards. Triage, fix and repeat each failing scenario.

### Release decision

- [ ] **SHIP-01** Resolve all required tasks and grade every defect. Block release for data loss, crashes, progression locks, major exploits or unusable controls. Record owner decisions on lesser issues, including repro steps, affected devices and workaround.
- [ ] **SHIP-02** Audit art, audio, fonts, credits and redistribution permissions. Update the player guide, changes, controls, system requirements, known limitations, testing record and roadmap with evidence. Retain a tested prior artifact and rollback instructions.
- [ ] **SHIP-03** Freeze a candidate with a recorded commit. Verify reproducible build, standalone HTML, offline ZIP, title version, both direct and root URLs and cache update behavior. Rehearse rollback with a copied save. Retest any fix after the freeze.
- [ ] **SHIP-04** After the agreed release decision, merge finished game changes through the established development-to-main process. Verify Pages success, public bytes, a new hero, an older save and an offline reload. Record release ID, links, results and remaining follow-ups.

See [test instructions](../TESTING.md). Hardware claims require hardware evidence.

### Save evidence · 2027-01-01

[Development record · 5ebc7cd](https://github.com/JasonStarbuck110/Dawnvale/blob/5ebc7cdf40608786271cdf110b9451ae5ccd6bfe82c362c2e2095cc879032b45/docs/safeguards/README.md) includes the fixture ledger, migration and recovery rules, release ID and build digest.

- [x] **SAFE-02a** Check eight fixtures twice, 20 generated dungeon floors, invalid class, equipment and action IDs, newer versions, failed writes, disabled storage, stale tabs and named weapons. Verify both prior-build slots through all 74 level thresholds.
- [x] **SAFE-03a** Export, preview, cancel, import, roll back and verify the unchanged destination on a stale restore in Chromium. Test offline site updates with a saved Archer.
- [ ] **SAFE-02b** Repeat with the final catalogs and the remaining changes from 02–07. Test interruption during browser shutdown.
- [ ] **SAFE-03b** Verify hosted and local file transfers between physical devices and different browser profiles. Check the upgrade and rollback procedure on Waterfox.

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

- [x] **QA-03a** Run the room and navigation suite over 1,962 rooms and 23,644 paths. Reload twenty prior in-progress dungeon saves with their floor map, specialization and gear. Exercise new item validation and both save slots.

The remaining physical hardware, full campaign, release build, human observation and promotion checks still apply.

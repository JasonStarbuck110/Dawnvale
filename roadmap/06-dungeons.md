# 06 · Dungeon and boss encounter sheet

[Roadmap](README.md) · P1 · Depends on the element rules, enemy prototypes and initial difficulty measurements

Keep the 20 existing repeatable dungeons, their vaults, sigils, distinctive terrain and persistent entrance IDs. The order here follows recommended level. Preserve the original save indices. Each unchecked boss task is a proposed encounter revision. For each boss, verify a full fight, a tested counter, a neutral win, a themed reward and a reload. Reuse existing attacks where they already meet these goals.

- [ ] **DG-01** **1 · Briarbrook Sewers** — Sluice Hydra · Water · Heads aim in sequence. Read the jet line and move uphill during the surge. Guarantee the quest hook.
- [ ] **DG-02** **4 · Whisper Crypt** — Ossian the Undying · Shadow · Break a soul tether or dodge its pulse. Preserve a solid tile beside each collapsing row.
- [ ] **DG-03** **7 · Saltwind Grotto** — Coral Kraken · Water · Tentacles squeeze alternate lanes. Escape the whirlpool through the marked gap.
- [ ] **DG-04** **10 · Sunken Abbey** — The Brine Bishop · Light · A false bell draws a ring. Follow the genuine chime and its matching rune.
- [ ] **DG-05** **13 · Ember Burrows** — Kiln Wyrm · Fire · Trace the burrow wake, then punish the exposed head after a vent erupts.
- [ ] **DG-06** **16 · Ashen Forge** — The Furnace King · Fire · Bait a charge under the hammer. Preserve a clear escape lane.
- [ ] **DG-07** **19 · Honeycomb Hollow** — Queen Ambrosia · Nature · Break one honey seal to open an escape before the swarm.
- [ ] **DG-08** **22 · Thornroot Den** — Old Thornheart · Nature · Lead moving thorns into a root. Cut the exposed heart during recovery.
- [ ] **DG-09** **25 · Clockwork Vault** — The Brass Colossus · Earth · Cross behind the saw, then interrupt the repair cycle.
- [ ] **DG-10** **28 · Crystal Mine** — Geode Titan · Earth · A prism splits two beam lanes. Move diagonally to reach its cracked side.
- [ ] **DG-11** **31 · Goblin Fortress** — Warchief Brakka · Neutral · Read banner orders and turn the fuse plates against his guard.
- [ ] **DG-12** **34 · Moonpetal Shrine** — Lady Kitsura · Light · Petal trails reveal the true fox. Protect the healing blossom until injured.
- [ ] **DG-13** **37 · Starfall Archive** — The Stargazer · Light · A constellation previews impact order. Reach a cooldown star after the volley.
- [ ] **DG-14** **40 · Glacier Hall** — The Icebound Jarl · Water · An axe slides across the ice. Brake before it returns.
- [ ] **DG-15** **43 · Skyfall Spire** — Zephyr Drake · Storm · Follow a wind lane out of the lightning sweep.
- [ ] **DG-16** **46 · Veil Labyrinth** — Queen Nocturne · Shadow · Silk walls close around a marked mirror. Blink or run through a timed opening.
- [ ] **DG-17** **49 · Blackwake Hold** — Admiral Blackwake · Water · Dodge the broadside, then step inside the chain sweep.
- [ ] **DG-18** **52 · Slime Castle** — King Slime · Rotating · A raised crown shows the next affinity before a split. Cap adds and prevent duplicate XP.
- [ ] **DG-19** **56 · Mirage Tomb** — Pharaoh Sol · Fire · Shadows identify real pillars. Take shelter before the sand flare.
- [ ] **DG-20** **60 · Demon Castle** — Demon Lord · Shadow · Start with oath seals, then alternate lava and shadow volleys with a visible safe lane. End with a decisive opening.

## Shared requirements

- [ ] **DG-21** Start with the Hydra, Brakka and King Slime to validate introductory, neutral and changing affinities. Set a recovery window for melee, a ranged line and a no-damage route through each telegraph. Check that stacked hazards never close every exit.
- [ ] **DG-22** Review ordinary, ranged, rare, keeper, puzzle, vault and quiet rooms at each site. Verify minimum room count, branching and door reachability over multiple seeds. Confirm current saves can finish an old layout and receive the updated rules on a new run.
- [ ] **DG-23** Verify all boss phase transitions at threshold, burst overkill, death during transition, app interruption and reload. Clear lingering attacks. Award XP, materials and progress once. Confirm the death animation lasts at least a second and exit loot remains collectable.
- [ ] **DG-24** Record full fights with each class, recommended gear and no debug damage, at all 20 sites. Repeat problem fights with neutral attacks, resistances, no favorable rare drops and a touch-only player. Cross-check [balanced progression](01-pacing.md).

**Exit evidence** — per-boss references to fight logs and reward checks. A scripted final blow covers state transitions only.

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

- [x] **DG-21a** Add a telegraphed signature attack per regular boss. Exercise four rotations and a stun interruption for each boss, including King Slime affinity changes.

The encounter sheet remains open for authored arena interactions and full phase coverage. A wave test alone cannot prove that every combination of terrain and warnings has a safe route.

## Boss interactions · 2027-01-01

[eb1e89c · fight results and mobile previews](https://github.com/JasonStarbuck110/Dawnvale/blob/eb1e89c038a79e3d33464fe47001a859f9a579fc7ff0a112b7c6a0f284f180d9/docs/counterplay/README.md)

- [x] **DG-21b** Check the Hydra's second aim, Brakka's fuse stun, King Slime's preview and limited split, the swarm seal, one-use roots, hammer stun and Demon Lord recovery. Verify 380 isolated warnings have a nearby clear destination. Test four guard breaks with portrait browser touch events.
- [x] **DG-23a** Stage two defeats at each of the 20 sites. Verify the death animation deadline, cleanup of hostile effects, unchanged rewards after a duplicate callback, persisted victory and collection of the entrance cache after reload.
- [x] **DG-24a** Record 747 simulated attempts with all three classes. Compare stationary and active tactics with neutral basic attacks at all 20 sites and two Echo fights.

The parent tasks remain open for all-phase coverage, overlapping threats, interruptions on devices, ordinary campaign equipment, and full touch-only fights. The stationary Archer won 59 of 66 attempts. Review range and positioning before increasing damage.

## Arena balance · 2027-01-01

[0682a10 · arena guide and test results](https://github.com/JasonStarbuck110/Dawnvale/blob/0682a10cd17f3b2627e15ee45474f911b61a259da246087b22fe5ef480cb2d45/docs/arena/README.md)

- [x] **DG-21c** Add a route check before committing each signature wave or targeted strike. Check 390 isolated warnings and 216 hazard combinations. Verify the new counters, including the Abbey rune, cracked prism, returning axe, mirror seam, pillar shadow, chain sweep and the Demon Lord’s opening seals.
- [x] **DG-22a** Check 1,962 rooms and 23,644 routes across six variations per dungeon. Reopen 20 saves from eb1e89c. Finish legacy layouts separately.
- [x] **DG-23b** Check the Demon Lord’s initial cast, a threshold crossing, summon timing and pause. Verify the repeat victory and reload checks on the merged build.
- [x] **DG-24b** Win all 60 class and dungeon combinations with taps in portrait Chromium, at recommended levels with neutral basic attacks. Verify the Ricochet cooldown and four-target damage, and check action labels at four viewport sizes.

Keep parent tasks open for physical device checks, phase interruption and restoration, resistance builds, and human reports on overlapping hazards. The touch pilot chooses actions from game state. It does not establish that a new player can read the cues in time.

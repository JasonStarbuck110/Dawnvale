# 11 · Interface, art, audio and accessibility

[Roadmap](README.md) · P1 · Start prototypes alongside the first elemental encounters. Complete after all content is present.

- [ ] **UX-01** Let a new player learn movement, attack, dodge, the first road, turn-ins, equipment and one elemental counter in context. Verify all six current lessons can be skipped and replayed. Show why a road is locked, where to go and when to return to a giver.
- [ ] **UX-02** Show damage type, enemy strengths, weakness, status duration, item source and side-by-side equipment changes in existing panels. Provide an equivalent to hover for phones. Keep the central battle area clear and avoid overlapping level labels, damage, loot and reward notices.
- [ ] **UX-03** Audit hotbar assignment, empty-air attacks, auto-targeting, held attack, wide stick, tap-to-path, cursor visibility and simultaneous movement/skill input. Verify release on pointer cancel, lost capture, browser focus loss, app switch, death, menu and rotation. No stuck attacks, page drags or invisible targets.
- [ ] **UX-04** Inspect compact portrait and landscape layouts, safe areas, text wrapping and scroll recovery for shops, skill trees, quest journal, calendar, rewards, floor map, loadout and story scenes. Target 44 CSS pixel touch areas. Keep related action buttons grouped and reachable without zoom.
- [ ] **UX-05** Use silhouettes, symbols and labels alongside color for weaknesses and danger. Check contrast against grass, snow, dark rooms and dusk. Offer readable text, reduced flashes, reduced shake and motion. Pair essential audio cues with visible timing.
- [ ] **ART-01** Build a visual checklist for new weapon silhouettes, relics, monster frames, elemental effects, class outfits and cutscene portraits. Compare with existing scale, outlines and palette. Test idle, run, hit, attack and death frames in both cameras, around obstructions and on bridges.
- [ ] **ART-02** Check texture seams, cliff ends, road junctions, water rise across entire sewer rooms, stairs, dungeon facades, recovery decorations and lighting after every content pass. Include the lake settlements and Frostwatch gate. Eliminate clipping, floating props and abrupt scenery changes.
- [ ] **SND-01** Inventory music transitions for title, towns, wilderness, normal and final dungeons and boss fights. Check startup gesture fallback, mix levels, loop seams, quiet gaps, backgrounding, mute persistence and overlapping cues. Keep authored regional identity.
- [ ] **SND-02** Design distinct cues for new weapons, attacks, enemy tells, weakness-matched and resisted hits, item discovery and the ending. Limit repeated-hit volume and simultaneous voices. Compare with ambient sounds, footfalls, existing death effects and music on phone speakers and headphones.

**Exit evidence** — scaled captures, input recordings, a contrast and motion checklist, audio transition results and a blind first-session observation. Start from [TESTING.md](../TESTING.md) and [the controls guide](../Guide.md#controls).

### Development checks · 2027-01-01

[Development record · 5ebc7cd](https://github.com/JasonStarbuck110/Dawnvale/blob/5ebc7cdf40608786271cdf110b9451ae5ccd6bfe82c362c2e2095cc879032b45/docs/safeguards/README.md) lists the browser suites and hardware checks still required.

- [x] **UX-01a** Practice and exit six lessons. Include the Iron Hook turn-in, Dodge, the first Water counter and gear comparison.
- [x] **UX-02a** Add dungeon inspection on pause with damage types, strengths and status timers. Show equipment deltas in inventory.
- [x] **UX-03a** Exercise simultaneous steering and attack release, cancellation, extended range, menu, blur, pointer capture loss and dungeon doorways.
- [x] **UX-04a** Check compact portrait and landscape panel overflow with display settings on. Run the nine-size market test.
- [x] **UX-05a** Add persistent readable text, contrast, motion, flash and frame-rate options. Keep the system motion preference.
- [x] **ART-01a** Check existing hero poses, equipment combinations and enemy deaths. Keep new weapon directions and final asset review open.
- [x] **ART-02a** Review the exit and forest sheets in 08. Run the terrain, settlement and sewer coverage checks.
- [x] **SND-01a** Exercise title startup and gesture fallback, 25 tracks, town and wilderness changes, landmark fallback, dungeon and boss transitions.
- [x] **SND-02a** Add separate weakness and resistance cues with a short repeat limit and a shared 12-voice effects cap. Exercise all 63 ability cues and enemy deaths.

### Combat and touch controls · 2027-01-02

[5d65fe1 · encounter and control checks](https://github.com/JasonStarbuck110/Dawnvale/blob/5d65fe13486fb9bf19fb2bf7e592cb902815cb79b0d67cfea0c6a1c7bfeb2959/docs/combat-readability/README.md) includes phone layouts, day and night comparisons, and test instructions. The device checks under QA-05 and QA-06 remain open.

- [x] **UX-02b** Show enemy health, incoming element, ward adjustments, matching hotbar slot, status timers and current warnings on pause. Verify ordinary field kinds, 14 elemental variants, eight grotto keepers and 20 boss encounters. Check guardian warning timing after pause and status expiry on respawn.
- [x] **UX-03b** Exercise steering while casting Dodge with a second finger, sliding off a slot, touch cancellation, keyboard activation, key repeat after pause, rotation and page hide in Chromium.
- [x] **UX-04b** Check the enemy panel at five sizes with readable text and contrast. Verify keeper and boss actions at nine sizes, including both secondary rows.
- [x] **UX-05b** Outline lanes, rings and circles. Compare daylight and night warnings with high contrast on and off. Apply reduced motion and flash choices to field hit shake and glow.

### Movement and sound · 2027-01-02

[f750415 · animation, mixer and performance checks](https://github.com/JasonStarbuck110/Dawnvale/blob/f750415e296fcbd9678b2f41b01f1729a734027f50e84e78c7a0055b6af12a74/docs/polish/README.md) includes captures, browser checks and open hardware tests.

- [x] **UX-04c** Check mixer controls with standard and readable text at five viewport sizes. Keep targets at least 44 CSS pixels wide and high.
- [x] **UX-05c** Respect system motion settings while preserving walk and attack poses. Verify 30 FPS scheduling at six simulated refresh rates.
- [x] **ART-01b** Link the walk cycle, step cues and surface marks to movement. Check blocked steps and fast travel. Compare 336 foliage renders against the prior build.
- [x] **SND-01b** Add persistent footstep volume within Effects. Exercise mute, title fallback and 25 themes. Limit overlapping music previews and cancel pending sounds on mute or page hide.

Listening for loop seams, mobile interruption recovery and real speaker balance remains open.

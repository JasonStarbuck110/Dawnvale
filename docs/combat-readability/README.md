# Reading a fight

Pause with **Menu** or **Escape**, then open **Enemy strengths and effects**. Nearby enemies appear closest first. In a dungeon or a keeper fight the list covers the current room. It disappears when the fight is over.

The arrows show the enemy’s weakness and resistance. **Deals** describes the incoming element, which can differ from the enemy’s own element. The ward percentage includes the equipped amulet. The next lines show your basic attack and the first matching damaging skill on your hotbar. A slot number helps you find it after resuming. Check its cooldown on the hotbar.

Percentages describe the elemental part of a hit. Your level, defense, critical hits, guard and other bonuses still matter. Opening this panel does not unlock discoveries or change equipment.

| Field encounter | Dungeon boss |
|---|---|
| ![Undertow skater, matching Storm skill, ward and effect timers](field.png) | ![First jet and Sluice Hydra advice](hydra.png) |

### Reading the ground

The outer outline marks the danger area. The pale line advances toward impact. Move off the marked lane or circle, or into the open center of a ring. For a guardian’s ground strike, reading the menu pauses both the warning and the delay before it can cast again.

**Display → High contrast** adds a brighter edge over weather and night lighting. **Reduce flashes** suppresses the field hit glow. **Reduce motion** also suppresses the hit shake.

![Standard and high contrast warnings in daylight and after dark](warnings.png)

![Landscape view with readable text and high contrast](contrast.png)

### Checks

Run `python3 tools/build.py` and `python3 tests/combat_notes.py docs/combat-readability` with Playwright and Chromium installed. The directory argument regenerates these images. Omit it for the checks alone.

- The inspection test uses a prepared hero, 35 elemental spawns across seven habitats, every ordinary field kind, all eight keepers and all 20 dungeon bosses. It checks elemental rates, attack warnings, a matching skill, effect expiry, leaving an encounter, respawning and a pause during a guardian attack.
- Layout checks cover portrait, landscape and desktop sizes from 320 × 568 to 1280 × 720, including readable text and contrast. The reward test covers nine sizes and checks both rows of secondary keeper actions.
- Touch tests hold the D-pad while a second finger casts Dodge. They also exercise cancellation, sliding off a slot, ordinary taps, keyboard activation, held attack, rotation, page hide and a repeated key after leaving the pause menu.
- Related browser suites run during this pass were `adventure`, `counterplay`, `keepers`, `elements`, `stick`, `free_attack`, `arena_touch` and `rewards` in the tests directory.

These are scripted Chromium checks. Real phones, other browser engines and an uncoached player session still need review.

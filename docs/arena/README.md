# Dawnvale · Arena guide

A raised boss shield now deflects the extra critical damage from Sharpshooter basic attacks. A second target behind the shielded boss can still take a critical hit. Move a body length or hit with a skill to reopen the guard. Ricochet now launches its arrows 130 milliseconds apart and correctly starts its cooldown.

Most bosses now issue one attack order per turn. Reinforcements hold their next attack while a signature or a targeted warning is in progress. Before each signature wave or targeted strike, the game samples routes through existing hazards. If it finds no route it holds that strike. New hazards, movement effects and ordinary attacks can still put you in danger.

## Arena cues

| Dungeon | What to do |
|---|---|
| Briarbrook Sewers | Move uphill and sidestep a second time when the Hydra takes fresh aim. |
| Whisper Crypt | Break Ossian’s tether by crossing the outer ring before it closes, or dodge both the tether and pulse. Avoid the crumbling stone. |
| Saltwind Grotto | White chevrons show a gap in the current. Take the middle lane between the tentacles, then leave it. |
| Sunken Abbey | Dodge the false ring. The high chime and four arrows mark the safe rune for the second toll. |
| Ember Burrows | Move off the wake and stay clear of the eruption. The Wyrm emerges where the wake ends. |
| Ashen Forge | Bait the rush, then step away from the hammer. |
| Honeycomb Hollow | Touch the yellow seal to interrupt the swarm. |
| Thornroot Den | Move to leave a snare. Lure Thornheart back through it. |
| Clockwork Vault | Wait for the saw to pass before crossing. Stun the Colossus while it repairs. |
| Crystal Mine | Walk diagonally to the cracked turquoise facet before the beams meet. |
| Goblin Fortress | Dodge across the arrows. Light a plate and draw Brakka into the blast. |
| Moonpetal Shrine | Follow the petals to the real fox. Blossoms only heal when you are injured. |
| Starfall Archive | The marks show impact order. Dim cooldown stars light up again at the end of the volley. |
| Glacier Hall | Wait for the axe to travel back along its original line. Tap clear ice to brake. |
| Skyfall Spire | Use the moving wind arrows for a burst of speed between lightning lanes. |
| Veil Labyrinth | Walk along the violet seam as the walls narrow, or use the linked mirrors. |
| Blackwake Hold | Leave the broadside, then get inside the chain sweep to expose the Admiral. |
| Slime Castle | Read the crown before the affinity changes. Stop the split with an interrupt. |
| Mirage Tomb | Only one pillar casts a shadow. Get into its shade before the flare hits. |
| Demon Castle | The Demon Lord opens with fire seals. Stay above the lava, step between the shadow bolts and attack during recovery. |

## Portrait screenshots

These are staged attacks rendered by the game in a 390 × 844 Chromium viewport.

[![Sunken Abbey](bell.png)](bell.png) [![Mirage Tomb](shade.png)](shade.png)

[![Moonpetal Shrine](petals.png)](petals.png) [![Starfall Archive](stars.png)](stars.png)

[![Crystal Mine](prism.png)](prism.png) [![Glacier Hall](axe.png)](axe.png)

[![Veil Labyrinth](silk.png)](silk.png)

## Evidence

[Combat ledger](fights.csv) · [Touch fights](touch.csv) · [Previous baseline](../counterplay/README.md)

The ledger covers 858 isolated fights. The first two suites ran on HTML digest `95c9a9cb55c6` before the label and Ricochet fixes. Neither pilot used Ricochet. Arrival and touch checks ran on `44ffc3b3edc9`. The tests jump to the boss room, use normal damage and cooldowns, and advance the simulation clock. These results measure repeatable scenarios. They cannot predict a human win rate.

| Check | Result |
|---|---|
| Stationary versus active | Neutral basics and potions won 71 of 198 stationary attempts, down from 92. All 198 active attempts won. The active pilot strafes, dodges and casts skills, which keep their elements. |
| Class comparison | Stationary Sharpshooter wins fell from 59 to 32 of 66. Knight won 21 and Fire Mage won 18. These figures include both Echo bosses. |
| Recommended and lower levels | 342 of 342 active attempts won across 20 bosses, including one level lower where allowed. |
| Campaign checkpoints | 120 of 120 active attempts won, including 67 one level below and six two levels below. The fixture takes level, weapon, armor and potion count from the first boss entry for each location, class and route in the [prior campaign ledger](../pacing/campaign.csv). It starts with full health and uses the first skill path, standard stat allocation and neutral basic attacks. |
| Touch | All 60 fights ended in victory using browser taps at 390 × 844, all three classes against 20 bosses. The pilot sees combat state and selects safe destinations programmatically. It taps the floor, foes, potion button and hotbar. This is touch emulation on Chromium. Physical phone response and human readability still need review. |

A separate test checked 390 individual waves. In 216 scenarios with a floor hazard and an incoming shot, the game found a route for 204 warnings and withheld 12. The forecast samples straight walks with a 200 ms reaction allowance. It checks active hazards and projectiles at 80 ms intervals. It cannot guarantee an escape from every possible sequence. The test also checks pause, 40 staged finishes and reloads, guard behavior and four-target Ricochet timing, damage and cooldown.

Room tests covered 1,962 rooms and 23,644 routes across six variations of all 20 sites. All 20 saved dungeon layouts from the previous development build reopened. The layout test verifies routes and loading. Full clears on legacy layouts still need review.

### Reproduce

Run `python3 tools/build.py`, then use these checks with Python Playwright and Chromium.

- `python3 tests/arena_touch.py --all --screens` runs the touch fights and exports the portrait examples. Use `--labels` alone to check action captions across four viewport sizes.
- `python3 tests/counterplay.py` exercises mechanics, stacked hazards, interruptions and rewards.
- `python3 tests/pacing_combat.py --arrivals` replays the six sets of campaign checkpoints. Use `--compare` or `--roster` for the standard comparisons. Each accepts `--json` and an output path.
- `python3 tests/rooms.py /tmp /absolute/path/to/previous.html` includes the earlier save checks.
- `tests/adventure.py`, `tests/traits.py`, `tests/castle_rematch.py` and `tests/gap_attacks.py` cover rotations, hazards, endgame saves and attacks over gaps.

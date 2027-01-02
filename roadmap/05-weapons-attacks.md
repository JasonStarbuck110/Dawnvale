# 05 · Weapons, attacks and build identity

[Roadmap](README.md) · P1 · Requires EL-02 through EL-05 and DIF-01

The current game separates weapon tier from three styles per class. Each class has three active abilities and each of nine paths has six active abilities in [spells.js](../source/spells.js). Keep long-term gear value, permanent paths and the five-slot interface. Preserve the level 2 choice and level 5 style system.

## Nine proposed named weapons

Each row offers a timing or positioning decision. The weapon determines a basic pattern, the infusion determines its damage type, and the gear tier provides base power. Named patterns are alternatives to a normal style. Do not multiply both style bonuses together.

| Class | Early find or recipe | Midgame signature | Late signature |
|---|---|---|---|
| Mage | **Reed Rod** from sewer salvage. A quick bolt skips to a second nearby target for reduced damage. | **Furnace Staff** from Ashen Forge. A slow orb bursts at its endpoint. | **Orrery Wand** from Starfall Archive. Three hits release an orbiting star with limited reach. |
| Swordsman | **Ferryman’s Saber** from Saltwind. A narrow returning sweep favors footwork. | **Breach Blade** from Goblin Fortress. A slow, committed strike breaks guard. | **Frostwatch Glaive** from Glacier Hall. A long thrust leaves a short blind spot close up. |
| Archer | **Willow Bow** from Briarbrook. Fast arrows lose power at long range. | **Thorn Bow** from Thornroot. A short aftershot punishes a target still in the lane. | **Blackwake Arbalest** from Blackwake Hold. A penetrating bolt has a long recovery. |

## Proposed additions to the five-slot pool

| Access | New attack | Combat purpose |
|---|---|---|
| Any Mage | Aether Needle | Neutral piercing shot through a thin line of targets |
| Any Swordsman | Pommel Strike | Short neutral interruption with a visible reach limit |
| Any Archer | Rebound Shot | Neutral shot that returns along the firing line once |
| Fire | Banked Coals | Consume an existing burn for a short delayed burst |
| Water | Breakwater | Push outward, leaving a narrow safe lane |
| Storm | Grounding Rod | Place a conductor and link the next bolt to it |
| Knight | Countermarch | Hold a short block, then bash if struck |
| Paladin | Beacon Strike | Mark one foe and heal a small amount on a timed follow-up |
| Sword Saint | Crosscut | A second cut rewards a change of facing |
| Sharpshooter | Draw Breath | Stand still briefly to tighten aim, then release automatically |
| Ranger | Crossing Volley | Two fans converge at a readable distance |
| Rogue | Bitter Harvest | Spend poison stacks for a burst, sacrificing later ticks |

- [x] **ARM-01** Compare the current nine styles at equal tiers. Record reach, attack delay, hit area, movement lock and damage over 30 seconds against one and four targets. Audit whether a style also scales skills via `stats()`.
- [x] **ARM-02** Specify item IDs, class, acquisition, basic pattern and infusion source for all nine weapons. Preserve existing forms, tier, unlocks, starter access and old quick slots. Add a guaranteed early recipe per class, with no random gate.
- [ ] **ARM-03** Build and verify one weapon per class first. Review actual silhouette and hand anchor in all directions and movement/strike frames. Implement the remaining six after timing and readability pass. Match [weapon previews](../source/weapons.js) to the equipped hero.
- [x] **ARM-04** Add the three class attacks and nine specialization attacks. For each, define unlock, targeting fallback, damage type, status, interrupt rules, cooldown, audio, sprite and short tooltip. Space unlocks between current milestones. Keep existing ability IDs and chosen hotbar assignments.
- [ ] **ARM-05** Ensure keyboard, mouse and touch can attack empty space and release reliably. Test hold, cancel, direction changes, focus loss, menu transitions, offscreen targets, death and room changes. Ranged attacks cross pits and canals but stop at solid geometry.
- [ ] **ARM-06** Test repeated hits, secondary projectiles, stagger and poison with counters and relics. Cap procs per action. Avoid recursive effects. Check each new option has a reason to use it and a matchup where the starter or a different weapon performs better.

**Exit evidence** — nine weapon cards, twelve attack demonstrations, all paths tested in field and dungeon, save round-trips and a comparative timing sheet. See [release checks](12-release.md).

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

Nine named weapon IDs and patterns are available. Class arts unlock at 8 and path arts at 22. Existing hotbars stay intact. The guide records timing, targeting, sources and effects. Continue the full animation, DPS and device comparison.

## Combat and economy · 2027-01-02

[59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md)

ARM-01 covers nine standard styles plus twelve named weapons. The comparison records basic hits over 30 seconds, four scenarios, both tiers, both levels and all paths. See the report for target counts, facing, movement and skill scaling.

- [x] **ARM-06a** Make delayed stars and arrows respect a raised guard. Prevent secondary projectiles and passive pulses from spending an elemental switch. Stop guard farming for Water and Paladin healing. Verify restored healing after movement.

Review moving enemies and additional status combinations before closing ARM-06.

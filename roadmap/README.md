# Dawnvale · Roadmap to 1.0

**The latest development pass covers [saves](12-release.md), [presentation](11-polish.md) and [life on the road](14-life-on-the-road.md).** This folder tracks work remaining after [the Beaver Pond and seasons release](https://github.com/JasonStarbuck110/Dawnvale/commit/ad043ea2c44c47960bfbe3d3d5caac374891f5e2003613d944f0f79e4dadd262). It replaces the older Hidden Grottos planning baseline for prioritization. Existing features remain documented in the [guide](../Guide.md), [change history](../CHANGES.md) and [test notes](../TESTING.md).

**Opening pacing target** — [XP-01 and XP-02](01-pacing.md) measure how a fresh hero reaches level 10 in roughly ten minutes. The opening target is **level 3 at most after ten minutes**, with interesting decisions and no timed lock. Preserve the early specialization choice, three stat points per level, equipment progression, the minimum kill reward below cap and existing saves.

The player asked for more relic types, elemental enemies, weapons, attacks, strengths and weaknesses, and a modest increase in challenge. The names, counts, multipliers and story beats below are proposals. Test small batches before committing to the full set. Record any change in scope in [the decision log](00-tracker.md).

## Release plan

| Order | Work and task counts | What makes the next step safe |
|---|---|---|
| 0 · Prepare | [Tracker and controls](00-tracker.md) · [Save safeguards](12-release.md) | Confirm the baseline, capture representative saves and agree on the first experiment. |
| 1 · Slow the opening | [XP and difficulty](01-pacing.md) · 9 | Explain each XP jump, compare three opening routes and make the first boss challenging but fair. |
| 2 · Teach one counter | [Elements](02-elements.md) · 7 · [Enemies](03-enemies.md) · 7 | Run one elemental encounter from warning to loot with each class, in the field and a dungeon. No required build. |
| 3 · Expand choices | [Relics](04-relics.md) · 6 · [Weapons and attacks](05-weapons-attacks.md) · 6 · [Economy](07-economy.md) · 8 | Compare one new weapon per class and one relic per type before expanding the catalogue. Recheck XP and gold. |
| 4 · Finish encounters | [Dungeons and bosses](06-dungeons.md) · 24 | Validate the Hydra, Brakka and King Slime first. Then finish all 20 fights, their rewards and replay behavior. |
| 5 · Bring the story home | [World](08-world.md) · 12 · [Story](09-story.md) · 10 · [After Nightspire](10-endgame.md) · 3 required, 5 optional | Return to a changed home after a complete campaign. Optional activities remain optional. |
| 6 · Prepare for release | [Presentation and controls](11-polish.md) · 9 · [Safety, QA and release](12-release.md) · 17 total including step 0 | Perform the final campaign, device, migration, offline and deployment checks. Capture evidence for each. |

**Backlog at creation** — 123 open tasks, including 118 proposed for 1.0 and 5 optional follow-ups. Planning records are excluded. These tasks vary in size. The total does not measure overall game completion.

## How to use this folder

- Each task has one permanent ID and one checkbox. Workstream files are authoritative. [The tracker](00-tracker.md) records evidence, changes and blockers. [The playtest form](13-playtest-record.md) is reusable.
- P0 covers progression, combat foundations and save safety. P1 covers the remaining planned 1.0 work. P2 covers optional scope. Do not wait for the last phase to test a feature.
- The first three prototypes are one fair Hydra fight, one counter a new player can explain, and one loadout choice per class. If pacing or accessibility fails, revise before making more content.
- The 1.0 decision requires all required work complete or explicitly rescheduled, no unresolved blockers, and a fresh release record. A blank test, simulation alone or old changelog entry does not establish current readiness.

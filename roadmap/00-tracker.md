# 00 · Task tracker and decisions

[Roadmap](README.md) · [Playtest record](13-playtest-record.md)

## Planning record

- [x] **PLAN-01** Compare the supplied Hidden Grottos roadmap with the playable repository. Baseline is main at `ad043ea`, following the seasons release. See the scope notes below.
- [x] **PLAN-02** Establish `deployment` from that live baseline and a separate `codex/roadmap` branch from `deployment`. The two pre-existing branches are unchanged by planning.
- [x] **PLAN-03** Write the remaining backlog, proposed content, dependencies, test criteria and completion procedure in this folder. No game task is credited for drafting a description.

**Current activity** — planning only. No active development assignments. No playtest data collected for this backlog. The first candidate task is XP-01.

## Where changes go

The canonical checklist is [deployment/roadmap](https://github.com/JasonStarbuck110/Dawnvale/tree/deployment/roadmap). Stage planning edits on `codex/roadmap` and bring completed documentation back to `deployment`. That branch name does not change the Pages publishing source. Keep the existing game workflow on `development` and merge finished releases into `main`. A roadmap update alone never triggers implementation.

## How to mark work done

1. On starting authorized work, list the ID, owner, build and next check in the activity log. Leave the checkbox open while designing, coding, testing or blocked.
2. Verify the task’s acceptance criteria on the stated build. Attach a test result, comparison, save fixture or review record. Name real devices when required. Track partial progress by adding child tasks if useful.
3. In the same documentation update, change only the verified task from `- [ ]` to `- [x]` and append a dated log entry with the game commit and evidence link. Sync the roadmap to deployment. Never count writing a plan, implementing without testing, or deferring a task as finishing it.
4. If a regression reopens work, uncheck the same ID and append a reason. Keep completed history. Do not renumber IDs. Record added, deferred or removed scope explicitly.

| Date | Task | Owner | State | Build or change | Evidence or next check |
|---|---|---|---|---|---|
| 2026-12-30 | EN-01 (groundwork) | Claude | Open, in design | `claude/elements` | [Enemy map](03a-enemies-mapping.md). Access order and guardian regions still to verify. |
| 2026-12-30 | EL-01, EL-02 (groundwork), EL-07 (partial) | Claude | Open, in design | `claude/elements` · `source/affinity.js`, `tests/affinity.js` (not in build) | [Design notes](02a-elements-design.md). `node tests/affinity.js` passes 256 matrix cells. Five open decisions listed there. |
| — | — | — | No development started | — | Await authorization |

## Scope notes

| Established in the current game | Remaining verification or expansion |
|---|---|
| Three classes, nine permanent paths, five quick slots, level cap 75 | Keep saved choices and path access. Verify the new economy, new patterns and neutral clears. |
| Three weapon styles per class, two worn relic slots, materials and crafting | Add identity and tradeoffs without invalidating tiers, duplicate handling or upgrade ranks. |
| Real-time combat, damage over time, status effects and spell visuals | Define enduring elemental strengths and weaknesses and apply them consistently to all attack paths. |
| 20 dungeons, room traits, rare drops, themed bosses, 28 contracts, seven guardians | Verify full fights, repeat rewards, progression, enemy tactics and class balance without assisted kills. |
| Connected terrain, grottos, roads, settlement gates, day/night, festivals, wildlife and local recovery | Preserve routes and save IDs. Add regional moments and lasting consequences. |
| Father and Mira scenes, final quest, replayable content | Complete the character arcs, confrontation, homecoming and post-victory experience. |
| Touch controls, browser and offline builds, legacy saves, regression suites | Verify both save slots on fresh builds and physical devices. Historical accelerated clears do not establish human playtime. |

## Decision log

| Topic | State | Rule for the next pass |
|---|---|---|
| Scope and branching | Requested | Documentation only on the separate planning branches. No changes to code, generated files, balance, assets or Pages settings. |
| Difficulty | Requested | Address the reported level 10 in about ten minutes. Use the earlier level 3 maximum as the opening benchmark. Do not impose a timer. |
| Combat depth | Proposed | Seven affinities plus neutral, seven common/rare pairs, three new relic types sharing one slot, nine named weapons and twelve new player techniques. Pilot before rollout. |
| Campaign length | Open | Measure time to every town and level 60 before choosing a total duration. Record observed and desired times separately. |
| Optional content | Proposed | Separate the five EX tasks from the 1.0 release decision. |

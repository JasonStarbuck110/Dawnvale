# 03a · Enemies: affinity and attack map (EN-01 groundwork)

**Historical design notes.** See the [implementation record](03-enemies.md#development-update--2027-01-01) and [2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) for the current build.

[Roadmap](README.md) · [Enemies](03-enemies.md) · [Elements design](02a-elements-design.md) · **Design notes · no game behavior changed**

EN-01 stays open. This covers affinities, attack types and spawn regions for existing kinds. **Not yet verified:** actual access order of the 20 dungeons against [the encounter sheet](06-dungeons.md), and guardian spawn regions (inferred from names only).

## Boss affinities follow the encounter sheet

`06-dungeons.md` is authoritative. Four bosses differ from an earlier guess based on names, now corrected in `source/affinity.js` and tested:

| Boss | Affinity |
|---|---|
| The Brass Colossus | Earth |
| The Brine Bishop | Light |
| Pharaoh Sol | Fire |
| Admiral Blackwake | Water |
| King Slime | Rotates (DG-18). Water placeholder until that mechanic exists. |

## Overworld kinds: affinity, attack and where they spawn

Regions come from the game's biome list. Levels are the spawn band in `foeTables` (`enemies.js:148`). Attack type is read from `foeStats` flags.

| Kind | Affinity | Attack | Spawns in |
|---|---|---|---|
| slime | water | melee | Wildwood L1-6, Honeyfields L1-5 |
| wolf | neutral | melee | Wildwood L5-45, Honeyfields L8-40, Amber Woods L2-40 |
| bat | shadow | flying dive | Frost Peaks L8-30, Sunlit Coast L4-30, Petal Vale L10-35, Gloaming L1-30 |
| golem | earth | heavy swing | Gloaming L15-65 |
| boar | nature | charge | Wildwood L3-30, Honeyfields L2-24, Amber Woods L4-30, Petal Vale L5-28 |
| wasp | nature | flying dive | Wildwood L12-40, Honeyfields L3-38, Amber Woods L6-35, Sunlit Coast L8-30 |
| spider | nature | skitter bite | Wildwood L8-50, Amber Woods L6-48, Petal Vale L15-50, Gloaming L5-45 |
| goblin | neutral | melee | Wildwood L10-45, Honeyfields L7-40, Amber Woods L8-45, Sunlit Coast L9-45 |
| skeleton | shadow | melee | Gloaming L8-65 |
| wisp | light | ranged shot | Frost Peaks L4-45, Petal Vale L1-40 |
| crab | water | skitter bite | Sunlit Coast L1-45 |
| scorpion | earth | skitter bite | Amber Woods L10-50, Sunlit Coast L6-55 |
| treant | nature | heavy swing | Wildwood L20-65, Amber Woods L25-65, Petal Vale L30-65 |
| shroom | nature | melee | Wildwood L6-35, Honeyfields L4-25, Petal Vale L2-30 |
| yeti | water | heavy swing | Frost Peaks L10-65 |
| wraith | shadow | flying dive | Sunlit Coast L35-65, Gloaming L18-65 |
| imp | fire | ranged shot | Petal Vale L24-65, Gloaming L12-65 |
| frostwolf | water | melee | Frost Peaks L2-45 |
| direwolf | shadow | melee | Frost Peaks L35-65, Gloaming L25-65 |
| icegolem | water | heavy swing | Frost Peaks L14-65 |

## Observations

- **Mismatched uses:** the base spawn code forces `golem` in the Frost Peaks region index 3 and `bat` in region 6 before the table (`patches.py:67` replaces it), so check that table rows for those regions are the ones actually used.
- **Gaps for the new families:** Water, Nature, Earth and Shadow already have several kinds. Storm has none in the field (only dungeon Bolt Drone, Storm Crow, Thunder Roc), and Light only the wisp. Fire only the imp. The seven new pairs mostly fill these.
- **Ranged foes** are only wisp and imp. Both fire single shots with no wind-up shown, so a readable wind-up (EN-02) needs a new telegraph, not a tweak.
- **Keep peaceful wildlife peaceful:** none of the 20 kinds above is wildlife. Ambient animals live in a separate module without damage code.

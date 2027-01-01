# 02a · Elements: inventory and damage order (EL-01, EL-02, EL-03 groundwork)

[Roadmap](README.md) · [Elements](02-elements.md) · **Design notes · no game behavior changed**

Findings from reading the code at `ad043ea` plus the `source/affinity.js` module and `tests/affinity.js` (256-cell matrix, passing in Node). The module is **not** in the build yet. Rules stay frozen until XP-01 and XP-02 settle. EL-01 to EL-07 stay open.

## EL-01 · What deals damage today

**There is no element in any damage calculation.** Tags (`fire`, `ice`, `holy`, `arrow`) only color pop-ups and effects. The one enemy with an element is the imp's fire shot (`enemies.js:167`), also visual only.

| Pipeline | Where | Notes |
|---|---|---|
| Spells | `impact` · `spells.js:139-169` | `a.el` colors the pop-up only |
| Basic swing/shot, field and dungeon | `combatHits` · `base.html:9548` | own formula; never reads vuln or shock |
| Basic hit, cave rooms | `roomAttack` · `base.html:5285` | flat damage, no level gap, no path effects |
| Burn and poison ticks | `tickStatus` · `base.html:9575` | go straight to `e.h`, no element field |
| Legacy `castAbility` | `base.html:10769` | dead code, replaced by `spells.js:507` |

No reflected hits, relic on-hit effects, or separate player guardian/keeper strikes exist. Relics add stats only. Ember staff and Frost wand are names only.

**Proposed hit types** (see `affinity.normalize`): ice → Water, poison → Nature, holy → Light; steel, blade, arrow and arcane → Neutral. Healing, guards and Dodge are exempt.

| Class | Typed abilities |
|---|---|
| Mage | Fire path Fire · Water path Water (incl. ice) · Storm path Storm · class kit and basic Neutral |
| Swordsman | Paladin Light (Radiant Sweep, Judgment, Holy Smite, Consecration; basic path default) · Knight: Citadel Strike, Shockwave, Earthbreaker Earth, rest Neutral · Sword Saint Neutral |
| Archer | Rogue Nature (Venom Dart, Nightshade, Death Blossom, basic dart) · Ranger Entangle Nature, rest Neutral · Sharpshooter Neutral |

**Foes:** 20 overworld kinds, 20 dungeons by role, 7 guardians and 8 keepers have proposed affinities in `affinity.js`. The seven named bosses match the roadmap table. Theme hazards map to Water, Fire, Nature, Light, Earth or Neutral; slows, pulls, heals and shields are exempt. Falls and pits, the flood, and the Demon Lord finale stay immutable.

**Decisions needed**
1. **Decided:** Backstab and Smoke Bomb deal Shadow; their poison tick is Nature, a separate status.
2. **Decided:** Ranger basic attacks stay Neutral. Nature only through Entangle or a future infusion.
3. **Decided:** a guardian's own element overrides its body type (Amberclaw looks like a wolf but is Earth).
4. Demon Lord's Eclipse cycles six patterns. Planned: every pattern Neutral so the finale stays single-element.
5. Cave bat and slime: planned Shadow and Water affinities. Open if you prefer exempt.

## EL-02 · Order of damage steps

Applied **once per target per hit event.** Splash, chain and pulses each resolve per target.

1. Base power (`stats()[0] × raw`)
2. Level-gap divisor, variance, path modifiers
3. Crit (×1.7 spells; Sharpshooter ×2 basics)
4. Vulnerability or shock, ×1.25 once (spells only today)
5. **Affinity:** 1.25 weak / 0.8 resist (1.15 / 0.9 boss), one factor
6. Splash, chain or multi-target falloff (0.73)
7. Round once, minimum 1
8. Burn and poison values derive from this result. Ticks never get the factor again.

Enemy → hero: base power, level gap, `enemyScale` 0.6, **affinity against the hero's ward**, round, then defense (flat, 23% floor), then dodge (returns 0) and guard. Hits without an element argument stay neutral.

## EL-03 · Insertion points

| Change | Location | Caution |
|---|---|---|
| Spell hits | `impact`, between the vulnerability step and `Math.round` (`spells.js:~148`) | burn (`applyBurn`) and poison inherit automatically |
| Basic hits | inside `combatHits` per-target map (`base.html`, per-target map in `combatHits`) | `patches.py` matches the callers' text (3125, 3214, 3222, 8727); edit inside the function, not those lines |
| Basic burn/poison | `applyBurn` (`base.html:9638`, now keeps the stronger burn) and the poison `dot` | pass the already-adjusted value in; `applyBurn` then compares adjusted values consistently | scale by the same factor so ticks match the displayed hit |
| Hero damage | `hurtAmount(power,el)` at `base.html:9543` and wrapper at `10797` | wrapper must forward `el` |
| Callers | `enemies.js:184`, `hurtHero` `base.html:8735`, `runFoes` 8808/8831/8843, guardian slam 11025, `traits.js:147`, `rooms.js:433`, cave 5314 | pass element only where typed; default neutral |
| Cave basics | `roomAttack` `base.html:5292` | currently ignores gap and path: decide before adding affinity |
| Ticks | `tickStatus` | no change |

Inconsistencies to fix first: basic and spell DoTs use different bases (`strength` vs final `d`) and stack caps (3 vs 4); burn and poison overwrite each other; shock and vulnerability never boost basics. Foe affinity must come from kind or dungeon id, never a random roll, so a saved room reloads unchanged (EL-07). The build aborts on any `patches.py` mismatch.

*Line numbers refer to `ad043ea`. After the pacing release (`862c5c2`) burns go through `applyBurn`; re-locate the other points by function name.*

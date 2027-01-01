# 05a · Weapons: current styles audit (ARM-01, ARM-02 groundwork)

**Historical design notes.** See the [implementation record](05-weapons-attacks.md#development-update--2027-01-01) and [2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) for the current build.

[Roadmap](README.md) · [Weapons and attacks](05-weapons-attacks.md) · **Audit · no game behavior changed**

Read from the code after the elements release. ARM-01 stays open: the figures below are **estimates from constants**, not recorded fights. Assumptions: continuous attacking, no misses or movement, equal base power 100, neutral element, no level gap or crit, 0.73 damage on each extra target.

## The nine styles (three forms per class, equal tier)

| Style | Reach (field px) | Delay ms | Power × | Knockback | 30 s, 1 target | 30 s, 4 targets |
|---|---|---|---|---|---|---|
| Mage standard staff | 248 | 530 | 1.00 | 5 | 5,700 | 5,700 |
| Mage Ember staff | 240 | 689 | 1.22 | 5 | 5,368 | 5,368 |
| Mage Frost wand | 313 | 398 | 0.82 | 5 | 6,232 | 6,232 |
| Balanced blade | 156 | 405 | 1.00 | 12 | 7,500 | 23,925 |
| Greatsword | 188 | 547 | 1.24 | 17 | 6,820 | 21,835 |
| Rapier | 151 | 304 | 0.82 | 8 | 8,118 | 25,938 |
| Recurve bow | 293 | 380 | 1.00 | 6 | 7,900 | 7,900 |
| Longbow | 388 | 494 | 1.22 | 6 | 7,442 | 7,442 |
| Shortbow | 258 | 285 | 0.82 | 6 | 8,692 | 8,692 |

Without a path, Swordsman hits up to 8 targets and Mage and Archer hit 1. The 4-target Mage and Archer numbers are floors for a character with a path.

## Findings

1. **Fast forms out-damage power forms** by about 10 to 17% in every class. The slow forms are only better in reach, knockback and burst per hit.
2. **Forms scale every spell.** `impact()` uses `stats()[0]`, which includes the form's power multiplier, so Ember, Greatsword and Longbow raise spell damage about 22 to 24% and Frost, Rapier and Shortbow cut it 18%, with no change to spell cooldowns. A slow form is a skill buff and only costs basic attacks. Named weapons must not stack another multiplier on top.
3. **Swordsman leads on groups** by 3 to 4× with no path, because only the sword hits many targets. Mage is lowest on one target.
4. **There is no hit arc or facing cone.** The field hits every foe inside reach with a clear line. There is no movement lock during a swing, only a 300 ms facing lock. A swing with no target still costs the full delay.
5. **Cave rooms ignore forms.** `roomAttack` uses a fixed range (46 sword, 34 others) and hits one foe.

## Save shape for new weapons and attacks

- The whole hero is saved, so new fields persist. Old saves are upgraded with `??=` in `start()`.
- **Forms:** `p.form` (0-2) and `p.forms` (owned). `ensureArsenal` resets any other value to 0 and `equipWeaponForm` rejects anything outside 0-2, so named weapons need a **new field** (for example `p.weapon`), not form indices 3 and up.
- **Tier:** `p.gear=[weapon, vest]`, tiers 0-12, +7 power per weapon tier. Owned tiers are in `p.bag.owned`.
- **Hotbar:** `p.hotbar` is 5 keys plus `p.barManual`. Ability ids live in `abilityList()` (`spells.js`), must also be listed in `skillKeys` and have an `abilitySpec` icon. Unknown or closed ids are cleared on load, so new ids are safe if new names are used. Auto-fill only places `path0-2`, `technique2`, `path3-5` and `utility`, so new attacks need their own placement rule.
- Basic patterns have no hook yet. `combatHits` reads only `pathId()` and `attackTier()`.
- `patches.py` matches exact text in `combatHits`, `attack()` and `runAttack()`; edit inside functions, not call lines.

## ARM-02 decisions (confirmed)

1. **Decided:** a named weapon replaces a form's power and delay with its own pattern, so nothing multiplies twice.
2. **Decided:** slow forms get a non-damage benefit so they are not strictly worse than fast ones (for example reach, guard break or knockback). Exact benefits to be set in ARM-02 and measured in ARM-01.
3. **Decided:** Mage and Archer get a small second-target option without a path. It must stay below Swordsman's group damage and needs a timing check.

## Reed Rod (first named weapon, built)

Mage only, forged from Briarbrook Sewers salvage (3 of each everyday material and 10 gold, no level gate or random roll) in the Weapon styles panel. It replaces the equipped style: power ×0.9, attack delay ×0.9, reach unchanged. Each basic attack also hits a second foe within 150 px (48 units in dungeons) for 50% damage, instead of the usual 73%. Estimated 30 s: 1 target about 190 per second at equal power (parity with the standard staff); 2 targets about 285. Spells lose 10% damage because the weapon's power applies to them too. Stored in `p.weapon` and `p.namedWeapons`, so old saves and `p.form` are untouched. `tests/named-weapons.py` covers forging, replace-not-stack, skip range, class lock, saving and the panel.

ARM-03 is not complete: in-hand review in all directions and movement frames, and cave-room behavior (which ignores forms) remain.

## Ferryman's Saber and Willow Bow (built)

- **Ferryman's Saber** (Swordsman): forged from Saltwind Grotto salvage. Replaces the style with power ×0.9, normal speed, +14 reach. A swing hits only foes in a forward cone (about ±50°) for 120% damage, as a sweep out and back. Nothing behind or beside you is hit, and a swing at nothing behind misses. Estimated about 267 per second against one target at equal power (near the Rapier), and fewer targets than the balanced blade because of the cone.
- **Willow Bow** (Archer): forged from Briarbrook Sewers salvage. Replaces the style with power ×1.0, attack delay ×0.85, reach unchanged. Full power up to 40% of reach, fading to 60% at the limit. Estimated about 310 per second close up and about 185 at maximum range, against 263 for the recurve.
- Both use the same forge rule as the Reed Rod: 3 of each everyday salvage material and 10 gold, no level gate or random roll. Tests in `tests/named-weapons.py`.

One named weapon per class is now built. Still to do for ARM-03: in-hand review in all directions and movement frames, cave rooms, and the remaining six weapons.

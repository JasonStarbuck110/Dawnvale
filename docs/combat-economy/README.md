# Combat and economy · 2 January 2027

## What to try

Open **Gear → Weapon styles** after collecting Demon Castle salvage. Each recipe uses 48 gold and two Demon hearts. A first boss victory supplies one heart. A repeat victory also converts duplicate headgear to a heart. Crafted weapons stay in the current save and switching back costs nothing.

| Class | Style | Abyss chains / Hellfire ash | When to use it |
|---|---|---|---|
| Mage | Eclipse Scepter | 6 / 5 | Focus a weakness for another 20% on basic hits. Switch back to clear groups. |
| Swordsman | Dawnedge | 5 / 6 | Push up to three nearby enemies back, each taking full damage. The balanced blade has more reach and hits larger crowds. |
| Archer | Horizon Bow | 6 / 6 | Keep your distance. Basic shots go from 80% of weapon power at close range to 140% at the edge of reach. |

[Weapon menu](weapons.png) · [Attack and walk frames](poses.png) · [Relic workshop](relics.png) · [Crafted wards](wards.png) · [Trinkets and ingredients](artificer.png)

**Boss guards.** A raised guard now stops Water and Paladin healing from basic hits against that target. Move a body length or land a damaging skill to open the guard. Thorn arrows and Orrery stars respect a raised guard without advancing its hit count. They no longer consume a Prism Seal switch or trigger another lightning link. A delayed shot uses power at release and cancels if its weapon is changed.

**Wards.** A free ward still reduces matching damage by 20% with a 25% weakness. Crafting a ward from two corresponding field materials and wearing it in the third slot cuts that weakness to 10%. Named amulets reduce matching damage by 22%, 26% or 30% and keep the 25% weakness. Removing a worn ward restores the previous free choice.

**Relics.** Open Relics → Craft and select the source dungeon. Headgear gains ranks 2 and 3 for two and three matching cores. Awaken ordinary rank 3 headgear for another four cores. Starting from scratch, five boss victories guarantee nine cores if all drops are picked up and saved for that piece. A natural radiant roll can skip awakening. A repeat ring gives one rare material, a repeat headpiece gives one core, and a repeat radiant upgrade gives two additional cores. A duplicate third-slot drop gives one matching core.

**Crafting.** The old tier 4 recipe cost eight ore, five Moonstones and three Dawn crystals, more than tier 5. Tiers 3, 4 and 5 now cost 4/3/1, 5/3/1 and 5/3/1 respectively. Each tier still has a level requirement. Weapon power comparisons include the current style's multiplier and rounding. The merchant's rank offer now shows the relic icon, stat comparison and existing rank where applicable.

## Results

[Weapon measurements](weapons.csv) cover 252 builds with four 30-second trials per build. Each class uses all three paths, all seven styles, levels 60 and 75 and weapon tiers 0 and 12. Each test allocates one stat point per attribute per level, sets all four skill ranks to six and leaves relics and homestead bonuses empty. Power without skills uses the same gear with those ranks removed. At level 60 the standard staff has 69 power before skills and 135 after. At tier 12 those figures rise to 153 and 219. Skills add 66 power before style scaling. Late weapon tiers alone add 84. **Skill power still trails equipment power at the top end.** Campaign testing should inform any changes to this split.

| Level 75, tier 12 | Standard | Castle style | 30-second scenario |
|---|---:|---:|---|
| Fire Mage | 16,701 | 18,928 | One target weak to fire |
| Fire Mage | 42,579 | 12,600 | Four close neutral targets |
| Knight | 17,700 | 16,830 | One close neutral target |
| Knight | 56,400 | 50,490 | Four close neutral targets |
| Sharpshooter | 27,600 | 32,984 | One distant neutral target |
| Sharpshooter | 27,600 | 18,886 | One close neutral target |

The test calls the built game's basic attack resolver with stationary, equal-level targets, a fire infusion, seeded critical hits and no movement. Close targets stand 22 to 40 field units away. The far target stands one unit inside that style's reach. Damage includes delayed weapon hits and excludes damage over time, active skills, knockback displacement and boss guards. Results measure ideal attack timing. Dawnedge's three-target benefit is partly hidden by the four-target test. Against exactly three, a level 75 Knight deals 50,490 with Dawnedge versus 43,500 with the balanced blade.

Standard forms use a circular reach and clear line of attack. Mage and Archer start at one target and gain more through paths. Swordsman reaches up to eight. There is no basic movement lock. The 300 ms strike animation locks facing. Skill damage in `impact` uses the same style-adjusted power as basics. Fast styles lead direct basic damage, while heavier styles favor skills and damage per hit. Small grotto encounters still target one foe.

- [Relic stats](relics.csv) cover three ranks on all 40 pieces and 20 radiant variants. The Whisker Ring grants 1, 2 and 3 power. All ordinary ranks gain at least one point.
- [Drop samples](loot.csv) cover 2,000 independent searches per source per dungeon, 120,000 searches overall. Mean attempts to first drop were 2.86 rare foes per ring, 12.51 treasure chests per ring and 6.69 boss victories per radiant upgrade. Each row has its own median and 90th percentile. These counts exclude crafting and describe eligible rolls, not time per run.
- [Gear costs](gear.csv) cover 72 crafting and equip checks, including repeated taps, real deductions and the displayed change while wearing the heavy style.
- [Prices by region](markets.csv) cover 350 base offers from seven town counters and 28 road traders. No item on these shelves resold for a profit. Silver is the highest standard equipment for sale. The check gives the hero all visit flags. Optional story stock and randomized secret merchants are separate from this price sheet.
- Browser checks covered the live elemental multipliers for eight enemy affinities and eight hit types, ordinary foes and bosses, all free defenses and the seven crafted wards. The forge panels fit widths of 320, 390, 568 and 1,280 pixels in Chromium. These were emulated screens.

## Reproduce

Run from the repo root with Python, Playwright, Chromium and Node available.

```sh
python3 tools/build.py
python3 tests/combat_economy.py docs/combat-economy
node tests/affinity.js
node tests/trinkets.js
for suite in adventure elements hero named-weapons counterplay ring-refine market merchant drops free_attack gap_attacks rooms safety
do
  python3 tests/"$suite".py || exit 1
done
```

Remaining work includes fresh campaign income and acquisition timing, potion and food sustain, moving-target comparisons, broader status and passive interactions, and physical-device playtests. The benchmarks above do not establish campaign difficulty.

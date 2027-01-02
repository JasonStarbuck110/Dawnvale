# 02 · Elements, strengths and weaknesses

[Roadmap](README.md) · P0 · Begin after XP-01 and XP-02. Freeze the rules before producing the roster.

[Spells](../source/spells.js) already use element tags. The current vulnerability and shock effects increase damage temporarily. A creature’s enduring strengths and weaknesses are a separate decision. Preserve the old status effects without counting either twice.

## Proposed first balance pass

Use one primary damage type per hit. The **target** selects the row below. Matching the weakness deals 125% of normal damage, matching the resistance deals 80%, and other hits deal 100%. Start bosses at 115% and 90%. These are playtest values, not final statistics.

| Target affinity | Weak to | Resists | Example |
|---|---|---|---|
| Fire | Water | Fire | Kiln Wyrm |
| Water | Storm | Water | Sluice Hydra |
| Storm | Earth | Storm | Zephyr Drake |
| Earth | Nature | Earth | Geode Titan |
| Nature | Fire | Nature | Old Thornheart |
| Light | Shadow | Light | Lady Kitsura |
| Shadow | Light | Shadow | Ossian |
| Neutral | None | None | Wharf Rat |

Water includes ice damage. Nature includes poison damage but poison stacks remain a status. Holy maps to Light. Steel, blade, arrow and arcane are neutral unless explicitly infused. Shadow on Dodge denotes a visual effect, never a damaging hit. Healing, scripted costs, movement and puzzle switches do not use this table.

- [ ] **EL-01** Inventory every basic swing, class ability, specialization, damage tick, reflected hit, guardian, keeper, grotto strike, enemy projectile and hazard. Assign one type or an explicit exemption. Neutral is the safe fallback for old and unknown records.
- [ ] **EL-02** Specify the order for base power, level gap, defense, crit, vulnerability, affinity, guard, rounding and minimum damage. Resolve per target, once, including splash and chained hits. A burn derived from an adjusted strike must not receive the modifier again.
- [ ] **EL-03** Apply the same rules to field, dungeon and cave combat, including enemy attacks against the hero. Map `combatHits`, `impact`, `tickStatus`, `hurtAmount`, room combat and build-time substitutions. Keep immutable story hazards separate. Guard and dodge still work.
- [x] **EL-04** Let a hero choose an offensive infusion independently of a defensive ward. A ward grants resistance to its element and exposes its counter as shown above. Preview both changes before equipping. No innate class penalty, forced respec or immunity. Removing the ward restores neutral defense.
- [ ] **EL-05** Provide a free neutral basic option to every path, including mages with elemental basic attacks. Proposed priority is explicitly typed ability, selected basic infusion, path default, neutral. The neutral override always wins on basic attacks. Make each counter obtainable before its first mandatory use or leave that fight fully neutral-viable.
- [ ] **EL-06** Teach one counter through a safe Briarbrook encounter. Show an icon and word on inspection, a brief Weak or Resist cue on impact, and discovered matchups in the journal. Support touch, keyboard, color-independent reading and reduced motion. Avoid text on every rapid tick.
- [ ] **EL-07** Test the complete target-by-hit matrix in both directions. At 100 pre-affinity damage a normal Fire target takes 125 Water, 80 Fire and 100 neutral. Repeat for bosses, simultaneous targets, crits, shocked targets, tiny hits, expired buffs and equip swaps. Save and reload a mixed room without changing its affinities.

**Exit evidence** — deterministic damage examples, test matrix, neutral victories for all nine paths and a first-time player identifying a counter without the guide.

## Development update · 2027-01-01

[2102e93 · checks](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/checks.md) · [Player guide and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/2102e937087ba53f023e128ae2cbfb3eea3b41858e65dd87bfcb6fe95427280f/docs/adventure/README.md)

Free infusion and ward menus preview strengths and weaknesses. A worn amulet replaces the free ward until removed. Test neutral clears with other paths and normal travel gear.

## Combat and economy · 2027-01-02

[59b2928 · combat tests and screenshots](https://github.com/JasonStarbuck110/Dawnvale/blob/59b2928008d600128edb38fb3a1531e2cf4c554b47c3728fc342ef1efb1d3136/docs/combat-economy/README.md)

- [x] **EL-07a** Check the eight-by-eight live damage matrix for ordinary foes, bosses and free wards. Check all 56 crafted ward matchups and the return to the original defense after removing an amulet. Crafted wards take 80% matching damage and 110% from the counter.

Keep mixed-room reloads, tiny hits and simultaneous effects open.

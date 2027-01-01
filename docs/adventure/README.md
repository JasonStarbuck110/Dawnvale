# Dawnvale · Field guide and Artificer

This development build adds seven enemy families, a third relic slot, six more named weapons, twelve active techniques and a signature warning sequence in every regular dungeon boss fight. The opening XP curve stays as it was on development.

## Getting started

Open **Menu → Field guide** for habitats and material counts. Approaching an enemy reveals its counter and response. A crown marks the rare form. Step away from the marked shape during its wind-up or interrupt it with a stun. The enemy is exposed briefly after attacking. Walk to the drop to collect one material, or three from a crowned foe.

In **Gear → Elements**, preview and choose a ward and a separate basic infusion. A basic attack can always be set to neutral. Ward weaknesses are shown before selection. Typed skills use their own element. On ordinary enemies a weakness adds 25% and resistance removes 20%. On bosses the changes are +15% and −10%.

In **Gear → Third slot**, forge a Sluice Locket with the Hydra scale from the first sewer clear. An amulet takes precedence over the free ward until removed. Charms and insignia leave the free ward active. Only one third-slot effect applies. Cooldowns persist in the save and keep counting down while unequipped.

[Field guide](wilds.guide.png) · [Artificer](heirlooms.open.png) · [Ward preview](chooseElement.png) · [Weapon styles](weaponStylePanel.png) · [Hotbar](hotbarPanel.png)

## Collecting relics

Every recipe uses one core from the listed boss at each rank. Add one field material to forge, two more for rank two and three more for rank three. The first Sluice Locket skips the field material. Single-rank wards cost two materials of the same element. No recipe consumes the Iron Hook. Ordinary wards match the corresponding free ward and are optional.

| Material | Habitat | Named item and dungeon |
|---|---|---|
| Wake fin | Mossport | Sluice Locket · Briarbrook Sewers, Corsair Knot · Blackwake Hold, Prism Seal · Slime Castle |
| Fired scale | Emberleaf | Coal Heart · Ember Burrows |
| Hooked burr | Sunmill | Thorn Knot · Thornroot Den |
| Split flint | Crystal Mine | Clockwork Spring · Clockwork Vault, Brakka’s Crest · Goblin Fortress |
| Charged quill | Skyfall Spire | Tempest Eye · Skyfall Spire, Jarl’s Mark · Glacier Hall |
| Mirror dust | Rosehaven | Moon Pendant · Moonpetal Shrine |
| Cold wick | Whisper Crypt | Lantern Knot · Whisper Crypt, Dusk Seal · Veil Labyrinth |

Each of these bosses has a 10% chance to drop the item directly. An owned duplicate yields another core at every rank. Duplicate headgear also yields a core. The original ring, headgear, material and hotbar IDs remain intact. The third slot is empty on old heroes. New data is stored separately under relics.trinkets, relics.slot3 and relics.cooldowns.

## Choosing a weapon

Choose **Gear → Weapon styles**. Each weapon replaces the style modifier, keeps your equipment tier and uses the selected basic infusion. Return to an owned form to take it off. Early recipes cost three of each ordinary dungeon material and 10 gold. Midgame recipes cost four and three plus 22 gold. Late recipes cost five and four plus a core and 30 gold.

| Class | Early | Midgame | Late |
|---|---|---|---|
| Mage | Reed Rod (reed) · Sewers · skips to another foe | Furnace Staff (furnace) · Ashen Forge · impact burst | Orrery Wand (orrery) · Starfall Archive · star every third hit |
| Swordsman | Ferryman’s Saber (ferry) · Saltwind · returning cone | Breach Blade (breach) · Goblin Fortress · exposes three targets | Frostwatch Glaive (glaive) · Glacier Hall · piercing thrust, half power up close |
| Archer | Willow Bow (willow) · Sewers · damage fades at range | Thorn Bow (thorn) · Thornroot Den · delayed second shot | Blackwake Arbalest (blackwake) · Blackwake Hold · narrow four-target bolt |

## Adding an attack

Open **Spell hotbar**, select a slot and choose an unlocked technique. Class arts unlock at level 8, path arts at 22. Existing assignments stay in place. Use the active target when in reach or the nearest eligible foe. A missing target or prerequisite costs no cooldown. Countermarch works without a target. A stun cancels a new field wind-up or boss signature. Leaving a room cancels pending hits.

| Class or path | Technique | Damage | Cooldown | Timing |
|---|---|---|---|---|
| Mage | Aether Needle | Neutral | 7s | Pierce four enemies |
| Swordsman | Pommel Strike | Neutral | 6s | Interrupt and stun at close range |
| Archer | Rebound Shot | Neutral | 8s | Shoot through a lane twice |
| Fire | Banked Coals | Fire | 9s | Spend burn for a delayed burst |
| Water | Breakwater | Water | 10s | Push and slow nearby targets |
| Storm | Grounding Rod | Storm | 10s | Your next storm hit within five seconds chains from the conductor |
| Knight | Countermarch | Neutral | 9s | Guard for one second, then stun if struck |
| Paladin | Beacon Strike | Light | 11s | Stay in reach for the healing second hit |
| Sword Saint | Crosscut | Neutral | 7s | Turn before the second cut to double its damage |
| Sharpshooter | Draw Breath | Neutral | 7s | Stand still for a guaranteed critical |
| Ranger | Crossing Volley | Neutral | 10s | Two volleys converge on the mark |
| Rogue | Bitter Harvest | Nature | 8s | Trade remaining poison ticks for burst damage |

## Verification

[Results and remaining checks](checks.md) · [Recorded fights](fights.csv) · [Gameplay tests](../../tests/adventure.py) · [Combat pilot](../../tests/pacing_combat.py)

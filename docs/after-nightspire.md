# After Nightspire

Defeat the Demon Lord and open the quest journal in the overworld. The ending stays available even if you take a detour before reporting to Fern in Rosehaven. After she pays, visit Father in Briarbrook for supper.

## The blue post

Look for the striped mail carts with blue pennants where the northern roads cross the old ward. Another cart and a postbox stand outside Nightspire. The mail route opens with the first victory, including on existing victory saves. The carts stay parked and leave the road open.

![The first cart outside Nightspire](story/blue-post.png)

In Sunmill, look for a basket beside the wheat field. Ask May and Jory about the bread. Talk to Finn in Tidefall and Hal in Frostwatch about a parcel from the pass. Choose **The blue post** when chatting. The reply changes if you already passed Finn’s message to his father. Check the parcels at home, the roses by Fern’s fountain and Mira’s news from the mill.

## What the journal tracks

- **Unpaid rewards** groups receipts by giver. Select one for directions, then talk in person. Choosing a different destination never forfeits a payment.
- **Discoveries** shows outstanding guardian hunts, ancient wards, chests, landmarks and dungeon clears. Hunts, wards and chests are sorted by straight-line distance within each group. Follow the arrow and check the world map. You still need to find a way past terrain. Unknown dungeons give a search area.
- **Workshop** uses the recipes and stock in your inventory. Select a dungeon to see its recipes or find its entrance. Collect boss headgear before upgrading it. Spare ring drops supply rare parts. Duplicate radiant drops yield two boss materials. An ordinary repeat helmet gives no extra part beyond the regular boss drop.
- **Across the valley** links to neighbors, local stories, remaining town errands, regional contracts and grotto trails. The blue post offers travel to previously visited towns.
- **Repeatable adventures** returns you to the dungeon atlas, Demon Castle, the calendar or Memories. The original castle fight is available again without repeating the credits.

![Victory journal before Fern pays](story/journal.png)

## Verification

[The browser test](../tests/after_nightspire.py) uses the [unpaid](story/saves/unpaid.json) and [home](story/saves/home.json) test saves. It moves the hero to interaction points, supplies finishing hits and uses simulated loot. It checks all seven guardian targets, all 24 rune puzzles, all 25 outdoor chests, eight grotto destinations, a hidden ruin, the landmark atlas and the castle link. It also checks unpaid and grouped payments, pin persistence and cancellation, return dialogue and the absence of victory scenery on a new hero.

At level 75, wards still award gold and materials. The receipt omits XP. The test upgrades a ring using duplicate drops, crafts equipment and spends 12 gold once on a weapon style, 22 on three potions and 3 on discounted resin. It checks the saved balance and ring rank on reload. This pass keeps existing prices.

The journal and its five subpages were checked in Chromium at 320 × 568, 667 × 320, 390 × 844 and 1280 × 720. The [castle test](../tests/castle_rematch.py) checks a second victory before payment, after payment and after supper. Physical phone testing, unassisted combat and a long-term economy playtest remain open.

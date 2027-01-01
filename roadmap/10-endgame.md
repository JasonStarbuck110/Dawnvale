# 10 · Life after Nightspire

[Roadmap](README.md) · Core ending P1 · Additional challenges P2

The current cap is 75. Demon Castle opens at 60 with the story requirements, and the final boss is level 65. A complete ending and a useful victory save belong in 1.0. Optional challenges should remain independent of the campaign ending.

### Required for 1.0

- [x] **END-01** Specify the states after the Demon Lord falls, after Fern pays and after the homecoming. Test old victorious heroes, unfinished side content, boss rematches and saves made at each transition. No loss of access, repeated credits or double rewards.
- [x] **END-02** Let the restored road and several towns react visibly to victory. Revisit Father, Mira, Fern and two families. Journal entries distinguish completed story, unpaid rewards, missing discoveries and repeatable activities.
- [x] **END-03** Give players a route through outstanding hunts, wards, recipes, treasure and optional dungeons from the victory save. Check max-level rewards, duplicate crafting materials and useful gold sinks. Keep the original final fight replayable.

**END-01 evidence** — [Three save states and checks](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/docs/story.md#quest-order-audit-and-victory-saves) · [rematch test](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/tests/castle_rematch.py) · [repeat-clear recording](https://github.com/JasonStarbuck110/Dawnvale/blob/d45673a1cc4e3f79558e1646fdcecdf4fd24bd266d6e453cf05cb1ce1f7b15fe/docs/story/rematch.mp4). The browser checks used synthetic saves and scripted final hits. Each rematch kept the original story and payment state, granted ordinary loot once and skipped the ending. Full combat balance still needs playtesting.

**END-02 and END-03 evidence** — [The blue post and victory journal](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/docs/after-nightspire.md) · [browser checks](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/tests/after_nightspire.py) · [castle rematch checks](https://github.com/JasonStarbuck110/Dawnvale/blob/be82e2379d0e52f89a055808c263d23e3052f8f4e7c397917c3e054dfdecec75/tests/castle_rematch.py). The test covers returning families, grouped payments, seven guardians, 24 wards, 25 outdoor chests, eight grotto destinations, landmarks, a hidden dungeon, duplicate materials, crafting, purchases and level 75 receipts. Checks used simulated saves and four Chromium viewport sizes. Verify the experience on a phone and assess the economy in ordinary play.

### Proposed after the core game is stable

- [ ] **EX-01** Offer optional rematches with altered arena patterns and cosmetic trophies. Prototype one fight and measure participation before scaling it to the roster.
- [ ] **EX-02** Design an optional postgame dungeon with a distinct traversal rule, authored treasure rooms and an elemental superboss. Give every permanent class a neutral victory route. Avoid a new mandatory grind to reach it.
- [ ] **EX-03** Evaluate legendary sets and additional relic collections after comparing single-item power. Limit stacking and keep multiple viable builds.
- [ ] **EX-04** Decide whether New Game Plus improves replay. Define carryover, fresh quest state, separate save, warning, cancellation and rollback. Never erase the completed hero implicitly.
- [ ] **EX-05** Review demand for expanded guilds, crafting professions or additional settlements. Estimate the extra content and maintenance before adding any to a release.

**Exit evidence** — victorious save fixtures, a repeat-clear recording, cap checks and a recorded scope decision for each optional idea. A deferred feature stays open.

### Optional builds · 2027-01-01

The [activity checklist](14-life-on-the-road.md) records implemented parts of EX-01–05. [Development record · 5ebc7cd](https://github.com/JasonStarbuck110/Dawnvale/blob/5ebc7cdf40608786271cdf110b9451ae5ccd6bfe82c362c2e2095cc879032b45/docs/safeguards/README.md) explains the tests. Full balance, adoption and replay decisions remain open.

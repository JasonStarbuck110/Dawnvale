# Phase 3 · Movement, sound and rendering

Open **Menu → Sound** and lower **Footsteps** to hear fights and treasure more clearly. The default 100% keeps the previous footstep volume. The slider works within **Effects**, so muting effects silences all footsteps. Closing a preview returns to the current area. Rapid previews now keep at most one outgoing fade. Muting and leaving the tab cancel pending impacts.

| Portrait | Landscape with readable text |
|---|---|
| ![Sound menu at 320 by 568](mixer-320.png) | ![Sound menu at 568 by 320](mixer-568.png) |

Each pair of strides advances four walking poses. Slowing down also slows the animation. Walking against a wall stops the cycle. A foot landing can leave a grass, snow, dust or water mark, even with audio off. Fast travel no longer stamps a footprint on arrival.

**Reduce motion** still shows the walk cycle and attacks. It removes hero bobbing and drifting weather, steadies river glints and keeps splash rings from expanding. See the [combat and controls checks](../combat-readability/README.md) for the previous part of this pass.

## Performance observations

One consecutive pair of local runs in headless Chromium 156.0.8078.79, Linux, 390 × 844 emulated touch viewport. The baseline is development build `5d65fe1`. Both tests warm each scene with ten calls and time synchronous JavaScript and canvas submissions with the regular frame loop suspended. The two town samples include movement and combat updates at a fixed time step. The final boss sample redraws a volley without advancing the encounter.

| Sample | Calls | Mean ms before → after | 95th percentile ms before → after | HUD mutations before → after |
|---|---:|---:|---:|---:|
| Idle hotbar | 3,000 | 0.021 → 0.002 | 0.1 → 0.0 | 18,000 → 0 |
| Full HUD | 500 | 0.081 → 0.047 | 0.2 → 0.1 | 3,500 → 0 |
| Briarbrook | 100 | 4.419 → 2.158 | 12.5 → 10.1 | 700 → 0 |
| Frostwatch snow | 100 | 4.250 → 2.165 | 11.1 → 10.0 | 700 → 0 |
| Demon Lord volley | 100 | 0.487 → 0.194 | 0.8 → 0.5 | 900 → 0 |

The mutation count covers attribute and child changes inside the HUD. A zero time can mean the operation was shorter than the browser clock resolution. These samples exclude display presentation, network transfer and real device input. Local startup to the ready flag was 4.55 s and 4.07 s in this pair. Other runs took over 8 s. Host load varies, so no startup improvement is claimed.

Rendering now reuses projected sprite heights during sorting and drawing. At native height, adjacent foliage strips landing on the same horizontal pixel can use a single draw call. A comparison against the previous strip renderer covered 14 sprites at four fixed wind times, two directions and three scales. All 336 pixel buffers matched. Canvas image calls fell from 6,408 to 4,464 in that isolated comparison.

### Repeated travel

Six circuits of Sunmill, Rosehaven, Mossport, Emberleaf, Frostwatch, Tidefall and Briarbrook used the actual travel handler and one draw per arrival. Retained JavaScript heap after forced collection was 19.30, 19.24, 19.26, 19.34, 19.40 and 19.43 MiB. DOM node counts were 752, 753, 758, 758, 758 and 758. This short run excludes GPU buffers, native audio memory and peak process memory. **Cold travel still needs attention.** The first circuit took 67–212 ms per arrival, compared with 2–5 ms by the final circuit.

## Reproduce

Build with Python 3. The checks use Python Playwright and Chromium. Run measurements separately on an idle machine. Each accepts a standalone HTML path, so both builds can use the same harness.

```sh
python3 tools/build.py
git show 5d65fe1:Dawnvale.html > /tmp/dawnvale-before.html
python3 tests/frame_cost.py /tmp/dawnvale-before.html
python3 tests/frame_cost.py
python3 tests/travel_cost.py /tmp/dawnvale-before.html
python3 tests/travel_cost.py
```

Run these checks with `python3 tests/<name>.py`.

- **polish** checks stride timing, blocked movement, marks, hotbar changes, cooldown expiry, system motion settings and ten mixer layouts with 44 CSS pixel targets. The 30 FPS scheduler accepts 300 draws over ten simulated seconds at 30, 60, 75, 90, 120 and 144 Hz. This checks scheduling under ideal timing.
- **sound** and **foley** check title startup, gesture fallback, 25 tracks, volume persistence, effect routing, 63 abilities, surface cues and 100 enemy deaths.
- **stick**, **hero**, **hero_effects**, **combat_notes** and **safety** cover touch cancellation, input combinations, poses, gear, defeat, respawn, hazard timers, storage and both standalone entry points.

Still open for Phase 3 are physical device frame pacing and input latency, cold travel, longer memory tests, mobile audio interruptions, speaker and headphone listening, and a visual accessibility review during play. Release playthroughs remain a separate pass.

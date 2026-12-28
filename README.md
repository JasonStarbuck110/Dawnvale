# Dawnvale

**A browser-based fantasy action RPG focused on exploration, combat and character progression.**

![HTML5](https://img.shields.io/badge/HTML5-game-E34F26?logo=html5&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black) ![Status](https://img.shields.io/badge/status-in%20development-blue)

## About

Explore a fantasy world, battle enemies, discover dungeons, collect equipment and develop your character. Dawnvale is an actively developed independent game with desktop and mobile controls.

## Play online

[Play Dawnvale](https://jasonstarbuck110.github.io/Dawnvale/) · [Alternate game link](https://jasonstarbuck110.github.io/Dawnvale/Dawnvale.html)

[World map](docs/atlas.png) · [Exploration guide](Guide.md#reading-the-world-map) · [Story scenes and soundtrack](Guide.md#music-and-motion) · [Offline startup and connection help](Guide.md#playing-through-a-connection-outage)

Both links open the same game directly and share saves in the same browser profile. Choose **Continue** in the browser you used before. If you played both editions, select the hero by class, level and previous edition. Their progress stays separate. Either hero can use all the new features.

Open **Journal → Grotto trails** to track Lantern Grotto. Light both lamps, defeat the guards and open the chest. Solve the floor puzzle and challenge the keeper to unlock a permanent passage across the ridge. An old chest stays open and its seal is ready to solve.

## Getting started

1. Download or clone this repository.
2. Open `Dawnvale.html` in a modern browser.
3. Create a character and begin exploring.

Alternatively, serve the repository locally with `python3 -m http.server 8000` and open `http://localhost:8000/Dawnvale.html`.

## Build and test

Run `python3 tools/build.py` with Python 3 to rebuild the self-contained `Dawnvale.html` from `source/`. The build also writes an identical `index.html` and a matching `offline.js` service worker. Deploy all three files together. The standalone HTML still works by itself when opened locally. For the regression tests, see [TESTING.md](TESTING.md).

## Gameplay direction

- Real-time combat and assignable spell hotbar
- Character classes, skill progression and equipment
- Dungeon exploration, quests, loot and crafting
- Regional terrain, hills, cliffs and exploration routes
- Desktop keyboard and pointer controls, with touchscreen support

Features and balance are evolving; availability may differ between branches.

## Development roadmap

- Geography-first world generation and connected mountain ranges
- Improved environmental hazards and exploration rewards
- Navigation, combat and economy balancing
- Desktop and mobile regression testing

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Stable playable builds |
| `development` | Active development and testing |

Development changes are committed one file at a time and pushed before work begins on the next file. Stable releases are merged only after testing and owner approval.

## Feedback

Report bugs and suggestions through [GitHub Issues](https://github.com/JasonStarbuck110/Dawnvale/issues).

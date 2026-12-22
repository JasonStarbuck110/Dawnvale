# Dawnvale

**A browser-based fantasy action RPG focused on exploration, combat and character progression.**

![HTML5](https://img.shields.io/badge/HTML5-game-E34F26?logo=html5&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black) ![Status](https://img.shields.io/badge/status-in%20development-blue)

## About

Explore a fantasy world, battle enemies, discover dungeons, collect equipment and develop your character. Dawnvale is an actively developed independent game with desktop and mobile controls.

## Play online

[Play Storm & Wilds](https://jasonstarbuck110.github.io/Dawnvale/) · [Play Exploration](https://jasonstarbuck110.github.io/Dawnvale/exploration/)

Storm & Wilds is the main edition. Exploration is an alternate build based on Highlands. Open the Quest journal and choose **Grotto trails** to find the eight seal puzzles, keepers and tunnels. Swimming, boats and drops are also available in this edition. The two editions keep separate browser saves. Offline saves stay with the original browser and file location.

GitHub Pages serves the root of `main`. The root entry opens `Dawnvale.html`. The alternate game is self-contained in `exploration/index.html`.

## Getting started

1. Download or clone this repository.
2. Open `Dawnvale.html` in a modern browser.
3. Create a character and begin exploring.

Alternatively, serve the repository locally with `python3 -m http.server 8000` and open `http://localhost:8000/Dawnvale.html`.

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

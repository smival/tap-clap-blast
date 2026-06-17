# Tap-Clap Blast

A Blast puzzle prototype built with **Cocos Creator 2.4.11** (compatible with 2.4.x) and **TypeScript**.
No physics engine is used.

## Implemented

- Blast core mechanic (click a tile -> burn the connected same-color group)
- Score and remaining moves
- Win / lose conditions
- Gravity and refill (tiles fall down, empty cells refill from the top)
- Bomb booster (removes tiles in a square radius R)
- Teleport booster (swaps two selected tiles)
- Auto-shuffle up to 3 times when no moves are available (then lose)
- Logic / view separation
- Web build for desktop and mobile

## Architecture

Game logic is separated from the Cocos rendering layer:

```
Pure domain logic  ->  GameController (application)  ->  Cocos View / Animator
```

- **Domain layer** (`assets/Script/domain`, `assets/Script/config`, `assets/Script/game`)
  does not depend on `cc.Node`, `cc.Component` or any Cocos API. It owns board state,
  cluster search, remove/gravity/spawn, score, moves, boosters, shuffle and win/lose.
- **Cocos layer** (`assets/Script/cocos`) is responsible only for rendering, input,
  animations, HUD, popup and adaptive layout.
- `GameController` returns a `MoveResult` (pure data describing removed / moved / spawned /
  swapped / shuffled tiles + a `GameSnapshot`), which the view animates.

### Folder structure

```
assets/Script/
  config/   GameConfig.ts
  domain/   models + results + services/ (ClusterFinder, BoardMutator, GravityService,
            SpawnService, ScoreService, BoosterService, ShuffleService, WinLoseService, TileFactory)
  game/     GameController.ts
  cocos/    GameScene, BoardView, TileView, BoardAnimator, HudView,
            BoosterPanelView, PopupView, AssetRefs, GridLayout
```

## Booster rules

Boosters do **NOT** consume a regular move. Bomb and Teleport only decrement their own
counters (`bombCount` / `teleportCount`). `movesLeft` decreases only on a normal blast click.

## Configuration

All tuning lives in `assets/Script/config/GameConfig.ts` (`DEFAULT_GAME_CONFIG`):
board size, colors, `movesLimit`, `targetScore`, `minClusterSize`, `bombRadius`,
booster counts, `maxShuffleCount`, `scorePerTile`.

## How to run

1. Open the project in **Cocos Creator 2.4.11**.
2. Wire the scene (see "Editor setup" below) and open the game scene.
3. Press **Play** in the editor, or build for web.

## How to build

1. **Project > Build** (or the Build menu).
2. Platform: **Web Mobile**.
3. Build. Output goes to `build/web-mobile`.

## Deploy (GitHub Pages)

1. Build Web Mobile.
2. Publish the contents of `build/web-mobile` to a `gh-pages` branch (or `/docs`).
3. Cocos web builds use relative asset paths, so serving from a project subpath
   (`https://<user>.github.io/<repo>/`) works. If assets 404, make sure the build
   was published at the site root of the branch (no extra nested folder).

Deployed link: _TBD_

## Notes

- No physics engine is used; all motion is `cc.tween` based.
- Neighbours are 4-directional only (up / down / left / right).

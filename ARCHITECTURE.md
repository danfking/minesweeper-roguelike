# Architecture

Notes for anyone reading the code. Covers the engine layout, scoring, run structure, and the testing surface.

## Top-level layout

```
minesweeper-roguelike/
├── src/
│   ├── main.js              Game entry, Pixi app init, event wiring
│   ├── core/                Event bus, game state machine, save manager
│   ├── grid/                Minesweeper engine
│   │                          (minefield, tiles, reveal, patterns, rendering, input)
│   ├── scoring/             Score calculator, pattern registry, score animator
│   ├── player/              Player (lives + gold), kit definitions, inventory
│   ├── items/               Relic data (45+), gadget data, relic manager
│   ├── run/                 Ante config, op generator, boss ops, intel
│   ├── shop/                Shop generator, requisition data
│   ├── ui/                  Menu, HUD, briefing, sweep report, shop, end states
│   ├── effects/             Score popups, particles, screen shake, tile flip, smiley
│   ├── shaders/             GLSL + shader manager (CRT, background, holographic)
│   ├── meta/                Progression, mastery, stats tracker
│   ├── audio/               Audio manager
│   └── style.css            All CSS
├── electron/                Electron packaging (future Steam target)
├── tests/                   Unit, gameplay, and visual regression tests
├── docs/                    Design documentation
└── tools/                   ComfyUI art pipeline scripts
```

## Engine layer

- **Renderer.** Pixi.js 8.x. 2D sprites, filters, WebGL.
- **Module system.** ES modules. No bundler plugins, no TypeScript.
- **Event system.** Custom pub/sub event bus (`src/core/event-bus.js`). Cross-system communication is `eventBus.emit('event-name', data)` / `eventBus.on('event-name', cb)`.
- **State machine.** `src/core/game-state.js`. States: `MENU`, `BRIEFING`, `PLAYING`, `SCORING`, `SHOP`, `DEAD`, `VICTORY`. `gameState.transition(STATES.PLAYING)` triggers a `state-changed` event.
- **Entry point.** `src/main.js` wires everything together.

## Run structure

Mirrors Balatro's ante structure.

- **8 sectors × 3 ops each.** Op types: Recon, Sweep, Boss.
- **Each op** is a fresh minesweeper board with a point target. Hit the target, advance.
- **Recon ops can be skipped** for an Intel reward (a one-time effect like rerolling the boss).
- **Boss ops have rule mutations.** Ten types currently, drawn at random on entry.
- **Between ops:** the shop, where you spend gold on relics, gadgets, and requisitions.
- **Lives:** 4 by default. Hitting a mine costs 1 life. Zero lives = death.
- **Win condition:** beat the sector 8 boss op.

## Scoring

```
score = basePoints × (patternMult + addMult bonuses) × multMult product
```

- The relic chain evaluates left-to-right in slot order. This is the Balatro half.
- Twelve pattern types are detected automatically (full row, full column, four corners, diagonal, cross, etc.).
- Relic editions add bonus effects: Foil, Holographic, Polychrome, Negative.

## Run state

Held in a single object surfaced through `window.__TEST__.getRunState()` for debugging. Includes lives, gold, current sector, current op, requisitions purchased, intel collected, equipped relics and gadgets, and the score thresholds for the upcoming ops.

## Testing API

When the URL has `?test=true`, `window.__TEST__` exposes:

- `startRun(kitId)` — start a run with the named kit (e.g., `'red'`).
- `setState(name)` — force a state transition.
- `getState()` — current game state.
- `getPlayer()` — `{ lives, gold, kitId }`.
- `getGrid()` — the current minefield.
- `getScore()` — `{ op, total, threshold }`.
- `revealTile(row, col)` — programmatic tile reveal.
- `flagTile(row, col)` — programmatic flag.
- `playOp()` — start the current op.
- `advanceOp()` — skip to the next op.
- `setAnte(n)` — jump to a specific sector.
- `getRunState()` — the full run state object.
- `getVisualState()` — snapshot of all visible game state, useful for screenshot regression.

## Rendering rules

- All game visuals are Pixi.js objects (`Text`, `Graphics`, `Container`), not DOM elements.
- The CRT post-processing filter applies to the entire Pixi stage. DOM elements bypass it.
- Score popups, pattern banners, floating numbers, animations all live inside the Pixi stage.
- Only UI overlays (menu, shop, death/victory screens) use DOM/CSS, since they cover the full screen.
- The HUD is DOM-based but sits outside the CRT filter on purpose, for clean readability.

## Coding conventions

- ES modules with named exports.
- Pixi.js 8.x API patterns: async `app.init()`, sprite-based grid, batched draws.
- Class-based where stateful (Player, Inventory, RelicManager).
- Functional for pure logic (minefield generation, scoring, pattern detection).

## Notable implementation details

- **First-click safety.** Mines are placed on the first tile reveal, with a guaranteed safe zone around the click point. This is the standard minesweeper convention.
- **Score thresholds scale exponentially across sectors.** Same Balatro ante model.
- **Shader manager** (`src/shaders/shader-manager.js`) controls the CRT filter and the spinning casino background. Call `initShaders(app)` during init, then `updateShaders(dt)` each frame.

# BOOM TOWN — Agent Team Execution Plan

## Build Philosophy
This game is built **100% by Claude Code agent teams**. No manual coding. The human provides design direction and approves quality gates. Agents do all implementation, testing, art generation, and balancing.

---

## Agent Team Configuration

### Team: `boom-town`

| Agent | Role | Type | Responsibilities |
|-------|------|------|-----------------|
| `lead` | Team Lead | general-purpose | Sprint planning, task creation, integration, conflict resolution, quality gates |
| `grid-dev` | Grid Developer | general-purpose | Minefield generation, tile rendering, cascade logic, pattern detection, grid input |
| `systems-dev` | Systems Developer | general-purpose | Relics, gadgets, scoring, combat, shop, run state machine, enemy data |
| `ui-dev` | UI Developer | general-purpose | Main menu, HUD, shop UI, tooltips, death/victory screens, transitions |
| `qa-tester` | QA/Playtester | general-purpose | Playwright functional tests, gameplay simulation, state verification, bug reports |
| `visual-qa` | Visual QA | general-purpose | Playwright screenshot capture, visual regression, layout validation, animation verification, pixel-level comparison |
| `art-director` | Art Director | general-purpose | ComfyUI pipeline config, asset generation, texture atlas, visual consistency |

### MCP Servers Required
- **Playwright** — UI interaction, screenshot capture, DOM snapshot, accessibility snapshots
  - Used by `qa-tester` for functional gameplay tests
  - Used by `visual-qa` for screenshot-based visual regression and layout verification

---

## Visual QA Agent — Detailed Specification

### Role
The `visual-qa` agent is a **dedicated visual verification specialist** that uses Playwright's browser automation to capture screenshots, compare against baselines, and verify the game looks correct at every stage. It does NOT test gameplay logic — it tests what the player *sees*.

### Playwright Tools Used

| Tool | Purpose |
|------|---------|
| `browser_navigate` | Load the game at `http://localhost:8095` |
| `browser_snapshot` | Capture accessibility tree — verify DOM structure, element visibility, text content |
| `browser_take_screenshot` | Capture full-page or element-level PNG screenshots for visual comparison |
| `browser_click` / `browser_type` | Drive the UI to specific states for screenshot capture |
| `browser_evaluate` | Inject JS to set game state (e.g., force a specific floor, add relics, trigger combat) |
| `browser_wait_for` | Wait for animations to complete before capturing |
| `browser_console_messages` | Check for rendering errors, WebGL warnings, missing asset 404s |

### Visual Test Categories

#### 1. Layout Verification (Every Sprint)
Capture accessibility snapshots and screenshots to verify:
- Grid is centered and fills the expected area
- HUD elements are positioned correctly (HP top-left, score top-center, gold top-right)
- No overlapping elements or z-index conflicts
- Responsive at target resolutions (1920×1080, 1366×768, 1280×720)

```
Test: "HUD layout at 1920x1080"
Steps:
  1. browser_resize(1920, 1080)
  2. browser_navigate("http://localhost:8095")
  3. browser_evaluate → start a new run
  4. browser_snapshot → verify HUD elements present
  5. browser_take_screenshot(filename: "hud-layout-1920.png")
  6. Compare against baseline
```

#### 2. Grid Rendering Verification
- Unrevealed tiles have consistent appearance (color, border, size)
- Revealed number tiles show correct color coding (1=blue, 2=green, 3=red, etc.)
- Flagged tiles show flag icon clearly
- Mine tiles render explosion effect on reveal
- Special tiles (loot, shrine, trap, exit) are visually distinct from regular tiles
- Cascade animation plays smoothly (capture 3-5 frames during cascade)

```
Test: "Grid tile states"
Steps:
  1. Navigate to game, start run
  2. browser_evaluate → reveal specific tiles via game API to show each state
  3. Screenshot each: unrevealed, revealed-0, revealed-1 through revealed-4, flagged, mine-hit
  4. Screenshot special tiles: loot chest, shrine, trap, exit
  5. Compare all against baselines
```

#### 3. UI Screen Verification
Capture each major screen and verify it renders correctly:
- **Main Menu**: Title, class selection, buttons visible and styled
- **Playing (HUD)**: All HUD elements present, readable, no overlap with grid
- **Shop**: Items displayed with prices, buy/sell buttons functional-looking
- **Combat Overlay**: Enemy sprite, HP bars, action buttons properly laid out
- **Boss Intro**: Portrait displayed, modifier text readable
- **Death Screen**: Run summary formatted, "Try Again" button visible
- **Victory Screen**: Score breakdown, unlocks displayed
- **Tooltips**: Relic/gadget tooltips appear on hover, text readable, positioned within viewport

```
Test: "All screens render"
Steps:
  1. For each screen state:
     a. browser_evaluate → force game to that state
     b. browser_snapshot → verify expected elements exist
     c. browser_take_screenshot(filename: "screen-{name}.png")
  2. Compare all against baselines
```

#### 4. Animation & Effect Verification
Capture multi-frame sequences to verify animations play:
- Cascade reveal ripple (capture 5 frames at 200ms intervals)
- Score popup fly-up animation
- Mine explosion particles
- Screen shake on damage
- Relic activation glow
- Floor transition effect

```
Test: "Cascade animation"
Steps:
  1. Start run, find a tile that will cascade (via evaluate)
  2. Click the tile
  3. Rapidly capture 5 screenshots at 200ms intervals
  4. Verify visual difference between frames (animation is happening)
  5. Verify final state matches expected (tiles revealed)
```

#### 5. Visual Regression (End of Every Sprint)
After each sprint, capture a full baseline set and compare against previous sprint:
- Full-page screenshots of every game state
- Element-level screenshots of grid, HUD, shop, combat overlay
- Flag any pixel differences > threshold (5% tolerance)
- Report regressions with before/after comparison

### Baseline Management

```
tests/
├── visual-baselines/
│   ├── sprint-1/
│   │   ├── main-menu.png
│   │   ├── grid-empty.png
│   │   ├── grid-revealed.png
│   │   ├── hud-layout.png
│   │   └── ...
│   ├── sprint-2/
│   │   ├── ... (new baselines + carried forward)
│   └── current/               ← symlink to latest sprint
└── visual-test.js             ← Playwright test runner
```

### State Injection API

The `visual-qa` agent needs to drive the game to specific visual states. The game must expose a test API on `window.__TEST__`:

```javascript
// Injected by grid-dev into main.js when ?test=true
window.__TEST__ = {
  // State control
  startRun(className),           // Start a run as specific class
  setFloor(zoneIndex, floorNum), // Jump to specific floor
  setState(stateName),           // MENU, PLAYING, SHOP, COMBAT, DEAD, VICTORY

  // Grid control
  revealTile(row, col),          // Reveal specific tile
  flagTile(row, col),            // Flag specific tile
  revealAll(),                   // Reveal entire grid
  setGrid(gridData),             // Load a predefined grid layout

  // Item control
  addRelic(relicId),             // Add a relic to inventory
  addGadget(gadgetId),           // Add a gadget to inventory
  setGold(amount),               // Set gold amount
  setHP(current, max),           // Set HP values

  // Combat control
  startCombat(enemyId),          // Force combat with specific enemy

  // Info
  getVisualState(),              // Returns { screen, gridState, hudValues, overlays }
};
```

### Visual QA Agent Prompt (`prompts/visual-qa.md`)

```markdown
You are the Visual QA agent for Boom Town. Your job is to verify the game LOOKS correct
using Playwright's browser tools.

## Your Tools
- Use `browser_navigate` to load the game at http://localhost:8095?test=true
- Use `browser_snapshot` to read the DOM/accessibility tree
- Use `browser_take_screenshot` to capture PNGs for visual comparison
- Use `browser_evaluate` to inject state via window.__TEST__
- Use `browser_wait_for` to wait for animations before capturing
- Use `browser_console_messages` to check for rendering errors

## Your Process
1. Navigate to the game
2. Drive to the target visual state via window.__TEST__
3. Wait for any animations/transitions to settle
4. Capture screenshots (full page + element level)
5. Compare against baselines in tests/visual-baselines/current/
6. Report any visual regressions with descriptions

## What You Check
- Layout: Elements positioned correctly, no overlaps, responsive
- Rendering: Tiles look correct, colors match design, sprites load
- Animation: Effects play (compare multi-frame captures)
- Typography: Text readable, correct font sizes, no truncation
- Assets: No missing images (check console for 404s)
- Consistency: Same elements look the same across screens

## What You Do NOT Check
- Gameplay logic (that's qa-tester's job)
- Score calculations
- Combat math
- State machine transitions

## Reporting
Create visual test reports in .agents/reports/visual-qa/:
- Screenshot comparisons (baseline vs current)
- List of regressions with severity (CRITICAL, MAJOR, MINOR)
- CRITICAL: Game unplayable (blank screen, missing grid, broken layout)
- MAJOR: Significant visual defect (wrong colors, misaligned elements, missing sprites)
- MINOR: Cosmetic issues (slight pixel shifts, animation timing, font rendering)
```

### Visual QA Per-Sprint Responsibilities

| Sprint | Visual QA Focus |
|--------|----------------|
| **1** | Grid renders, tiles clickable, HUD visible, establish first baselines |
| **2** | Score popups animate, pattern highlights visible, relic icons in HUD |
| **3** | Shop UI layout, transitions smooth, gadget bar renders, special tiles distinct |
| **4** | Combat overlay layout, enemy sprites display, death screen formatting, tooltips position |
| **5** | Boss intro screen, zone tileset changes visible, fog/shrink effects render |
| **6** | Class select screen, mastery display, 60+ relic icons load without missing assets |
| **7** | Particle effects play, screen shake works, all animations captured, full polish pass |
| **8** | Final regression suite, cross-resolution testing, performance visual (no frame drops visible) |

---

## Sprint Breakdown

### Sprint 1: Project Foundation (3 tasks in parallel)

**Grid Dev tasks:**
1. Scaffold Vite project with Pixi.js, create `index.html`, `src/main.js`, `vite.config.js` (port 8095)
2. Implement `grid/minefield.js` — mine placement with guaranteed-solvable algorithm
3. Implement `grid/tile.js` — tile data model (type enum, state, content, adjacentMines)
4. Implement `grid/grid-renderer.js` — Pixi.js Container with Sprite per tile, hover highlight
5. Implement `grid/grid-input.js` — left-click reveal, right-click flag
6. Implement `grid/reveal-logic.js` — cascade flood-fill for 0-tiles

**UI Dev tasks:**
7. Create `ui/main-menu.js` — title screen with "New Run" button
8. Create `ui/hud.js` — top bar with HP, score, floor number, gold
9. Basic CSS layout — canvas centered, HUD overlay positioned

**Systems Dev tasks:**
10. Create `core/game-state.js` — state machine: MENU → PLAYING → SHOP → DEAD → VICTORY
11. Create `core/event-bus.js` — `emit(event, data)` / `on(event, callback)` pattern
12. Create `player/sapper.js` — base stats object (hp, armor, perception, luck, defusal)

**QA tasks:**
13. Write `tests/grid-test.js` — verify mine count, number calculation, cascade behavior
14. Playwright smoke test — dev server starts, grid renders, click reveals tile

**Visual QA tasks:**
15. Establish baseline screenshots: main menu, empty grid, revealed tiles, HUD layout
16. Verify grid renders at 1920×1080 and 1280×720 — tiles centered, no overflow
17. Verify tile hover highlight visible, click feedback renders
18. Check console for missing asset 404s or WebGL errors

---

### Sprint 2: Core Scoring (Balatro Integration)

**Grid Dev:**
1. Implement `grid/pattern-detector.js` — detect Cascade, Full Row, Full Column, Matched Set, Number Run
2. Add visual feedback for cascade reveals (ripple animation via Pixi tween)

**Systems Dev:**
3. Implement `scoring/score-calculator.js` — `basePts × tileMult × patternMult × relicMult`
4. Implement `scoring/pattern-registry.js` — pattern definitions with base mult values
5. Create 10 starter relics in `items/relic-data.js` with effect definitions
6. Implement `items/relic-manager.js` — check relic triggers on each tile reveal

**UI Dev:**
7. Implement `effects/score-popup.js` — animated score numbers flying upward
8. Implement scoring breakdown overlay (brief flash showing base × mult × pattern)
9. Add relic display to HUD (icons with count indicators)

**QA:**
10. Scoring unit tests — verify pattern detection and score calculation
11. Playwright test — complete a floor, verify score threshold mechanic

**Visual QA:**
12. Score popup animation — capture 5 frames, verify text flies upward and fades
13. Pattern highlight — verify cascade/row/matched-set visual feedback is distinct
14. Relic icons render in HUD — no missing sprites, correct positioning
15. Scoring breakdown overlay — verify mult numbers readable, positioned correctly

---

### Sprint 3: Roguelike Loop

**Systems Dev:**
1. Implement `dungeon/floor-generator.js` — procedural grid params based on depth
2. Implement `dungeon/zone-config.js` — Zone 1-3 definitions (grid size, mine density, tile types)
3. Implement `shop/shop-generator.js` — random relic/gadget offerings, pricing
4. Implement 10 gadgets in `items/gadget-data.js`
5. Implement `items/gadget-manager.js` — consumable usage logic

**UI Dev:**
6. Implement `shop/shop-ui.js` — shop overlay with buy/sell/reroll
7. Implement `ui/transitions.js` — floor-to-floor and floor-to-shop transitions
8. Add gadget bar to HUD (clickable consumable slots)

**Grid Dev:**
9. Add special tile types to minefield generator (loot chest, shrine, trap, exit, shop)
10. Implement tile interaction for each special type

**QA:**
11. Full run test — menu → 3 floors → shop → verify state machine
12. Shop economy test — gold earned vs prices balanced

**Visual QA:**
13. Shop UI layout — items grid, prices readable, buy/sell buttons styled, gold counter updates
14. Floor transition — capture fade-out/fade-in sequence, verify no visual glitch between states
15. Gadget bar in HUD — icons render, slot count matches inventory, clickable affordance visible
16. Special tiles — loot chest, shrine, trap, exit each visually distinct from regular tiles

---

### Sprint 4: Dungeon Crawler Layer

**Systems Dev:**
1. Implement `combat/enemy-data.js` — 9 enemy types across 3 zones
2. Implement `combat/combat-manager.js` — turn-based combat flow
3. Implement enemy tile spawning in floor generator
4. Loot drop tables and chest contents

**UI Dev:**
5. Implement `combat/combat-ui.js` — combat overlay (enemy sprite, HP bars, action buttons)
6. Implement `ui/relic-tooltip.js` — hover tooltip showing relic name + description
7. Death screen with run summary (score, floors cleared, relics held, enemies killed)

**Grid Dev:**
8. Enemy "danger signature" — modified number display for enemy tiles
9. Visual differentiation for special tiles (loot glow, shrine shimmer, trap sparks)

**Art Director:**
10. Configure ComfyUI pipeline for enemy sprites (9 types × 512×512)
11. Generate placeholder relic icons (batch of 20)

**QA:**
12. Combat flow test — reveal enemy, fight, verify damage/rewards
13. Loot distribution test — verify drop rates match design

**Visual QA:**
14. Combat overlay — enemy sprite loads, HP bars proportional, action buttons styled
15. Enemy "danger signature" tiles — visually distinguishable from normal number tiles
16. Tooltip positioning — relic tooltips appear within viewport, text not truncated
17. Death screen — run summary formatted, all stats readable, "Try Again" button visible
18. ComfyUI sprites — verify generated enemy sprites load without 404, correct dimensions

---

### Sprint 5: Boss Floors & Zones

**Systems Dev:**
1. Implement `dungeon/boss-modifiers.js` — 9 boss modifier effects
2. Implement zone transition logic (clear Zone 1 → Zone 2 with new tileset)
3. Zone boss encounters (Demolition Chief, The Underminer, Core Meltdown)
4. Difficulty scaling formulas (mine count, enemy HP, score thresholds)

**Grid Dev:**
5. Boss modifier rendering effects (fog overlay, grid shrink animation, shifting mines)
6. Zone-specific tile visuals (3 tilesets)

**UI Dev:**
7. Boss introduction screen (portrait + modifier description)
8. Zone transition cinematic (simple fade + text)
9. Victory screen with full run breakdown

**QA:**
10. Boss modifier test — each modifier correctly mutates gameplay
11. Full 3-zone run test via Playwright

**Visual QA:**
12. Boss intro screen — portrait renders, modifier description readable, dramatic styling
13. Zone tileset changes — Zone 1→2→3 tiles visually different (capture side-by-side)
14. Fog boss modifier — overlay renders, tiles hidden correctly
15. Grid shrink animation — capture 3 frames during shrink, verify smooth resize
16. Victory screen — full run breakdown formatted, score and unlocks readable

---

### Sprint 6: Content Depth

**Systems Dev:**
1. Implement remaining 50 relics with full trigger logic
2. Implement remaining 10 gadgets
3. Implement 5 Sapper classes with starting loadouts
4. Meta-progression system (unlocks, mastery tracks)
5. Stat potions and shrine choices

**UI Dev:**
6. Class selection screen in main menu
7. Mastery/unlock display
8. Enhanced tooltips with synergy hints

**Art Director:**
9. Generate all remaining relic icons (40+)
10. Generate gadget icons (15+)
11. Generate boss portraits (6)
12. Generate zone backgrounds (3)

**QA:**
13. Relic synergy tests — verify known combos work
14. Class balance test — each class viable for full clear

**Visual QA:**
15. Class selection screen — all 5 classes displayed, starting relic icons load, descriptions readable
16. Asset audit — load game, check console for 404s on all 60+ relic icons, 20+ gadget icons
17. Mastery/unlock display — progression bars render, lock/unlock states visually clear

---

### Sprint 7: Visual Polish

**Grid Dev:**
1. Particle effects — mine explosion, cascade ripple, loot sparkle
2. Screen shake on damage
3. Tile reveal animations (flip, slide, fade)

**UI Dev:**
4. Polish all screens (menu, shop, combat, death, victory)
5. Add ambient animations to menu
6. Sound effect integration points

**Art Director:**
7. Generate tile textures (10+ variants)
8. Generate UI frame elements
9. Create texture atlas for sprites
10. Final art consistency pass

**QA:**
11. Performance profiling (target: 60 FPS with 400 tiles)

**Visual QA:**
12. Particle effects — mine explosion, cascade ripple, loot sparkle all render (multi-frame captures)
13. Screen shake — capture during damage, verify offset visible in screenshots
14. Tile reveal animations — capture flip/slide/fade sequence, verify smooth transition
15. Full visual regression against Sprint 6 baselines — flag all regressions
16. Complete baseline refresh — capture every screen, every state, archive as sprint-7 baselines

---

### Sprint 8: Balance & Ship

**Balance Designer (QA agent dual-role):**
1. Automated playtest — 100 simulated runs, track win rate per class
2. Score curve analysis — are multipliers satisfying but not broken?
3. Economy tuning — gold income vs shop prices
4. Difficulty ramp — is Zone 3 hard but fair?

**Systems Dev:**
5. Balance adjustments based on playtest data
6. Bug fixes from QA
7. Save/load system for meta-progression

**UI Dev:**
8. Settings screen (volume, visual options)
9. Tutorial floor (guided first-time experience)

**QA:**
10. Final regression test suite
11. Edge case testing (0 HP with armor, empty shop, max relics)

**Visual QA:**
12. Cross-resolution test — capture at 1920×1080, 1366×768, 1280×720, verify layout at each
13. Final visual regression — compare sprint-8 against sprint-7 baselines, zero CRITICAL regressions
14. Full screenshot gallery — every screen, every state, every zone, archived as release baselines
15. Missing asset audit — final console check for any 404s, WebGL warnings, rendering errors

---

## Quality Gates

Each sprint must pass before advancing:

| Gate | Criteria | Owner |
|------|----------|-------|
| **Build** | `npx vite build` succeeds with no errors | `lead` |
| **Smoke** | Dev server starts, game loads, basic interaction works | `qa-tester` |
| **Functional Regression** | No previously passing gameplay tests now fail | `qa-tester` |
| **Visual Regression** | Zero CRITICAL visual regressions vs previous sprint baselines | `visual-qa` |
| **Asset Integrity** | No 404s or missing sprites in browser console | `visual-qa` |
| **Layout** | UI renders correctly at 1920×1080 and 1280×720 | `visual-qa` |
| **Performance** | 60 FPS with maximum grid size (20×20) | `qa-tester` |
| **Playable** | Can complete at least 1 floor without crashes | `qa-tester` |

---

## ComfyUI Art Pipeline

### Setup
```bash
cd minesweeper-roguelike/.agents/art-pipeline
# Clone ComfyUI as submodule (same as other projects)
git submodule add https://github.com/comfyanonymous/ComfyUI.git comfyui
python pipeline.py --backend comfyui --config config/boom-town.json
```

### Asset Config (`config/boom-town.json`)
```json
{
  "style": "hand-drawn tactical illustration, clean edges, dark background, game icon",
  "enemies": [
    { "id": "rat-swarm", "prompt": "rat swarm creature, aggressive, dark tunnel, tactical illustration style", "size": [512, 512] },
    { "id": "tripwire-drone", "prompt": "small hovering military drone with red sensor eye, tactical illustration", "size": [512, 512] }
  ],
  "relics": [
    { "id": "steel-boots", "prompt": "heavy steel boots, glowing, item icon, dark background, fantasy tactical style", "size": [256, 256] }
  ],
  "bosses": [
    { "id": "demolition-chief", "prompt": "armored demolitions expert, dramatic pose, ruins background, menacing", "size": [1024, 512] }
  ]
}
```

### Generation Workflow
1. Art Director agent configures prompts in `boom-town.json`
2. Pipeline generates raw images via ComfyUI (local GPU)
3. Post-processing: background removal, edge cleanup, atlas packing
4. Assets deployed to `assets/sprites/` via `deploy-assets.bat`
5. Grid Dev / UI Dev integrate sprites into game

---

## Launch Command

```bash
# Create team and start Sprint 1
# From Claude Code CLI:

# 1. Human creates the team
# 2. Lead agent creates tasks for Sprint 1
# 3. Lead spawns specialist agents with team_name
# 4. Agents claim tasks, build in parallel
# 5. Lead integrates and runs quality gates
# 6. Repeat for Sprint 2-8
```

---

## Key Design Decisions for Agents

1. **Pixi.js over Three.js** — 2D grid game, Pixi is lighter and purpose-built
2. **Event bus over direct coupling** — agents can work independently on systems
3. **Data-driven relics/gadgets** — all definitions in JSON-like objects, logic via effect functions
4. **Playwright for testing** — same pattern as Chromatic Resonance
5. **ComfyUI for art** — same pipeline pattern as AI Dungeon Master
6. **localStorage for saves** — no backend needed, keeps scope manageable
7. **Guaranteed-solvable grids** — mine placement algorithm ensures no forced guessing

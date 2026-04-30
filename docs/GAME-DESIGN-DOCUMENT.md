# Minesweeper Roguelike: BOOM TOWN
## Game Design Document v1.0

> A roguelike deckbuilder where Minesweeper IS the dungeon. Combine Balatro's modifier stacking with Minesweeper's deduction to create a game about calculated risk, explosive combos, and pushing your luck.

---

## 1. ELEVATOR PITCH

**"Balatro meets Minesweeper meets Dungeon Crawler"**

You're a Sapper delving into procedurally generated minefields (dungeons). Each floor is a Minesweeper grid, but instead of just finding mines, you're:
- **Scoring points** by revealing tiles (like playing poker hands in Balatro)
- **Fighting enemies** hidden in the grid
- **Collecting Relics** (Balatro's Jokers) that warp the rules
- **Using Gadgets** (Balatro's Tarot/Planet cards) to manipulate the board
- **Surviving Boss Floors** with mutated rules
- **Building synergies** across a full run

Death is permanent. Your score determines your legacy.

---

## 2. CORE GAMEPLAY LOOP

```
┌─────────────────────────────────────────────────────┐
│                    RUN START                          │
│  Choose starting Sapper class + 1 starter Relic      │
└──────────────────────┬──────────────────────────────┘
                       │
          ┌────────────▼────────────┐
          │     FLOOR (Minefield)    │◄──────────────┐
          │                          │               │
          │  1. Reveal tiles         │               │
          │  2. Fight enemies        │               │
          │  3. Find loot            │               │
          │  4. Hit score threshold  │               │
          │  5. Find exit staircase  │               │
          └────────────┬─────────────┘               │
                       │                              │
          ┌────────────▼────────────┐                │
          │        SHOP             │                │
          │                         │                │
          │  Buy/sell Relics        │                │
          │  Buy Gadgets            │                │
          │  Upgrade stats          │                │
          │  Reroll offerings       │                │
          └────────────┬────────────┘                │
                       │                              │
          ┌────────────▼────────────┐                │
          │   BOSS FLOOR? (every 3) │───── No ───────┘
          │                         │
          │   Yes: Modified rules   │
          │   Beat boss to advance  │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │   NEXT ZONE (3 total)   │
          │   New tileset + enemies │
          │   Harder modifiers      │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │   VICTORY or DEATH      │
          │   Score → Leaderboard   │
          │   Unlock new Relics     │
          └─────────────────────────┘
```

---

## 3. THE GRID — MINESWEEPER AS DUNGEON

### 3.1 Grid Basics

Each floor is a Minesweeper grid (scales with depth):
- **Zone 1** (Outskirts): 8×8, 10 mines → 12×12, 18 mines
- **Zone 2** (Underground): 12×12, 20 mines → 16×16, 35 mines
- **Zone 3** (The Core): 16×16, 40 mines → 20×20, 60 mines

### 3.2 Tile Types (Beyond Classic Minesweeper)

| Tile | Icon | Effect |
|------|------|--------|
| **Empty (0)** | ○ | Chain reveal — cascading safe zone |
| **Number (1-8)** | ① ② ③ | Adjacent mine count — standard deduction |
| **Mine** | 💣 | Damage on reveal (NOT instant death!) |
| **Enemy** | 👾 | Hidden — revealed by adjacent numbers. Triggers combat |
| **Loot Chest** | 📦 | Gold, Gadgets, or Relics |
| **Trap** | ⚡ | Debuff (poison, blind, slow) |
| **Shrine** | 🏛️ | Choose 1 of 3 blessings (stat boost, heal, reveal) |
| **Exit** | 🚪 | Staircase to next floor (locked until score threshold met) |
| **Shop Tile** | 🛒 | Mini-shop with 2 random items (rare spawn) |

### 3.3 The Scoring System (Balatro Influence)

**This is the heart of the game.** Every tile reveal contributes to your score. The key insight from Balatro: *the fun is in multiplying numbers to absurd heights.*

#### Base Tile Scores
| Tile | Base Points |
|------|-------------|
| Empty (0) | 5 pts |
| Number 1 | 10 pts |
| Number 2 | 15 pts |
| Number 3 | 25 pts |
| Number 4 | 40 pts |
| Number 5 | 60 pts |
| Number 6+ | 80+ pts |
| Enemy killed | 50-200 pts |
| Loot opened | 30 pts |

#### Reveal Patterns (Like Poker Hands in Balatro)

Revealing tiles in specific patterns triggers **Pattern Bonuses** — massive multipliers:

| Pattern | Requirement | Bonus |
|---------|-------------|-------|
| **Cascade** | Reveal 10+ tiles in one click (chain 0s) | ×2 mult |
| **Full Row** | Clear an entire row | ×3 mult |
| **Full Column** | Clear an entire column | ×3 mult |
| **Number Run** | Reveal 1-2-3-4 in sequence | ×2.5 mult |
| **Matched Set** | Reveal 3+ of same number adjacently | ×2 per extra |
| **Perfect Corner** | Clear all 4 corners of the grid | ×4 mult |
| **Safe Sweep** | Clear 20 tiles without hitting a mine | ×1.5 mult |
| **Mine Dancer** | Flag 3+ mines correctly in a row | ×2 mult |
| **Deduction Chain** | Logically deduce and flag 5+ mines | ×3 mult |
| **Full Clear** | Reveal every non-mine tile | ×5 mult |

#### Score Formula (Balatro-style stacking)
```
Floor Score = Σ(Base Points × Tile Mult) × Pattern Mult × Relic Mult × Combo Mult
```

Each floor has a **Score Threshold** to unlock the exit. Exceed it for bonus gold.

---

## 4. RELICS (Balatro's JOKERS)

Relics are persistent passive modifiers that last the entire run. You can hold up to 5 (expandable). This is where the Balatro magic lives — **finding broken combos.**

### 4.1 Relic Rarities
- **Common** (white): Simple stat boosts
- **Uncommon** (green): Conditional bonuses
- **Rare** (blue): Rule-bending effects
- **Legendary** (gold): Game-warping synergies

### 4.2 Sample Relics (60+ planned)

#### Common
| Relic | Effect |
|-------|--------|
| **Steel Boots** | Mines deal 1 less damage |
| **Lucky Coin** | +10% gold from all sources |
| **Scope Lens** | Numbers within 2 tiles of cursor shown faintly |
| **Thick Gloves** | +5 base HP |
| **Pocket Watch** | +1 Gadget slot |

#### Uncommon
| Relic | Effect |
|-------|--------|
| **Chain Lightning** | Cascades also reveal 1 adjacent non-zero tile |
| **Treasure Map** | Loot chests glow through unrevealed tiles |
| **Danger Sense** | First mine hit per floor deals 0 damage |
| **Number Cruncher** | +×0.5 mult for every "3" tile revealed |
| **Corner Scout** | All corner tiles auto-revealed at floor start |

#### Rare
| Relic | Effect |
|-------|--------|
| **Mirror Shield** | Mine damage reflected back — kills adjacent enemy |
| **Probability Engine** | Show mine probability as heat overlay |
| **Cascade Amplifier** | Cascades grant +×1 mult per 5 tiles revealed |
| **Golden Detector** | Flagged mines award gold instead of just preventing damage |
| **Void Walker** | Can walk through 1 mine per floor (doesn't trigger) |

#### Legendary
| Relic | Effect |
|-------|--------|
| **The Cartographer** | Start each floor with 25% of tiles pre-revealed |
| **Entropy Engine** | Every 10th reveal triggers a random effect (cascade, loot, enemy, heal) |
| **Mine Eater** | Hitting mines HEALS you but removes ×1 mult permanently |
| **The Gambler** | Double all scores, but double all damage taken |
| **Schrödinger's Flag** | Flagged tiles have 50% chance to become loot instead of mines |

### 4.3 Relic Synergies (The Balatro Secret Sauce)

The real depth comes from combining relics:

- **Number Cruncher** + **Matched Set pattern** = Massive mult stacking on 3-tiles
- **Chain Lightning** + **Cascade Amplifier** = Enormous cascades worth thousands of points
- **Mine Eater** + **Danger Sense** = First mine heals, no mult loss on first hit
- **Golden Detector** + **Probability Engine** = See mines → flag them → get gold
- **The Gambler** + **Steel Boots** = Double score, but boots mitigate the doubled damage

---

## 5. GADGETS (Balatro's TAROT/PLANET CARDS)

Gadgets are consumable, single-use items. You carry up to 3 (expandable).

### 5.1 Manipulation Gadgets (Tarot equivalent — modify the board)
| Gadget | Effect |
|--------|--------|
| **Sonar Pulse** | Reveal all tiles in a 3×3 area (mines shown but not triggered) |
| **Mine Relocator** | Move 1 mine to a random empty tile |
| **Tile Transmuter** | Convert a mine into a loot chest |
| **Row Scanner** | Reveal if a row has 0, 1, 2, or 3+ mines |
| **Column Freeze** | Freeze a column — frozen mines can't damage you |

### 5.2 Power Gadgets (Planet equivalent — level up patterns)
| Gadget | Effect |
|--------|--------|
| **Cascade Trainer** | Permanently +×0.5 mult to Cascade pattern |
| **Row Mastery** | Permanently +×1 mult to Full Row pattern |
| **Mine Expert** | Permanently +×0.5 to Mine Dancer pattern |
| **Lucky Strike** | Next pattern triggered awards double gold |
| **Score Doubler** | Double the score of the next 10 tiles revealed |

### 5.3 Combat Gadgets
| Gadget | Effect |
|--------|--------|
| **Frag Grenade** | Deal 30 damage to revealed enemy |
| **Smoke Bomb** | Skip enemy's next attack |
| **Med Kit** | Heal 15 HP |
| **EMP** | Disable all traps on current floor |
| **Airstrike** | Destroy 3 random mines on the board |

---

## 6. DUNGEON CRAWLER LAYER

### 6.1 The Sapper (Player Character)

Stats:
- **HP** (Health): Die at 0. Mines and enemies deal damage.
- **Armor**: Reduces incoming damage by flat amount.
- **Perception**: Increases "safe reveal" radius (0→1→2 tiles of guaranteed-safe info).
- **Luck**: Increases loot quality, shop offerings, and cascade chain length.
- **Defusal**: % chance to auto-defuse a mine on reveal (5% base).

### 6.2 Sapper Classes (Starting Builds)

| Class | HP | Special | Starting Relic |
|-------|-----|---------|----------------|
| **Demolitionist** | 80 | Mines deal -2 damage | Steel Boots |
| **Scout** | 60 | Start with 3×3 center revealed | Scope Lens |
| **Gambler** | 70 | +25% gold, -10% HP | Lucky Coin |
| **Engineer** | 65 | Start with 2 Gadgets | Pocket Watch |
| **Veteran** | 100 | No special, but 100 HP | Thick Gloves |

### 6.3 Enemies (Hidden in the Grid)

Enemies occupy tiles that show modified numbers (their "danger signature"). When revealed, combat begins.

#### Enemy Types by Zone

**Zone 1 — Outskirts (abandoned facility)**
| Enemy | HP | Damage | Behavior |
|-------|-----|--------|----------|
| Rat Swarm | 10 | 3 | Attacks immediately |
| Tripwire Drone | 15 | 5 | Reveals adjacent mine on death |
| Scavenger | 20 | 4 | Steals 1 Gadget on hit |

**Zone 2 — Underground (flooded mines)**
| Enemy | HP | Damage | Behavior |
|-------|-----|--------|----------|
| Cave Spider | 25 | 6 | Poisons (2 dmg/turn for 3 turns) |
| Corrupted Miner | 35 | 8 | Armored (takes half damage) |
| Mimic Chest | 30 | 10 | Disguised as loot until revealed |

**Zone 3 — The Core (unstable reactor)**
| Enemy | HP | Damage | Behavior |
|-------|-----|--------|----------|
| Meltdown Elemental | 50 | 12 | Spawns 2 extra mines on death |
| Security Automaton | 60 | 8 | Attacks twice per turn |
| The Warden (Boss) | 150 | 15 | Phase boss — 3 phases, mutates grid |

### 6.4 Combat System

Combat is **turn-based and grid-integrated**:

1. **Reveal an enemy tile** → Combat starts
2. **Your turn**: Use weapon (base damage + Perception bonus) OR use a Combat Gadget
3. **Enemy turn**: Attacks you (reduced by Armor)
4. **Repeat** until enemy dies or you die
5. **Reward**: Gold + XP + chance for Gadget/Relic drop

Weapons are tied to your class and upgrade via the shop. Combat is intentionally simple — the grid IS the main game, combat is the spice.

### 6.5 Loot System

| Source | Drops |
|--------|-------|
| Enemies | Gold (5-25), Gadget (20%), Relic (5%) |
| Loot Chests | Gold (10-50), Gadget (40%), Relic (10%), Stat Potion (30%) |
| Shrines | Choose 1 of 3: Heal, Stat Boost, Free Gadget |
| Boss Kill | Guaranteed Relic + 100 gold + Stat Upgrade |
| Full Clear | Bonus Relic + 200 gold |

---

## 7. BOSS FLOORS (Balatro's BOSS BLINDS)

Every 3rd floor is a Boss Floor with **mutated rules**:

### 7.1 Boss Modifiers (like Balatro's boss blind effects)

| Boss | Modifier | Strategy |
|------|----------|----------|
| **The Fog** | All numbers hidden until adjacent tile revealed | Pure deduction |
| **Minefield Commander** | +50% more mines than normal | Flag carefully |
| **The Shifter** | Mines move 1 tile every 5 reveals | Speed + adaptation |
| **Blackout** | No cascading — 0-tiles don't chain | Methodical clearing |
| **The Mimic** | All loot chests are actually enemies | Beware "good" tiles |
| **Probability Storm** | Numbers randomly ±1 from true value | Statistical thinking |
| **The Compressor** | Grid shrinks by 1 row/col every 10 reveals | Time pressure |
| **Mirror Floor** | Grid is symmetric — reveal one side, other auto-reveals | Exploit symmetry |
| **The Collector** | Cannot use Gadgets this floor | Pure skill check |

### 7.2 Zone Bosses (appear at end of each zone)

| Zone | Boss | Mechanic |
|------|------|----------|
| 1 | **Demolition Chief** | Plants mines in already-cleared areas |
| 2 | **The Underminer** | Floor has 2 layers — clear top grid, then bottom grid |
| 3 | **Core Meltdown** | Timer — clear the grid before reactor explodes |

---

## 8. META-PROGRESSION (Between Runs)

### 8.1 Unlockables

- **New Relics**: Unlock by meeting conditions (clear Zone 2, kill 50 enemies, etc.)
- **New Sapper Classes**: Unlock by beating the game with each class
- **Challenges**: Modified runs (e.g., "No Gadgets", "1 HP", "Mines do double damage")
- **Cosmetics**: Grid themes, Sapper skins, mine/flag animations

### 8.2 Mastery System

Each Pattern has a mastery track (like Balatro's planet card leveling):
- Cascade Lv.1 → Lv.10: Each level increases base mult
- Mastery persists across runs (one of few permanent upgrades)

---

## 9. VISUAL DESIGN & ART DIRECTION

### 9.1 Art Style: "Tactical Blueprint"

A clean, readable UI-forward style that makes information dense but beautiful:
- **Grid**: Paper/blueprint texture background with clean cell borders
- **Tiles**: Flat colored with subtle texture — revealed tiles lighter than hidden
- **Numbers**: Bold, color-coded (classic Minesweeper colors, enhanced)
- **Mines**: Glowing red/orange with particle effects on detonation
- **Enemies**: Hand-drawn style sprites (ComfyUI generated)
- **Relics**: Detailed item icons with glow effects based on rarity
- **UI**: Clean panels with parchment/metal textures

### 9.2 ComfyUI Pipeline Assets

| Asset Type | Size | Count | Style Prompt Direction |
|------------|------|-------|----------------------|
| Enemy sprites | 512×512 | 15-20 | Hand-drawn tactical illustration, clean edges |
| Relic icons | 256×256 | 60+ | Detailed item icon, dark background, glow rim |
| Gadget icons | 256×256 | 20+ | Technical diagram style, blueprint aesthetic |
| Boss portraits | 1024×512 | 6 | Dramatic, menacing, environmental context |
| Zone backgrounds | 1920×1080 | 3 | Atmospheric establishing shots |
| Tile textures | 128×128 | 10+ | Subtle paper/metal/stone textures |
| UI elements | Various | 20+ | Parchment, metal frames, buttons |

### 9.3 Visual Feedback

- **Cascade reveal**: Tiles ripple outward with satisfying wave animation
- **Mine hit**: Screen shake, red flash, particle explosion
- **Pattern scored**: Big number flies up with mult breakdown (like Balatro's scoring animation)
- **Relic activation**: Brief glow + icon pulse when relic triggers
- **Enemy reveal**: Tile cracks open, enemy sprite rises up
- **Boss entrance**: Full-screen dramatic reveal

---

## 10. TECH STACK

### 10.1 Core Stack
```
├── Vite 6.x              — Build tool + dev server
├── Three.js 0.170+       — 3D rendering (even for 2D game — particle effects, transitions)
│   OR Pixi.js 8.x        — 2D-first option (lighter weight, better for grid game)
├── ES Modules             — Standard module system
├── HTML5 Canvas/WebGL     — Rendering target
└── localStorage           — Save data / meta-progression
```

**Recommendation: Pixi.js** for this game. The grid-based nature, 2D sprites, and UI-heavy design are better suited to a 2D renderer. Three.js is overkill here. Pixi.js offers:
- Sprite batching for hundreds of tiles
- Built-in interaction events per tile
- Particle systems via @pixi/particle-emitter
- Text rendering for score popups
- Filters for visual effects (bloom, glow, blur)

### 10.2 Project Structure
```
minesweeper-roguelike/
├── package.json
├── vite.config.js              (port 8095)
├── index.html
├── CLAUDE.md                   # Agent instructions
│
├── src/
│   ├── main.js                 # Entry point, app init
│   ├── core/
│   │   ├── game-state.js       # Run state machine
│   │   ├── event-bus.js        # Custom event system
│   │   └── save-manager.js     # localStorage persistence
│   │
│   ├── grid/
│   │   ├── minefield.js        # Grid generation + mine placement
│   │   ├── tile.js             # Tile data model (type, state, content)
│   │   ├── grid-renderer.js    # Pixi.js grid rendering
│   │   ├── grid-input.js       # Click/flag/hover handling
│   │   ├── reveal-logic.js     # Cascade + chain reveal
│   │   └── pattern-detector.js # Score pattern recognition
│   │
│   ├── scoring/
│   │   ├── score-calculator.js # Base × mult × relic × pattern
│   │   ├── pattern-registry.js # All pattern definitions
│   │   └── score-display.js    # Animated score popups
│   │
│   ├── dungeon/
│   │   ├── floor-generator.js  # Procedural floor gen
│   │   ├── zone-config.js      # Zone 1-3 definitions
│   │   ├── boss-modifiers.js   # Boss floor rule mutations
│   │   └── enemy-spawner.js    # Enemy placement in grid
│   │
│   ├── combat/
│   │   ├── combat-manager.js   # Turn-based combat flow
│   │   ├── enemy-data.js       # Enemy definitions
│   │   └── combat-ui.js        # Combat overlay
│   │
│   ├── items/
│   │   ├── relic-data.js       # 60+ relic definitions
│   │   ├── relic-manager.js    # Active relic tracking + trigger logic
│   │   ├── gadget-data.js      # 20+ gadget definitions
│   │   └── gadget-manager.js   # Consumable usage
│   │
│   ├── player/
│   │   ├── sapper.js           # Player stats + class
│   │   ├── classes.js          # Class definitions
│   │   └── inventory.js        # Relic + Gadget inventory
│   │
│   ├── shop/
│   │   ├── shop-generator.js   # Random shop offerings
│   │   └── shop-ui.js          # Shop overlay
│   │
│   ├── ui/
│   │   ├── main-menu.js        # Title + class select
│   │   ├── hud.js              # In-game HUD (HP, score, relics, gadgets)
│   │   ├── death-screen.js     # Run summary
│   │   ├── victory-screen.js   # Win summary
│   │   ├── relic-tooltip.js    # Hover tooltip for relics
│   │   └── transitions.js      # Floor/zone transitions
│   │
│   ├── effects/
│   │   ├── particles.js        # Mine explosion, cascade ripple
│   │   ├── screen-shake.js     # Damage feedback
│   │   └── score-popup.js      # Flying score numbers
│   │
│   ├── audio/
│   │   ├── sound-manager.js    # SFX + music
│   │   └── sfx-data.js         # Sound definitions
│   │
│   └── meta/
│       ├── progression.js      # Unlock tracking
│       ├── stats-tracker.js    # Run statistics
│       └── mastery.js          # Pattern mastery levels
│
├── assets/
│   ├── sprites/                # ComfyUI generated
│   │   ├── enemies/
│   │   ├── relics/
│   │   ├── gadgets/
│   │   └── bosses/
│   ├── textures/               # Tile textures, backgrounds
│   ├── ui/                     # UI frames, buttons
│   └── audio/                  # SFX + music (procedural or royalty-free)
│
├── .agents/
│   ├── config.json             # Sprint orchestration config
│   ├── ORCHESTRATOR.md         # Agent team workflow
│   ├── prompts/
│   │   ├── lead.md             # Team lead prompt
│   │   ├── grid-developer.md   # Grid/minesweeper specialist
│   │   ├── systems-developer.md# Relics/scoring/items
│   │   ├── ui-developer.md     # UI/UX specialist
│   │   ├── art-director.md     # ComfyUI pipeline
│   │   ├── qa-playtester.md    # Playwright testing
│   │   └── balance-designer.md # Tuning & balance
│   ├── scripts/
│   │   ├── playtest.js         # Automated gameplay testing
│   │   └── screenshot.js       # Visual capture
│   ├── state/                  # Agent state files
│   ├── art-pipeline/
│   │   ├── comfyui/            # Git submodule
│   │   ├── config/
│   │   │   └── boom-town.json  # Asset generation config
│   │   ├── pipeline.py
│   │   └── output/
│   └── reports/
│
├── tests/
│   ├── grid-test.js            # Minefield generation
│   ├── scoring-test.js         # Pattern detection + scoring
│   ├── combat-test.js          # Combat flow
│   └── visual-test.js          # Playwright visual regression
│
└── docs/
    ├── GAME-DESIGN-DOCUMENT.md # This file
    ├── BALANCE-SHEET.md        # Number tuning reference
    └── ART-BRIEF.md            # ComfyUI prompt reference
```

---

## 11. AGENT TEAM STRUCTURE

### 11.1 Team Composition (6 agents)

```
┌─────────────────────────────────────────────────────┐
│                   TEAM LEAD                          │
│  Coordinates sprints, reviews PRs, manages backlog   │
│  Agent type: general-purpose                         │
└──────────┬──────────────────────────────┬────────────┘
           │                              │
    ┌──────▼──────┐              ┌────────▼────────┐
    │ GRID DEV    │              │ SYSTEMS DEV     │
    │             │              │                 │
    │ Minefield   │              │ Relics          │
    │ Tiles       │              │ Gadgets         │
    │ Reveal      │              │ Scoring         │
    │ Patterns    │              │ Combat          │
    │ Rendering   │              │ Shop            │
    └─────────────┘              └─────────────────┘
           │                              │
    ┌──────▼──────┐              ┌────────▼────────┐
    │ UI DEV      │              │ ART DIRECTOR    │
    │             │              │                 │
    │ Main menu   │              │ ComfyUI pipe    │
    │ HUD         │              │ Sprite gen      │
    │ Shop UI     │              │ Texture atlas   │
    │ Tooltips    │              │ Visual style    │
    └─────────────┘              └─────────────────┘
           │                              │
    ┌──────▼──────┐              ┌────────▼────────┐
    │ QA TESTER   │              │ BALANCE DESIGNER│
    │             │              │                 │
    │ Playwright  │              │ Score curves    │
    │ Smoke tests │              │ Relic balance   │
    │ Regression  │              │ Difficulty ramp │
    │ Bug reports │              │ Economy tuning  │
    └─────────────┘              └─────────────────┘
```

### 11.2 Sprint Workflow

```
Sprint N (target: 2-3 hours per sprint)
│
├── Phase 1: PLAN (15 min)
│   └── Lead creates tasks, assigns to agents
│
├── Phase 2: BUILD (90 min, parallel)
│   ├── Grid Dev: Implements grid features
│   ├── Systems Dev: Implements game systems
│   ├── UI Dev: Builds UI components
│   └── Art Director: Generates assets via ComfyUI
│
├── Phase 3: INTEGRATE (30 min)
│   └── Lead merges work, resolves conflicts
│
├── Phase 4: TEST (30 min)
│   ├── QA Tester: Playwright smoke tests
│   └── Balance Designer: Play balance review
│
├── Phase 5: REVIEW (15 min)
│   └── Lead: Sprint summary, next sprint plan
│
└── GATE: Quality check before next sprint
```

### 11.3 Implementation Sprints (Suggested Order)

**Sprint 1: Foundation**
- [ ] Project scaffold (Vite + Pixi.js + structure)
- [ ] Basic grid rendering (tiles, hover, click)
- [ ] Mine generation + number calculation
- [ ] Cascade reveal logic
- [ ] Basic HUD (score, HP)

**Sprint 2: Core Minesweeper**
- [ ] Flagging system
- [ ] Pattern detection (Cascade, Full Row, Matched Set)
- [ ] Score calculation with mult stacking
- [ ] Score display with animations
- [ ] Win/lose conditions per floor

**Sprint 3: Roguelike Layer**
- [ ] Floor generator (progressive difficulty)
- [ ] Run state machine (menu → floor → shop → repeat)
- [ ] Shop system (buy/sell relics, gadgets)
- [ ] 10 starter relics with trigger logic
- [ ] Player stats (HP, armor, perception, luck, defusal)

**Sprint 4: Dungeon Crawler**
- [ ] Enemy tiles + reveal behavior
- [ ] Turn-based combat system
- [ ] Loot chest tiles
- [ ] Shrine tiles
- [ ] Trap tiles
- [ ] 5 enemy types

**Sprint 5: Boss Floors**
- [ ] Boss modifier system
- [ ] 3 boss modifiers implemented
- [ ] Zone transitions (visual + mechanical)
- [ ] Zone boss encounters
- [ ] Difficulty scaling

**Sprint 6: Depth & Polish**
- [ ] 30 more relics with synergy design
- [ ] 15 gadgets
- [ ] 5 Sapper classes
- [ ] Meta-progression (unlocks, mastery)
- [ ] Sound effects + music

**Sprint 7: Art & Visual Polish**
- [ ] ComfyUI asset generation (enemies, relics, gadgets)
- [ ] Particle effects (explosions, cascades, score popups)
- [ ] Screen transitions
- [ ] Tooltip system
- [ ] Death/victory screens with run summary

**Sprint 8: Balance & QA**
- [ ] Automated playtest via Playwright
- [ ] Score curve analysis
- [ ] Relic balance pass
- [ ] Difficulty tuning
- [ ] Bug fix sprint

---

## 12. WHY THIS DESIGN WORKS

### Balatro Lessons Applied
1. **Simple base mechanics** (Minesweeper is universally known) + **deep modifier system** (Relics)
2. **Score multiplication** feels incredible — watching numbers stack
3. **Meaningful choices**: Which Relics to keep? Which Gadgets to use? Risk vs. safe play?
4. **Synergy discovery**: The "aha!" moment of finding a broken combo
5. **Boss blinds** → Boss Modifiers: Forces adaptation, can't rely on one strategy
6. **Shop economy**: Gold is tight, forcing trade-offs
7. **Run variance**: Each run plays differently due to Relic/Gadget RNG

### Minesweeper Lessons Preserved
1. **Deduction is satisfying** — logical reasoning to identify mines
2. **Cascades feel great** — the rush of a big chain reveal
3. **Risk management** — that 50/50 guess on the last tile
4. **Clean information display** — numbers tell you everything you need

### Dungeon Crawler Addition
1. **Narrative frame**: You're not just solving puzzles, you're *exploring*
2. **Enemy variety**: Breaks up the deduction with action
3. **Loot motivation**: "One more floor" for that next Relic
4. **Stat investment**: RPG progression adds another decision axis
5. **Boss fights**: Climactic moments that test mastery

---

## 13. RISKS & MITIGATIONS

| Risk | Mitigation |
|------|-----------|
| Minesweeper can feel unfair (50/50 guesses) | Gadgets like Sonar Pulse eliminate guessing; Perception stat reveals safe tiles; mine placement algorithm guarantees solvable grids |
| Too complex for new players | Tutorial floor with guided reveals; simple first Zone; complexity ramps gradually |
| Combat interrupts flow | Combat is fast (2-3 turns max); can be auto-resolved with Combat Gadgets |
| Relic balance issues | Data-driven balancing; all values in config files; automated playtest tracking |
| Grid rendering performance | Pixi.js handles 400+ tiles easily; sprite batching; minimal per-frame updates |
| Art pipeline bottleneck | ComfyUI batch generation; placeholder sprites for development; art is non-blocking |

---

## APPENDIX A: COMPARISON TABLE

| Feature | Minesweeper | Balatro | Boom Town |
|---------|-------------|---------|-----------|
| Core mechanic | Deduction grid | Card hands | Deduction grid |
| Scoring | Binary (win/lose) | Mult stacking | Mult stacking |
| Modifiers | None | Jokers (passive) | Relics (passive) |
| Consumables | None | Tarot/Planet | Gadgets |
| Bosses | None | Boss Blinds | Boss Modifiers |
| Progression | None | Unlocks | Unlocks + Mastery |
| RPG elements | None | None | Stats + Classes + Combat |
| Meta | None | Stakes | Challenges + Mastery |

---

## APPENDIX B: NAMING

**Working title: BOOM TOWN**
Alternative names considered:
- Sweep & Sorcery
- Minefield Maverick
- Detonate & Dominate
- The Last Sapper
- Grid Delver
- Boom Town (leading candidate — memorable, punchy, thematic)

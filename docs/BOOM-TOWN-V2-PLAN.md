# BOOM TOWN v2 — Complete Game Plan
## Minesweeper + Balatro Roguelike for Steam

> **"Windows 95 meets Las Vegas"** — Classic Minesweeper's deduction wrapped in Balatro's
> intoxicating score-multiplication loop, packaged as a roguelike with deep meta-progression.

---

## 1. VISION & IDENTITY

### The Elevator Pitch
You play Minesweeper. But every tile reveal scores points. Patterns multiply your score.
Relics (Balatro's Jokers) warp the rules. Between minefields, you shop for more power.
Boss minefields mutate the rules. Death is permanent. The numbers go up. Way up.

### Visual Identity: "Win95 × Vegas"
The game looks like someone put a CRT monitor running Windows Minesweeper inside a
Las Vegas casino. The juxtaposition IS the brand:

- **Classic Minesweeper DNA**: Gray beveled tiles, pixel numbers in classic blue/green/red,
  the iconic smiley face, right-click flags, the satisfying cascade reveal
- **Balatro's juice layer**: CRT scanline shader, spinning geometric GLSL backgrounds,
  holographic card effects on Relics, casino-chip score counters that roll up with
  satisfying clicks, screen shake, particle explosions
- **The mashup aesthetic**: A Win95 dialog box that says "SCORE: ×47.5 MULT" with
  neon glow bleeding through the edges. Minesweeper tiles that flip like playing cards.
  A smiley face that wears sunglasses when your multiplier hits ×10.

### Art Style Direction
```
┌────────────────────────────────────────────────────────────┐
│  BALATRO INFLUENCE          MINESWEEPER INFLUENCE          │
│  ─────────────────          ─────────────────────          │
│  CRT shader overlay         Gray beveled 3D tiles          │
│  Spinning GLSL background   Pixel number font (1-8)        │
│  Card-flip animations       Smiley face status indicator   │
│  Holographic foil effects   Right-click flag mechanic      │
│  Casino chip scoring        Mine sprite (classic bomb)      │
│  Neon accent lighting       Clean grid layout              │
│  Dark background            Windows 95 button bevels       │
│  "Numbers go up" juice      Information-dense display      │
│                                                            │
│  COMBINED → "Retro-casino minesweeper"                     │
│  Dark background with CRT glow, beveled tiles that         │
│  flip like cards, pixel numbers with neon trails,          │
│  spinning shader behind the grid, score counters           │
│  that explode with particles on big multipliers            │
└────────────────────────────────────────────────────────────┘
```

---

## 2. THE "30 SECONDS OF FUN" — CORE DOPAMINE LOOP

This is the single most important design element. Every decision serves this loop.

### The Micro-Loop (15-25 seconds, repeats continuously)

```
 ASSESS (2-3s)          CLICK (instant)         CASCADE (2-4s)
 ┌──────────┐           ┌──────────┐           ┌──────────────┐
 │ Look at  │           │ Click a  │           │ Tiles ripple  │
 │ numbers, │    ──►    │ tile     │    ──►    │ outward,      │
 │ deduce   │           │          │           │ revealing     │
 │ safe     │           │          │           │ chain         │
 │ spots    │           │          │           │              │
 └──────────┘           └──────────┘           └──────┬───────┘
                                                      │
                                                      ▼
 DECISION (2-3s)        RELIC PROC (2-3s)       SCORE (3-5s)
 ┌──────────┐           ┌──────────────┐       ┌──────────────┐
 │ Where    │           │ Relic icons  │       │ Pattern      │
 │ next?    │    ◄──    │ glow and     │  ◄──  │ detected!    │
 │ Risk or  │           │ fire, adding │       │ Base × Tile  │
 │ safe?    │           │ more mults   │       │ × Pattern    │
 │          │           │              │       │ × Relic mult │
 └──────────┘           └──────────────┘       │ = BIG NUMBER │
                                               │ flies up!    │
                                               └──────────────┘
```

### Why This Loop Is Addictive

1. **Variable ratio reinforcement**: You don't know which click will trigger the big cascade.
   Could be 3 tiles. Could be 47. The uncertainty IS the dopamine.

2. **Immediate transparent feedback**: Every click shows EXACTLY what it earned. Base points
   accumulate visually, multipliers stack left-to-right (like Balatro's joker sequence),
   and the total rolls up with satisfying audio clicks.

3. **Numbers go up exponentially**: A click worth 15 points in Floor 1 becomes 15,000 by
   Floor 9 with the right Relic build. The acceleration is intoxicating.

4. **Deduction mastery**: Unlike pure gambling, Minesweeper rewards SKILL. Correctly deducing
   mine positions through logic feels earned. The scoring system rewards that skill with
   multiplicative bonuses (Mine Dancer, Deduction Chain patterns).

5. **The smiley feedback**: Classic Minesweeper's smiley face returns as a moment-to-moment
   mood indicator. Neutral during play, surprised during cascades, sunglasses on big scores,
   worried when HP is low, dead on mine hit. Instant emotional read.

### The Macro-Loop (3-5 minutes per floor)

```
FLOOR START                PLAY MINEFIELD              FLOOR END
┌──────────┐              ┌──────────────┐            ┌──────────┐
│ See grid │              │ 15-25s micro │            │ Score    │
│ size,    │     ──►      │ loops until  │    ──►     │ tally    │
│ mine     │              │ threshold    │            │ vs       │
│ count,   │              │ reached or   │            │ threshold│
│ any boss │              │ HP = 0       │            │          │
│ modifier │              │              │            │          │
└──────────┘              └──────────────┘            └────┬─────┘
                                                          │
                                                          ▼
                          SHOP (1-2 min)              NEXT FLOOR
                          ┌──────────────┐            ┌──────────┐
                          │ Browse relics│            │ Grid     │
                          │ and gadgets  │    ──►     │ gets     │
                          │ Build your   │            │ bigger,  │
                          │ combo engine │            │ more     │
                          │ Sell/buy/    │            │ mines,   │
                          │ reroll       │            │ higher   │
                          │              │            │ threshold│
                          └──────────────┘            └──────────┘
```

### The Run Arc (20-40 minutes total)

```
ZONE 1: OUTSKIRTS (Floors 1-3)     Easy grids, learning relics, building foundation
    Boss Floor 3: First rule mutation

ZONE 2: UNDERGROUND (Floors 4-6)   Medium grids, synergies emerging, economy decisions
    Boss Floor 6: Serious challenge

ZONE 3: THE CORE (Floors 7-9)      Large grids, full relic engine online, high stakes
    Boss Floor 9: Final exam — does your build scale?

VICTORY or DEATH → Meta-progression → "One more run"
```

---

## 3. SCORING SYSTEM — THE HEART OF THE GAME

### Philosophy
Scoring must feel EXACTLY like Balatro's hand scoring:
- You see the base points accumulate
- Then multipliers fire one by one, left to right
- Each multiplier visually transforms the running total
- The final number is revealed with fanfare proportional to its size

### Score Formula
```
Floor Score = Σ per reveal:
  (Base Tile Points)
  × (Tile Enhancement Mult, if any)
  × (Pattern Mult, if pattern triggered)
  × (Relic Mult Chain: relic1 × relic2 × ...)
  + (Flat Relic Bonuses)
```

### Base Tile Points (earned on every reveal)
| Tile Value | Points | Reasoning |
|------------|--------|-----------|
| 0 (empty)  | 5      | Common, but cascades make them add up |
| 1          | 10     | |
| 2          | 15     | |
| 3          | 25     | Higher numbers = riskier areas = more reward |
| 4          | 40     | |
| 5          | 60     | |
| 6+         | 85     | Rare, dangerous, jackpot |
| Flagged mine (correct) | 20 | Reward for correct deduction |

### Reveal Patterns (equivalent to Poker Hands)

These are the "hands" of Boom Town. Achieving them triggers bonus multipliers.
Patterns are LEVELED UP between runs via Mastery (meta-progression).

| Pattern | How to Trigger | Base Mult | Leveled Mult (Lv10) |
|---------|---------------|-----------|---------------------|
| **Cascade** | Reveal 8+ tiles from 1 click | ×2 | ×4 |
| **Mega Cascade** | Reveal 20+ tiles from 1 click | ×4 | ×8 |
| **Full Row** | Clear every tile in a row | ×3 | ×6 |
| **Full Column** | Clear every tile in a column | ×3 | ×6 |
| **Number Run** | Reveal 1-2-3-4 adjacent | ×2.5 | ×5 |
| **Matched Set** | 3+ same number adjacent | ×2 (+×1 per extra) | ×3 (+×1.5) |
| **Perfect Corner** | Clear all 4 grid corners | ×4 | ×7 |
| **Safe Sweep** | 20 reveals, 0 mines hit | ×1.5 | ×3 |
| **Mine Dancer** | Flag 3+ correct mines consecutively | ×2 | ×4 |
| **Deduction Chain** | Deduce and flag 5+ mines | ×3 | ×6 |
| **Full Clear** | Reveal every non-mine tile | ×5 | ×10 |
| **Lucky 7** | Reveal a "7" tile | ×7 (always) | ×7 |

### Score Display Animation (CRITICAL for feel)

When a pattern triggers, the scoring display must follow this exact sequence:

```
1. PATTERN NAME appears center-screen in large text
   "CASCADE ×2" with screen flash

2. Base points roll up tile by tile (fast, 50ms per tile)
   Each tile's points pop up at tile position then fly to score counter

3. Pattern mult applies visually
   Score counter DOUBLES with satisfying "ka-ching"

4. Relic chain fires left-to-right
   Each relic icon GLOWS when it fires
   Score counter updates after each relic
   "+×1.5" → "+×2" → "+50 chips" → "×3"

5. Final score SLAMS into the floor total
   Screen shake proportional to score magnitude
   Particle burst (bigger = more particles)

6. If new high for this pattern: "NEW BEST!" badge
```

### Score Thresholds

Each floor has a target score to unlock the exit. Exceeding it grants bonus gold.

| Floor | Base Threshold | Bonus Gold per 10% over |
|-------|---------------|------------------------|
| 1     | 500           | 5g |
| 2     | 1,200         | 8g |
| 3 (Boss) | 3,000     | 12g |
| 4     | 5,000         | 15g |
| 5     | 10,000        | 20g |
| 6 (Boss) | 25,000    | 30g |
| 7     | 50,000        | 40g |
| 8     | 100,000       | 50g |
| 9 (Boss) | 300,000   | 100g |

The exponential curve mirrors Balatro's ante scaling — early floors are achievable with
base scoring, late floors REQUIRE relic synergy engines.

---

## 4. RELICS — THE BUILD ENGINE

### Design Philosophy
Relics ARE the game. Like Balatro's Jokers, they transform basic Minesweeper from a
logic puzzle into a score-multiplication engine. The player's strategic depth comes
from building relic synergies.

### Relic Slots & Editions

- **5 relic slots** (expandable to 6 via Relic: Extra Pocket, or 7 via Legendary)
- **Relic editions** (like Balatro card editions):
  - **Standard**: Base effect
  - **Foil**: +100 flat points per trigger (visual: metallic shimmer)
  - **Holographic**: +5 flat mult per trigger (visual: rainbow shift)
  - **Polychrome**: ×1.5 mult per trigger (visual: oil-slick color shift)
  - **Negative**: Doesn't take a slot (visual: inverted colors)

### Relic Categories (70+ total)

#### Additive Chip Relics (+Points, early game value)
| Relic | Rarity | Effect |
|-------|--------|--------|
| **Copper Wire** | Common | +10 points per tile reveal |
| **Steel Beam** | Common | +25 points per "3" or higher tile |
| **Gold Nugget** | Uncommon | +50 points per flagged mine |
| **Diamond Drill** | Rare | +100 points per tile in a cascade |

#### Additive Mult Relics (+Mult, mid game value)
| Relic | Rarity | Effect |
|-------|--------|--------|
| **Magnifying Glass** | Common | +2 mult per pattern triggered |
| **Geiger Counter** | Uncommon | +3 mult per mine adjacent to revealed tile |
| **Blast Shield** | Uncommon | +4 mult when you reveal a tile with 4+ adjacent mines |
| **Veteran's Medal** | Rare | +1 mult per floor cleared (scales over run) |

#### Multiplicative Relics (×Mult, late game carries)
| Relic | Rarity | Effect |
|-------|--------|--------|
| **Cascade Amplifier** | Rare | ×1.5 mult if cascade reveals 10+ tiles |
| **Number Cruncher** | Rare | ×2 mult if 3+ same number revealed this floor |
| **The Gambler** | Legendary | ×3 mult on all scores, but mines deal double damage |
| **Entropy Engine** | Legendary | ×1.2 mult per relic you own (exponential with full slots!) |

#### Utility Relics (economy, survivability, QoL)
| Relic | Rarity | Effect |
|-------|--------|--------|
| **Steel Boots** | Common | Mines deal 2 less damage |
| **Lucky Coin** | Common | +15% gold from all sources |
| **Danger Sense** | Uncommon | First mine hit per floor deals 0 damage |
| **Probability Engine** | Rare | Show mine probability heatmap |
| **The Cartographer** | Legendary | Start each floor with 25% pre-revealed |
| **Void Walker** | Legendary | Walk through 1 mine per floor unharmed |

#### Scaling Relics (grow over the run)
| Relic | Rarity | Effect |
|-------|--------|--------|
| **Pattern Student** | Uncommon | Gains +0.5 mult permanently each time you trigger a pattern |
| **Mine Collector** | Rare | Gains +1 mult per mine correctly flagged this run |
| **Glass Cannon** | Rare | ×4 mult but 1/4 chance to shatter after each floor (gone forever) |
| **Schrödinger's Relic** | Legendary | Copies the effect of a random other relic each floor |

### Synergy Examples (The "Aha!" Moments)

**The Cascade Engine:**
Cascade Amplifier (×1.5 on 10+ cascade) + Chain Lightning (cascade extends +1 tile) +
Diamond Drill (+100 per cascade tile) = Enormous cascades that score thousands

**The Number Specialist:**
Number Cruncher (×2 on 3+ same number) + Matched Set pattern (×2 per extra match) +
Geiger Counter (+3 mult per adjacent mine) = Finding clusters of "3"s near mines = jackpot

**The Dangerous Gambler:**
The Gambler (×3 all scores, mines deal double) + Steel Boots (-2 mine damage) +
Danger Sense (first mine free) + Void Walker (1 free mine) = All the risk mitigation
needed to safely run a ×3 global multiplier

**The Glass Build:**
Glass Cannon (×4 but might shatter) + Probability Engine (see mine locations) +
The Cartographer (25% pre-revealed) = Minimize floor count needed, maximize each floor's
score to compensate if Glass Cannon breaks

---

## 5. GADGETS — TACTICAL CONSUMABLES

Carry up to 3 (expandable). Single use. These are your Tarot/Planet card equivalents.

### Board Manipulation
| Gadget | Cost | Effect |
|--------|------|--------|
| **Sonar Pulse** | 15g | Reveal all tiles in 3×3 area (mines shown, not triggered) |
| **Mine Relocator** | 20g | Move 1 mine to random empty tile |
| **Tile Transmuter** | 25g | Convert a mine into a loot chest |
| **Row Scanner** | 10g | Show mine count in a chosen row |
| **Column Freeze** | 15g | Frozen column — mines can't damage you there |
| **Safe Click** | 10g | Next click guaranteed not a mine (relocates if needed) |

### Pattern Levelers (Planet card equivalent)
| Gadget | Cost | Effect |
|--------|------|--------|
| **Cascade Manual** | 20g | Permanently +×0.5 to Cascade pattern |
| **Row Textbook** | 20g | Permanently +×0.5 to Full Row pattern |
| **Deduction Thesis** | 25g | Permanently +×0.5 to Deduction Chain pattern |
| **Sweep Guide** | 20g | Permanently +×0.5 to Safe Sweep pattern |

### Combat / Survival
| Gadget | Cost | Effect |
|--------|------|--------|
| **Med Kit** | 10g | Heal 15 HP |
| **Blast Suit** | 15g | Next mine hit deals 0 damage |
| **Frag Grenade** | 15g | Deal 30 damage to revealed enemy |
| **EMP** | 20g | Disable all traps on current floor |
| **Airstrike** | 30g | Destroy 3 random mines (removed from board) |

---

## 6. BOSSES — FORCED ADAPTATION

### Boss Modifier Design (Balatro Boss Blind equivalent)
Every 3rd floor has a boss modifier that changes the rules. Cannot be skipped.
Forces the player to evaluate whether their build can handle the constraint.

| Boss | Modifier | Counter-Strategy |
|------|----------|-----------------|
| **The Fog** | Numbers hidden until adjacent tile revealed | Systematic edge-first clearing |
| **Minefield Commander** | +50% more mines | Flag carefully, use Sonar Pulse |
| **The Shifter** | Mines move 1 tile every 5 reveals | Speed clearing, memorize patterns |
| **Blackout** | 0-tiles don't cascade (no chain reveal) | Methodical 1-by-1, pattern gadgets |
| **The Mimic** | All loot chests are enemies | Combat readiness, avoid "loot" |
| **Probability Storm** | Numbers randomly ±1 from truth | Statistical deduction, Sonar |
| **The Compressor** | Grid shrinks 1 row/col every 10 reveals | Speed + efficiency |
| **Mirror Floor** | Grid is symmetric — one side auto-reveals | Exploit the doubling |
| **The Collector** | Cannot use Gadgets this floor | Pure skill + relic reliance |

### Zone Final Bosses
| Zone | Boss | Special Mechanic |
|------|------|-----------------|
| 1 | **Demolition Chief** | Plants mines in already-cleared areas mid-floor |
| 2 | **The Underminer** | Two-layer grid — clear top, then bottom |
| 3 | **Core Meltdown** | Timer — 60 seconds to hit score threshold or explode |

---

## 7. META-PROGRESSION — SIMPLE START, DEEP COMPLEXITY

### First Run Experience
- Only 1 class available (Demolitionist — straightforward)
- Only 20 relics in the pool (the simplest ones)
- Only 10 gadgets available
- Tutorial floor teaches: click, flag, cascade, pattern scoring
- Estimated 15-20 minute run (likely death around Floor 4-6)

### Unlock Tiers (knowledge IS the meta-progression, but with tangible unlocks)

**Tier 1: "Getting Started" (Runs 1-5)**
- Unlock Scout class (reach Floor 3)
- Unlock 10 more relics (flagging, cascade, combat themed)
- Unlock pattern leveling (first pattern reaches Lv2)
- The player learns: scoring patterns, relic synergies, shop economy

**Tier 2: "Building Engines" (Runs 5-15)**
- Unlock Gambler class (reach Floor 6)
- Unlock Engineer class (beat Zone 1)
- Unlock 20 more relics (including first Legendary: The Cartographer)
- Unlock Relic Editions (Foil starts appearing in shops)
- Unlock Challenge mode: "No Gadgets" run
- The player learns: build archetypes, multiplicative scaling, boss adaptation

**Tier 3: "Breaking the Game" (Runs 15-30)**
- Unlock Veteran class (beat the game once)
- Unlock remaining 20+ relics (including degenerate combos)
- Unlock Holographic and Polychrome editions
- Unlock Endless mode (keep going past Floor 9)
- Unlock Challenge: "Glass Cannon Only", "Minimalist" (3 relic slots)
- The player learns: exponential scaling, relic-specific builds, speedrunning

**Tier 4: "Mastery" (Runs 30+)**
- All patterns can reach Lv10
- Negative edition relics start appearing
- Unlock Challenge: "The Core" (start at Zone 3), "Ironman" (1 HP, no healing)
- Leaderboard per class, per challenge, per seed
- The player has: full understanding, seeks optimization and challenge variation

### Mastery System (Persistent Pattern Leveling)
Each of the 12 patterns has a mastery track:
- Earn XP each time you trigger the pattern
- Each level increases the pattern's base multiplier
- This is the ONLY permanent power increase — keeps roguelike purity
  while giving a sense of progression
- Level curve: Lv1→2 = 5 triggers, Lv9→10 = 100 triggers (deep investment)

### Cosmetic Unlocks
- **Grid Themes**: Classic (Win95), Dark Mode, Blueprint, Neon, Retro Green
- **Smiley Variants**: Classic, Pixel, Emoji, Skull, Robot
- **Mine Skins**: Classic bomb, pixel mine, ticking clock, crystal, void orb
- **Tile Animations**: Standard, Card Flip, Dissolve, Glitch, Holographic
- **CRT Filter Intensity**: Off / Subtle / Classic / Heavy / Extreme

---

## 8. TECH STACK — STEAM-READY

### Core Architecture
```
┌─────────────────────────────────────────────────┐
│                   ELECTRON                       │
│  (Desktop shell for Steam distribution)          │
│  - Steam Overlay integration                     │
│  - Steam Achievements via steamworks.js          │
│  - Cloud Saves via Steam Cloud                   │
│  - Window management, fullscreen, minimize       │
│                                                  │
│  ┌─────────────────────────────────────────────┐ │
│  │              GAME (Web Stack)                │ │
│  │                                             │ │
│  │  Pixi.js 8.x ─── 2D rendering engine       │ │
│  │  Custom GLSL ─── CRT shader, backgrounds   │ │
│  │  Web Audio  ──── Sound engine               │ │
│  │  Vite 6.x  ──── Build tooling              │ │
│  │  ES Modules ──── Code organization          │ │
│  │  localStorage ── Save data (+ Steam Cloud)  │ │
│  │                                             │ │
│  └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### Why Electron (not Tauri)
- **Proven Steam track record**: Vampire Survivors, Balatro (LOVE2D but similar model),
  dozens of web-game-to-Steam ports use Electron successfully
- **steamworks.js**: Battle-tested Node.js bindings for Steam SDK
- **Consistent rendering**: Ships its own Chromium — no cross-platform WebView quirks
- **Custom GLSL shaders**: Full WebGL2 support guaranteed
- **Dev/prod parity**: `vite dev` for development, `vite build` + electron-builder for Steam

### Why Pixi.js 8.x (kept from v1)
- Purpose-built for 2D sprite games with grids
- Excellent sprite batching (400+ tiles at 60fps trivially)
- Custom filter/shader support for CRT and effects
- Built-in particle system via @pixi/particle-emitter
- Interaction events per-sprite (click, hover, drag)
- Mature, well-documented, large community

### GLSL Shaders (Balatro visual DNA)

**1. Background Shader** (Balatro's spinning geometric pattern)
```glsl
// Adapted from Balatro's background shader (public domain recreation)
// Pixelated UV → polar coords → trigonometric distortion → 3-color blend
// Parameters: spin_speed, color1, color2, color3, contrast, pixel_filter
```

**2. CRT Filter** (applied as Pixi.js post-processing filter)
```glsl
// Scanlines: sin(uv.y * resolution.y * 1.5) * intensity
// Chromatic aberration: RGB channel offset
// Vignette: darken toward edges
// Flicker: subtle brightness oscillation
// Curvature: barrel distortion on UV coordinates
```

**3. Tile Holographic Shader** (for Foil/Holo/Polychrome relic editions)
```glsl
// Foil: metallic reflection based on mouse position
// Holographic: rainbow gradient shift over time
// Polychrome: oil-slick iridescence from viewing angle
```

### Project Structure (evolved from v1)
```
minesweeper-roguelike/
├── package.json                # pixi.js, vite, electron, steamworks.js
├── vite.config.js              # Dev server (port 8095)
├── electron/
│   ├── main.js                 # Electron main process
│   ├── preload.js              # Steam SDK bridge
│   └── steam/
│       ├── achievements.js     # Steam achievement definitions
│       └── cloud-save.js       # Steam Cloud save/load
│
├── src/
│   ├── main.js                 # Game entry, Pixi app init
│   ├── core/
│   │   ├── game-state.js       # Run state machine
│   │   ├── event-bus.js        # Pub/sub event system
│   │   └── save-manager.js     # localStorage + Steam Cloud
│   │
│   ├── grid/                   # Minesweeper engine
│   │   ├── minefield.js        # Generation (guaranteed solvable)
│   │   ├── tile.js             # Data model
│   │   ├── grid-renderer.js    # Pixi sprite rendering
│   │   ├── grid-input.js       # Click/flag/hover
│   │   ├── reveal-logic.js     # Cascade flood-fill
│   │   └── pattern-detector.js # Score pattern recognition
│   │
│   ├── scoring/                # Balatro-style score engine
│   │   ├── score-calculator.js # Base × mult × relic chain
│   │   ├── pattern-registry.js # Pattern definitions + levels
│   │   └── score-animator.js   # The scoring animation sequence
│   │
│   ├── items/                  # Relics + Gadgets
│   │   ├── relic-data.js       # 70+ relic definitions
│   │   ├── relic-manager.js    # Trigger logic, edition effects
│   │   ├── gadget-data.js      # 25+ gadget definitions
│   │   └── gadget-manager.js   # Usage logic
│   │
│   ├── dungeon/                # Roguelike structure
│   │   ├── floor-generator.js  # Procedural floor params
│   │   ├── zone-config.js      # Zone 1-3 definitions
│   │   ├── boss-modifiers.js   # Boss rule mutations
│   │   └── enemy-data.js       # Enemy definitions
│   │
│   ├── combat/                 # Light combat layer
│   │   ├── combat-manager.js   # Turn-based flow
│   │   └── combat-ui.js        # Overlay
│   │
│   ├── shop/                   # Between-floor shop
│   │   ├── shop-generator.js   # Random offerings
│   │   └── shop-ui.js          # Shop overlay
│   │
│   ├── player/                 # Player state
│   │   ├── sapper.js           # Stats
│   │   ├── classes.js          # 5 class definitions
│   │   └── inventory.js        # Relic + gadget slots
│   │
│   ├── ui/                     # UI screens
│   │   ├── main-menu.js        # Title + class select
│   │   ├── hud.js              # In-game HUD + smiley
│   │   ├── death-screen.js     # Run over
│   │   ├── victory-screen.js   # Run won
│   │   ├── relic-tooltip.js    # Hover info cards
│   │   └── transitions.js      # Screen transitions
│   │
│   ├── effects/                # Juice
│   │   ├── particles.js        # Mine explosion, cascade sparkle
│   │   ├── screen-shake.js     # Damage + big score feedback
│   │   ├── score-popup.js      # Flying numbers
│   │   └── smiley.js           # Smiley face state machine
│   │
│   ├── shaders/                # Balatro visual DNA
│   │   ├── crt-filter.glsl     # CRT post-process
│   │   ├── background.glsl     # Spinning geometric bg
│   │   ├── holographic.glsl    # Card edition effects
│   │   └── shader-manager.js   # Load + manage shaders
│   │
│   ├── audio/                  # Sound design
│   │   ├── sound-manager.js    # Web Audio orchestrator
│   │   └── sfx-data.js         # Sound definitions
│   │
│   ├── meta/                   # Between-run persistence
│   │   ├── progression.js      # Unlock tracking
│   │   ├── mastery.js          # Pattern level tracking
│   │   └── stats-tracker.js    # Run statistics
│   │
│   └── style.css               # Global styles
│
├── assets/
│   ├── sprites/                # ComfyUI generated
│   │   ├── enemies/
│   │   ├── relics/
│   │   ├── gadgets/
│   │   └── bosses/
│   ├── tiles/                  # Tile textures (multiple themes)
│   ├── ui/                     # UI elements, frames, buttons
│   ├── audio/                  # SFX + music
│   └── fonts/                  # Pixel fonts for Win95 feel
│
├── tools/                      # Art pipeline (WhisperForge pattern)
│   ├── generate-art.mjs        # ComfyUI automation (Node.js)
│   ├── art-prompts.mjs         # Asset definitions + style prompts
│   ├── generate-animations.mjs # SVD for animated sprites
│   └── deploy-assets.mjs       # Post-process + copy to assets/
│
├── .agents/                    # Agent team infrastructure
│   ├── config.json
│   ├── prompts/                # Agent role prompts
│   ├── scripts/                # Automation scripts
│   ├── state/                  # Agent state files
│   └── reports/                # QA reports
│
├── tests/
│   ├── unit/                   # Grid, scoring, relic tests
│   ├── gameplay/               # Playwright gameplay simulation
│   ├── visual/                 # Playwright screenshot regression
│   └── visual-baselines/       # Sprint baseline images
│
└── docs/
    ├── GAME-DESIGN-DOCUMENT.md
    ├── BOOM-TOWN-V2-PLAN.md    # This file
    ├── ART-BRIEF.md
    └── BALANCE-SHEET.md
```

---

## 9. ART PIPELINE — COMFYUI (WHISPERFORGE PATTERN)

### Pipeline Architecture
Adapted directly from the WhisperForge art generation system:

```
art-prompts.mjs (asset definitions)
       │
       ▼
generate-art.mjs (Node.js ComfyUI automation)
       │
       ▼
ComfyUI + SDXL (local GPU, http://127.0.0.1:8188)
       │
       ▼
5 variants per asset (1024×1024 PNG)
       │
       ▼
Review gallery (browser, pick best variant)
       │
       ▼
deploy-assets.mjs (resize, optimize, copy to assets/)
       │
       ▼
Game loads from assets/sprites/
```

### Style Prompt Template

The art style is a deliberate mashup: **classic Windows pixel art** with
**Balatro's dark-neon-casino aesthetic**.

```javascript
// Base style suffix for ALL assets
const STYLE_SUFFIX = `
  retro pixel art style,
  dark background with subtle neon glow,
  inspired by classic Windows 95 minesweeper and casino card games,
  clean bold outlines,
  limited color palette with neon accent highlights,
  crisp pixel edges,
  slight CRT screen glow effect,
  masterpiece quality game asset
`;

const NEGATIVE_PROMPT = `
  3d render, photograph, photorealistic,
  anime, manga, cartoon,
  blurry, low quality, watermark, text,
  busy background, white background,
  too many colors, gradient, smooth shading
`;
```

### Asset Categories

**Relic Icons (70+)** — 256×256, dark background, item floating center
```javascript
{
  id: 'cascade-amplifier',
  category: 'relics',
  rarity: 'rare',
  prompt: `glowing amplifier device with wave pattern symbol,
    blue and cyan neon accents, metallic surface,
    floating game item icon, ${STYLE_SUFFIX}`,
  width: 256, height: 256
}
```

**Enemy Sprites (9+)** — 512×512, dark background, facing player
```javascript
{
  id: 'rat-swarm',
  category: 'enemies',
  zone: 1,
  prompt: `swarm of aggressive rats with glowing red eyes,
    pixel art enemy sprite, dark tunnel setting,
    menacing pose, ${STYLE_SUFFIX}`,
  width: 512, height: 512
}
```

**Boss Portraits (6)** — 1024×512, dramatic lighting, environmental context
```javascript
{
  id: 'the-fog',
  category: 'bosses',
  prompt: `mysterious fog entity with hidden face,
    dramatic boss portrait, swirling mist with hidden numbers,
    ominous, ${STYLE_SUFFIX}`,
  width: 1024, height: 512
}
```

**Tile Textures (per theme)** — 64×64, seamless, subtle
- Classic: Gray beveled 3D look (Win95)
- Dark: Carbon fiber / dark metal
- Blueprint: Graph paper blue
- Neon: Dark with glowing edges
- Retro Green: Monochrome CRT green

**UI Elements** — Various sizes, Balatro-inspired card frames
- Relic card frames (by rarity: white/green/blue/gold borders)
- Shop panel backgrounds (dark with neon trim)
- Button styles (beveled Win95 look with glow states)
- Score counter frame (casino chip aesthetic)

### Generation Quantities
| Category | Count | Variants | Total Images |
|----------|-------|----------|-------------|
| Relic icons | 70 | 3 each | 210 |
| Gadget icons | 25 | 3 each | 75 |
| Enemy sprites | 9 | 5 each | 45 |
| Boss portraits | 6 | 5 each | 30 |
| Zone backgrounds | 3 | 5 each | 15 |
| Tile textures | 5 themes × 10 | 1 each | 50 |
| UI elements | 20 | 1 each | 20 |
| **TOTAL** | | | **~445 images** |

At ~10 images/minute on SDXL, full generation takes ~45 minutes on GPU.

---

## 10. AGENT TEAM — AUTONOMOUS DEVELOPMENT

### Team Philosophy
The game is built entirely by autonomous agents. A human game director provides
strategic direction and approval at quality gates. The team self-organizes within
sprint boundaries.

### Team Composition

```
┌──────────────────────────────────────────────────────────┐
│                    GAME DIRECTOR (Human)                   │
│  Approves quality gates, makes strategic design calls,    │
│  provides art direction feedback, sets sprint priorities   │
└──────────────────────┬────────────────────────────────────┘
                       │
┌──────────────────────▼────────────────────────────────────┐
│                    PRODUCER (Agent)                        │
│  Type: general-purpose                                    │
│  Role: Sprint planning, task creation, integration,       │
│        conflict resolution, design alignment checking     │
│                                                           │
│  UNIQUE: Can evaluate screenshots to judge "feel" and     │
│  "juice". Has authority to send work back if it doesn't   │
│  serve the core loop. Reviews all changes against GDD.    │
│  Sends Telegram notifications for P0 issues or decisions  │
│  that need human input.                                   │
└───┬──────────┬──────────┬──────────┬──────────┬───────────┘
    │          │          │          │          │
┌───▼───┐ ┌───▼───┐ ┌───▼───┐ ┌───▼───┐ ┌───▼────────┐
│ GRID  │ │ SYS   │ │ UI    │ │ ART   │ │ QA         │
│ DEV   │ │ DEV   │ │ DEV   │ │ DIR   │ │ TESTER     │
│       │ │       │ │       │ │       │ │            │
│ Mine- │ │ Relic │ │ Menu  │ │ Comfy │ │ Functional │
│ field │ │ Score │ │ HUD   │ │ UI    │ │ + Visual   │
│ Grid  │ │ Shop  │ │ Shop  │ │ pipe- │ │ + Gameplay │
│ Input │ │ Combat│ │ FX    │ │ line  │ │ regression │
│ Revel │ │ Enemy │ │ CSS   │ │ Style │ │            │
└───────┘ └───────┘ └───────┘ └───────┘ └────────────┘
```

### Agent Definitions

#### 1. Producer Agent (`producer`)
**Type**: general-purpose
**Role**: The strategic brain. Plans sprints, creates and assigns tasks, integrates
work, runs quality gates, and critically — evaluates whether the game FEELS right.

**Capabilities**:
- Creates sprint task lists via TaskCreate
- Assigns tasks to specialist agents
- Launches Playwright to take screenshots and evaluate visual quality
- Sends Telegram notifications for human decisions
- Reviews all PRs against the GDD before integration
- Can reject work that doesn't serve the "30 seconds of fun" loop
- Manages dependencies between agents

**Decision Authority**:
- Can adjust relic values/effects for balance
- Can prioritize/deprioritize features within a sprint
- Can request rework from any agent
- CANNOT change core mechanics without human approval
- CANNOT change art direction without human approval
- Escalates via Telegram: P0 bugs, design pivots, scope changes

#### 2. Grid Developer (`grid-dev`)
**Type**: general-purpose
**Focus**: Everything related to the Minesweeper grid engine.

**Owns**: `src/grid/`, `src/shaders/background.glsl`, pattern detection, cascade logic,
grid rendering, tile interactions, guaranteed-solvable generation algorithm.

#### 3. Systems Developer (`systems-dev`)
**Type**: general-purpose
**Focus**: All game systems outside the grid.

**Owns**: `src/scoring/`, `src/items/`, `src/dungeon/`, `src/combat/`, `src/shop/`,
`src/player/`, `src/meta/`, state machine, event bus, save system.

#### 4. UI Developer (`ui-dev`)
**Type**: general-purpose
**Focus**: All user interface and visual feedback.

**Owns**: `src/ui/`, `src/effects/`, `src/shaders/crt-filter.glsl`,
`src/shaders/holographic.glsl`, CSS, score animation sequence, smiley face system,
screen transitions, particle effects.

#### 5. Art Director (`art-dir`)
**Type**: general-purpose
**Focus**: ComfyUI art pipeline and visual consistency.

**Owns**: `tools/`, asset generation, style prompts, variant curation, texture atlas,
visual consistency across all generated assets. Uses Playwright to view assets in
the review gallery and evaluate quality.

#### 6. QA Tester (`qa-tester`)
**Type**: general-purpose
**Focus**: Functional testing, visual regression, gameplay simulation.

**Owns**: `tests/`, visual baselines, Playwright test scripts, gameplay simulation.

**Three testing modes**:
1. **Functional**: Grid logic, scoring math, state machine, relic triggers
2. **Visual**: Screenshot regression, layout verification, animation capture,
   asset loading verification, cross-resolution testing
3. **Gameplay Simulation**: Automated runs via `window.__TEST__`, score curve
   analysis, balance verification, "can you win?" testing

**Visual QA Capabilities** (via Playwright MCP):
- `browser_navigate` → Load game
- `browser_snapshot` → DOM/accessibility tree verification
- `browser_take_screenshot` → PNG capture for regression
- `browser_evaluate` → Inject state via `window.__TEST__`
- `browser_wait_for` → Wait for animations before capture
- `browser_console_messages` → Check for 404s, WebGL errors
- `browser_resize` → Test at multiple resolutions

### Sprint Structure (10 Sprints)

```
Sprint 1: FOUNDATION
  Grid rendering, basic input, cascade, HUD, state machine
  QA: Smoke test, first baselines
  Gate: Grid renders, tiles clickable, cascade works

Sprint 2: SCORING ENGINE
  Pattern detection, score calculation, score animation, 10 starter relics
  QA: Scoring tests, animation captures
  Gate: Patterns trigger, scores display, relics modify scores

Sprint 3: ROGUELIKE LOOP
  Floor generation, shop system, gadgets, floor transitions
  QA: Full floor loop, shop economy
  Gate: Can play menu → floor → shop → floor 2

Sprint 4: VISUAL IDENTITY
  CRT shader, spinning background, smiley face, tile animations, Win95 style
  QA: Visual regression, shader performance
  Gate: Game LOOKS like Balatro × Minesweeper

Sprint 5: CONTENT — RELICS & GADGETS
  40+ more relics, all gadgets, relic editions, synergy testing
  Art: First batch of relic/gadget icons via ComfyUI
  QA: Relic trigger tests, synergy verification
  Gate: Relic engine works, editions display, icons load

Sprint 6: DUNGEON LAYER
  Enemies, combat, loot, bosses, boss modifiers, zones
  Art: Enemy sprites, boss portraits
  QA: Combat tests, boss modifier tests, full 3-zone run
  Gate: Can complete a full run (menu → Zone 3 boss → victory)

Sprint 7: META-PROGRESSION
  Unlocks, mastery, classes, cosmetics, save system
  QA: Progression persistence, unlock triggers
  Gate: Unlocks persist between runs, mastery levels up

Sprint 8: AUDIO & POLISH
  Sound effects, music, particle polish, screen shake tuning,
  score animation polish, smiley animations, tile flip feel
  Producer: "Feel" review — is the 30s loop satisfying?
  Gate: Producer sign-off on game feel

Sprint 9: BALANCE & CONTENT
  100 automated runs, score curve analysis, difficulty tuning,
  remaining art assets, final relic balance pass
  QA: Cross-resolution, full regression, performance profiling
  Gate: Win rate 10-20% on first attempt, scaling feels good

Sprint 10: STEAM PACKAGING
  Electron wrapper, Steam SDK integration, achievements,
  cloud saves, store page screenshots, trailer captures
  QA: Build/install test, achievement triggers, cloud save
  Gate: Installable via Steam, all features work packaged
```

### Quality Gates (must pass before sprint advances)

| Gate | Criteria | Owner |
|------|----------|-------|
| **Build** | `vite build` succeeds, no errors | producer |
| **Smoke** | Game loads, basic interaction works | qa-tester |
| **Functional** | No previously passing tests fail | qa-tester |
| **Visual** | Zero CRITICAL regressions vs last sprint | qa-tester |
| **Assets** | No 404s in console | qa-tester |
| **Layout** | UI correct at 1920×1080 and 1280×720 | qa-tester |
| **Performance** | 60 FPS with max grid (20×20) | qa-tester |
| **Playable** | Complete 1 floor without crash | qa-tester |
| **Feel** | Producer confirms loop is satisfying | producer |

### Notification System
Following the Chromatic Resonance pattern:
- **Telegram Bot** for human notifications
- Triggers: P0 bug found, design decision needed, sprint complete, quality gate failed
- `notify.js` using Telegram Bot API (same as `@cc_game_dev_tl_bot`)

---

## 11. STEAM DISTRIBUTION PLAN

### Store Presence
- **Price**: $4.99 (matches Balatro's indie pricing tier)
- **Tags**: Roguelike, Strategy, Puzzle, Card Game, Minesweeper
- **Deck Verified**: Yes (simple controls, works at 1280×800)
- **Steam Achievements**: 30+ (per-class wins, pattern mastery, challenge completions)
- **Steam Cloud**: Save meta-progression between devices
- **Trading Cards**: 5 cards (one per Sapper class)

### Achievements (sample)
| Achievement | Condition |
|-------------|-----------|
| First Steps | Complete Floor 1 |
| Cascade Master | Trigger a 30+ tile cascade |
| Engine Online | Have 5 relics active simultaneously |
| Against All Odds | Win with the Gambler class |
| Untouchable | Complete a floor without hitting a mine |
| Number Cruncher | Score 1,000,000 points in a single floor |
| Full Clear King | Full Clear 5 floors in one run |
| Core Breaker | Defeat the Core Meltdown boss |
| Mastery I | Reach Lv5 on any pattern |
| Mastery X | Reach Lv10 on any pattern |
| Glass Half Full | Win a run with Glass Cannon intact |
| The Collector | Unlock all relics |

### Electron Packaging
```
electron-builder config:
├── Windows: NSIS installer → .exe
├── macOS: DMG → .app
├── Linux: AppImage
├── Steam: Upload via Steamworks SDK
│   ├── Depot configuration
│   ├── Achievement integration
│   ├── Cloud save sync
│   └── Overlay support
```

---

## 12. SOUND DESIGN

### Audio Philosophy
Every action has a sound. Sounds escalate with score magnitude.
Casino/slot-machine inspired audio for scoring. Retro Win95 beeps for UI.

### Sound Categories
| Event | Sound Style |
|-------|------------|
| Tile reveal | Soft "tick" — classic Minesweeper |
| Cascade | Rapid ascending "tick-tick-tick-tick" (faster = more tiles) |
| Mine hit | CRT static burst + low thud |
| Flag place | Mechanical "click" |
| Pattern trigger | Casino jackpot bell + chime |
| Score counting | Casino chip clicking (speed scales with score) |
| Mult apply | Satisfying "whoosh" + impact |
| Relic trigger | Brief magical shimmer |
| Shop enter | Door opening chime |
| Shop buy | Cash register "ka-ching" |
| Boss appear | Dramatic low brass hit |
| Smiley → sunglasses | Brief victory fanfare |
| Big score (>10000) | Screen-filling reverb impact |

### Music
- Ambient electronic loop (think: lo-fi casino)
- Tension builds with floor progression (more layers added)
- Boss floors: Faster tempo, minor key
- Shop: Relaxed, browsing music
- Menu: Title theme — catchy, memorable, 8-bit influenced

---

## 13. COMPETITIVE ADVANTAGES

### Why This Game Will Work
1. **Minesweeper is universally known** — zero learning curve for the base mechanic
2. **Balatro proved the formula** — score multiplication + roguelike = addictive
3. **The mashup is novel** — nobody has shipped "Minesweeper roguelike with Jokers"
4. **Visual nostalgia** — Win95 aesthetics are trending (vaporwave, retro computing)
5. **Low art requirements** — grid-based games need fewer assets than action games
6. **ComfyUI pipeline** — can generate all art assets without hiring artists
7. **Steam Deck friendly** — simple controls, works at any resolution
8. **"One more run" compulsion** — 20-40 minute runs, always feel close to a breakthrough

### Risk Mitigation
| Risk | Mitigation |
|------|-----------|
| Minesweeper 50/50 guesses | Guaranteed-solvable algorithm + Gadgets eliminate guessing |
| "Just Minesweeper" perception | Score system + Relics + visual polish differentiate immediately |
| Balatro comparison fatigue | Win95 aesthetic + grid gameplay = clearly its own thing |
| Electron bundle size | ~80MB acceptable for Steam (Vampire Survivors is similar) |
| Content depth for replayability | 70+ relics × 5 editions × 12 patterns × 5 classes = massive build space |

---

## APPENDIX: SMILEY FACE STATE MACHINE

The Win95 smiley is a critical nostalgia anchor and real-time feedback system:

```
STATES:
  :)  NEUTRAL     — Default state during play
  :o  SURPRISED   — During cascade animation (mouth open, watching tiles fly)
  8)  SUNGLASSES  — When score mult hits ×10+ (flexing)
  B)  COOL        — After a perfect pattern trigger
  :(  WORRIED     — HP below 25%
  X(  HIT         — Just took mine damage (brief flash)
  X_X DEAD        — HP reached 0
  ^_^ VICTORY     — Floor completed
  :D  JACKPOT     — Score exceeds threshold by 200%+

TRANSITIONS:
  Any → SURPRISED: cascade starts
  SURPRISED → NEUTRAL/SUNGLASSES: cascade ends (sunglasses if big)
  Any → HIT: mine damage taken
  HIT → WORRIED: if HP < 25%, else → NEUTRAL (after 0.5s)
  Any → DEAD: HP = 0
  Any → VICTORY: floor exit reached
  VICTORY → NEUTRAL: next floor starts
```

---

## APPENDIX: COMPARISON WITH v1 (EXISTING BUILD)

| Aspect | v1 (Current) | v2 (This Plan) |
|--------|-------------|----------------|
| Art style | "Tactical Blueprint" | "Win95 × Vegas" (Balatro-inspired) |
| Rendering | Pixi.js only | Pixi.js + custom GLSL shaders |
| Shaders | None | CRT, spinning background, holographic |
| Packaging | Web only | Electron + Steam |
| Agent team | 7 agents, no director | 6 agents + producer/director role |
| Visual testing | Separate visual-qa agent | Unified qa-tester with visual mode |
| Art pipeline | Placeholder only | Full WhisperForge-pattern ComfyUI |
| Smiley face | Not implemented | Core feedback system |
| Score animation | Basic popup | Full Balatro-style sequential display |
| Relic editions | None | Foil/Holo/Polychrome/Negative |
| Meta-progression | Basic unlocks | Tiered unlock system + mastery |
| Sound | None | Full audio design |
| Steam | Not planned | Achievements, cloud saves, trading cards |
| Sprints | 8 | 10 (added visual identity + Steam sprint) |

### What to Keep from v1
- Core grid engine (minefield.js, tile.js, reveal-logic.js) — solid foundation
- Pattern detector — works, needs score animation layer
- Relic/gadget data structures — expand, don't replace
- Event bus pattern — proven architecture
- Game state machine — extend for new screens
- Floor generator — works, needs zone system integration

### What to Replace from v1
- Grid renderer — needs GLSL shader integration
- Score display — completely new Balatro-style animation system
- UI — all new with Win95 aesthetic + Balatro card frames
- Style/CSS — complete visual overhaul
- No Electron wrapper exists — build from scratch

---

*This document serves as the complete blueprint for autonomous agent development.
The producer agent should reference this document for all strategic decisions.
The human game director approves quality gates and art direction.*

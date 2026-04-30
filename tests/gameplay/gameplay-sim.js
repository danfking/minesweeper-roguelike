// Gameplay Simulation — Automated Minesweeper Roguelike Player
// Uses Playwright + window.__TEST__ API to play through floors
//
// Usage: node tests/gameplay/gameplay-sim.js [--runs N] [--class CLASS] [--verbose]
//   Requires: npm i playwright (devDep) or run via Playwright MCP tools
//
// This module exports the simulation logic for use in both standalone
// and Playwright MCP contexts.

// ─── Minesweeper Deduction Engine ───

/**
 * Analyze the grid and return safe tiles to reveal and certain mines to flag.
 * Uses constraint-based deduction: if a revealed number tile has exactly N
 * hidden neighbors and N === adjacentMines, all hidden neighbors are mines.
 * Conversely, if flagged neighbors === adjacentMines, all other hidden
 * neighbors are safe.
 *
 * @param {Object[][]} grid - 2D array of tile objects from window.__TEST__.getGrid()
 * @returns {{ safeTiles: [number,number][], mineTiles: [number,number][] }}
 */
function analyzeGrid(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const safeTiles = [];
  const mineTiles = [];
  const safeSet = new Set();
  const mineSet = new Set();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = grid[r][c];

      // Only analyze revealed EMPTY tiles with numbers
      if (tile.state !== 'REVEALED') continue;
      if (tile.type !== 'EMPTY') continue;
      if (tile.adjacentMines === 0) continue;

      const neighbors = getNeighbors(r, c, rows, cols);
      const hidden = [];
      let flaggedCount = 0;

      for (const [nr, nc] of neighbors) {
        const n = grid[nr][nc];
        if (n.state === 'FLAGGED') flaggedCount++;
        else if (n.state === 'HIDDEN') hidden.push([nr, nc]);
      }

      const minesRemaining = tile.adjacentMines - flaggedCount;

      if (minesRemaining === 0 && hidden.length > 0) {
        // All mines accounted for — all hidden neighbors are safe
        for (const [nr, nc] of hidden) {
          const key = `${nr},${nc}`;
          if (!safeSet.has(key)) {
            safeSet.add(key);
            safeTiles.push([nr, nc]);
          }
        }
      } else if (minesRemaining === hidden.length && hidden.length > 0) {
        // All hidden neighbors must be mines
        for (const [nr, nc] of hidden) {
          const key = `${nr},${nc}`;
          if (!mineSet.has(key)) {
            mineSet.add(key);
            mineTiles.push([nr, nc]);
          }
        }
      }
    }
  }

  return { safeTiles, mineTiles };
}

/**
 * Get all valid neighbor coordinates.
 */
function getNeighbors(row, col, rows, cols) {
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        neighbors.push([nr, nc]);
      }
    }
  }
  return neighbors;
}

/**
 * Pick a random hidden tile to click when deduction yields no safe tiles.
 * Prefers tiles far from known mines and near revealed areas (frontier tiles).
 * @param {Object[][]} grid
 * @returns {[number, number] | null}
 */
function pickRandomTile(grid) {
  const rows = grid.length;
  const cols = grid[0].length;

  // Collect frontier tiles: hidden tiles adjacent to at least one revealed tile
  const frontier = [];
  const interior = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = grid[r][c];
      if (tile.state !== 'HIDDEN') continue;

      // Check if adjacent to any revealed tile
      const neighbors = getNeighbors(r, c, rows, cols);
      const nearRevealed = neighbors.some(([nr, nc]) => grid[nr][nc].state === 'REVEALED');

      if (nearRevealed) {
        frontier.push([r, c]);
      } else {
        interior.push([r, c]);
      }
    }
  }

  // Prefer frontier tiles (more informative), fall back to interior
  const candidates = frontier.length > 0 ? frontier : interior;
  if (candidates.length === 0) return null;

  // Among frontier tiles, prefer those with lower adjacent mine probability
  // Simple heuristic: prefer tiles with more revealed number=0 neighbors
  if (frontier.length > 0) {
    // Score each candidate by how "safe" it looks
    const scored = candidates.map(([r, c]) => {
      const neighbors = getNeighbors(r, c, rows, cols);
      let safeScore = 0;
      for (const [nr, nc] of neighbors) {
        const n = grid[nr][nc];
        if (n.state === 'REVEALED' && n.type === 'EMPTY') {
          // Low adjacentMines = fewer mines nearby = safer
          safeScore += Math.max(0, 4 - n.adjacentMines);
        }
      }
      return { pos: [r, c], score: safeScore };
    });

    // Sort by safety score descending, pick from top 3 randomly
    scored.sort((a, b) => b.score - a.score);
    const topN = Math.min(3, scored.length);
    const pick = scored[Math.floor(Math.random() * topN)];
    return pick.pos;
  }

  return candidates[Math.floor(Math.random() * candidates.length)];
}

// ─── Simulation Runner ───

/**
 * Run a single game simulation via the window.__TEST__ API.
 * Must be called inside page.evaluate() or equivalent.
 *
 * @param {Object} opts
 * @param {string} opts.className - Sapper class id
 * @param {boolean} opts.verbose - Log each action
 * @returns {Object} Run summary
 */
async function simulateRun(page, opts = {}) {
  const className = opts.className || 'demolitionist';
  const verbose = opts.verbose || false;
  const maxActionsPerFloor = 500; // safety limit

  const log = verbose ? (msg) => console.log(`  [SIM] ${msg}`) : () => {};

  // Start the run
  const startResult = await page.evaluate((cls) => {
    window.__TEST__.startRun(cls);
    return window.__TEST__.getVisualState();
  }, className);

  log(`Run started as ${className} — HP: ${startResult.hp}/${startResult.maxHp}`);

  const runMetrics = {
    className,
    floors: [],
    totalScore: 0,
    floorsCleared: 0,
    totalMinesHit: 0,
    totalTilesRevealed: 0,
    totalMinesFlagged: 0,
    totalPatternsTriggered: 0,
    totalCombatsWon: 0,
    relicsCollected: 0,
    causeOfDeath: null,
    victory: false,
    startTime: Date.now(),
  };

  let runActive = true;

  while (runActive) {
    const floorStart = Date.now();
    const floorMetrics = {
      zone: 0,
      floor: 0,
      score: 0,
      threshold: 0,
      tilesRevealed: 0,
      minesHit: 0,
      minesFlagged: 0,
      patternsTriggered: 0,
      combatsWon: 0,
      hpStart: 0,
      hpEnd: 0,
      actions: 0,
      guesses: 0,
      deductions: 0,
      timeMs: 0,
      exitReached: false,
    };

    // Get initial floor state
    const floorState = await page.evaluate(() => {
      const vs = window.__TEST__.getVisualState();
      const rd = window.__TEST__.getRunData();
      const sapper = window.__TEST__.getSapper();
      return { ...vs, zone: rd?.zone, floorNum: rd?.floor, hp: sapper?.hp, maxHp: sapper?.maxHp };
    });

    floorMetrics.zone = floorState.zone || 0;
    floorMetrics.floor = floorState.floorNum || 0;
    floorMetrics.threshold = floorState.scoreThreshold;
    floorMetrics.hpStart = floorState.hp;

    log(`Floor ${floorMetrics.zone}-${floorMetrics.floor} — Threshold: ${floorMetrics.threshold}, HP: ${floorState.hp}`);

    let floorActive = true;
    let actions = 0;

    while (floorActive && actions < maxActionsPerFloor) {
      actions++;

      // Check game state
      const state = await page.evaluate(() => window.__TEST__.getState());

      if (state === 'DEAD') {
        runMetrics.causeOfDeath = 'hp_depleted';
        runActive = false;
        floorActive = false;
        break;
      }

      if (state === 'VICTORY') {
        runMetrics.victory = true;
        runActive = false;
        floorActive = false;
        break;
      }

      if (state === 'COMBAT') {
        // Auto-fight: spam attack until combat ends
        log('Combat! Auto-attacking...');
        const combatResult = await page.evaluate(() => {
          let attacks = 0;
          const maxAttacks = 50;
          while (window.__TEST__.getState() === 'COMBAT' && attacks < maxAttacks) {
            // Simulate clicking attack via event bus
            window.__TEST__.getEventBus().emit('player-attack');
            attacks++;
          }
          return { attacks, state: window.__TEST__.getState(), hp: window.__TEST__.getSapper()?.hp };
        });

        log(`Combat resolved in ${combatResult.attacks} attacks — HP: ${combatResult.hp}, State: ${combatResult.state}`);
        floorMetrics.combatsWon++;

        if (combatResult.state === 'DEAD') {
          runMetrics.causeOfDeath = 'combat';
          runActive = false;
          floorActive = false;
          break;
        }
        continue;
      }

      if (state === 'SHOP') {
        // Skip shop — click continue
        log('Shop — continuing...');
        await page.evaluate(() => {
          window.__TEST__.getEventBus().emit('shop-continue');
        });

        // Brief pause for state transition
        await page.waitForTimeout(50);

        const postShopState = await page.evaluate(() => window.__TEST__.getState());
        if (postShopState === 'PLAYING') {
          // New floor started
          floorActive = false;
        } else if (postShopState === 'VICTORY') {
          runMetrics.victory = true;
          runActive = false;
          floorActive = false;
        }
        break;
      }

      if (state !== 'PLAYING') {
        log(`Unexpected state: ${state} — stopping floor`);
        floorActive = false;
        break;
      }

      // ─── Minesweeper deduction + action ───
      const gridAnalysis = await page.evaluate(() => {
        const grid = window.__TEST__.getGrid();
        if (!grid) return null;

        // Serialize grid for analysis
        const rows = grid.length;
        const cols = grid[0].length;
        const serialized = [];
        for (let r = 0; r < rows; r++) {
          const row = [];
          for (let c = 0; c < cols; c++) {
            const t = grid[r][c];
            row.push({
              row: r, col: c,
              type: t.type, state: t.state,
              adjacentMines: t.adjacentMines
            });
          }
          serialized.push(row);
        }
        return serialized;
      });

      if (!gridAnalysis) {
        log('No grid available — stopping');
        floorActive = false;
        break;
      }

      // Analyze for safe tiles and certain mines
      const { safeTiles, mineTiles } = analyzeGrid(gridAnalysis);

      // Flag certain mines first
      if (mineTiles.length > 0) {
        for (const [r, c] of mineTiles) {
          await page.evaluate(({ r, c }) => {
            window.__TEST__.flagTile(r, c);
          }, { r, c });
          floorMetrics.minesFlagged++;
          log(`Flagged mine at (${r},${c})`);
        }
        floorMetrics.deductions += mineTiles.length;
      }

      // Reveal safe tiles
      if (safeTiles.length > 0) {
        // Pick the first safe tile
        const [r, c] = safeTiles[0];
        const revealResult = await page.evaluate(({ r, c }) => {
          window.__TEST__.revealTile(r, c);
          return window.__TEST__.getVisualState();
        }, { r, c });

        floorMetrics.tilesRevealed++;
        floorMetrics.deductions++;
        floorMetrics.score = revealResult.floorScore;
        log(`Deduced safe: (${r},${c}) — Score: ${revealResult.floorScore}/${floorMetrics.threshold}`);
      } else {
        // No deduction possible — random click
        const target = pickRandomTile(gridAnalysis);
        if (!target) {
          log('No hidden tiles left — floor should be complete');
          floorActive = false;
          break;
        }

        const [r, c] = target;
        const revealResult = await page.evaluate(({ r, c }) => {
          const prevHp = window.__TEST__.getSapper()?.hp;
          window.__TEST__.revealTile(r, c);
          const vs = window.__TEST__.getVisualState();
          const newHp = window.__TEST__.getSapper()?.hp;
          return { ...vs, hpBefore: prevHp, hpAfter: newHp, mineHit: newHp < prevHp };
        }, { r, c });

        floorMetrics.tilesRevealed++;
        floorMetrics.guesses++;
        floorMetrics.score = revealResult.floorScore;

        if (revealResult.mineHit) {
          floorMetrics.minesHit++;
          log(`MINE HIT at (${r},${c})! HP: ${revealResult.hpAfter}`);
        } else {
          log(`Random click: (${r},${c}) — Score: ${revealResult.floorScore}/${floorMetrics.threshold}`);
        }
      }

      // Check if exit is unlocked and we should look for it
      const postAction = await page.evaluate(() => {
        const vs = window.__TEST__.getVisualState();
        const grid = window.__TEST__.getGrid();
        if (!grid) return { ...vs, exitPos: null };

        // Find revealed exit tile
        for (let r = 0; r < grid.length; r++) {
          for (let c = 0; c < grid[0].length; c++) {
            if (grid[r][c].type === 'EXIT' && grid[r][c].state === 'REVEALED') {
              return { ...vs, exitPos: [r, c] };
            }
          }
        }
        return { ...vs, exitPos: null };
      });

      if (postAction.exitUnlocked && postAction.exitPos) {
        // Click the exit tile
        log(`Exit unlocked! Score: ${postAction.floorScore} — heading to exit`);
        const [er, ec] = postAction.exitPos;
        await page.evaluate(({ r, c }) => {
          window.__TEST__.revealTile(r, c);
        }, { r: er, c: ec });
        floorMetrics.exitReached = true;
      }

      floorMetrics.actions = actions;
    }

    // Record floor metrics
    const endState = await page.evaluate(() => {
      const vs = window.__TEST__.getVisualState();
      const sapper = window.__TEST__.getSapper();
      return { ...vs, hp: sapper?.hp };
    });

    floorMetrics.hpEnd = endState.hp || 0;
    floorMetrics.score = endState.floorScore || floorMetrics.score;
    floorMetrics.timeMs = Date.now() - floorStart;

    runMetrics.floors.push(floorMetrics);
    runMetrics.totalMinesHit += floorMetrics.minesHit;
    runMetrics.totalTilesRevealed += floorMetrics.tilesRevealed;
    runMetrics.totalMinesFlagged += floorMetrics.minesFlagged;
    runMetrics.totalCombatsWon += floorMetrics.combatsWon;

    log(`Floor complete — Score: ${floorMetrics.score}/${floorMetrics.threshold}, ` +
        `Deductions: ${floorMetrics.deductions}, Guesses: ${floorMetrics.guesses}, ` +
        `Mines hit: ${floorMetrics.minesHit}, HP: ${floorMetrics.hpEnd}, ` +
        `Time: ${floorMetrics.timeMs}ms`);

    if (actions >= maxActionsPerFloor) {
      log('Floor action limit reached — possible stuck state');
      runMetrics.causeOfDeath = 'stuck';
      runActive = false;
    }
  }

  // Final summary
  const finalState = await page.evaluate(() => {
    const vs = window.__TEST__.getVisualState();
    return vs;
  });

  runMetrics.totalScore = finalState.totalScore || 0;
  runMetrics.floorsCleared = runMetrics.floors.filter(f => f.exitReached).length;
  runMetrics.relicsCollected = finalState.relics || 0;
  runMetrics.totalTimeMs = Date.now() - runMetrics.startTime;

  return runMetrics;
}

/**
 * Format a run summary as a readable string.
 */
function formatRunSummary(metrics) {
  const lines = [];
  lines.push('═══════════════════════════════════════════');
  lines.push('         BOOM TOWN — RUN SUMMARY          ');
  lines.push('═══════════════════════════════════════════');
  lines.push(`Class:          ${metrics.className}`);
  lines.push(`Result:         ${metrics.victory ? 'VICTORY' : 'DEATH'}`);
  lines.push(`Cause of death: ${metrics.causeOfDeath || 'N/A'}`);
  lines.push(`Floors cleared: ${metrics.floorsCleared}`);
  lines.push(`Total score:    ${metrics.totalScore.toLocaleString()}`);
  lines.push(`Total time:     ${(metrics.totalTimeMs / 1000).toFixed(1)}s`);
  lines.push('───────────────────────────────────────────');
  lines.push(`Tiles revealed: ${metrics.totalTilesRevealed}`);
  lines.push(`Mines flagged:  ${metrics.totalMinesFlagged}`);
  lines.push(`Mines hit:      ${metrics.totalMinesHit}`);
  lines.push(`Combats won:    ${metrics.totalCombatsWon}`);
  lines.push(`Relics held:    ${metrics.relicsCollected}`);
  lines.push('');
  lines.push('PER-FLOOR BREAKDOWN:');

  for (const f of metrics.floors) {
    lines.push(`  Zone ${f.zone} Floor ${f.floor}: ` +
      `Score ${f.score}/${f.threshold} ` +
      `(${f.deductions} deduced, ${f.guesses} guessed, ${f.minesHit} mines hit) ` +
      `HP ${f.hpStart}→${f.hpEnd} [${f.timeMs}ms]`);
  }

  lines.push('═══════════════════════════════════════════');
  return lines.join('\n');
}

// ─── Playwright MCP Entry Point ───
// This function can be called from the Playwright MCP tools via browser_run_code

/**
 * Run the simulation directly in a Playwright page context.
 * Call this from browser_run_code:
 *
 *   async (page) => {
 *     await page.goto('http://localhost:8095/?test=true');
 *     // ... paste simulateRun and helpers here, or load via script tag
 *   }
 *
 * For standalone usage, see runStandalone() below.
 */

// ─── Standalone Runner (Node.js + Playwright) ───

async function runStandalone() {
  // Parse CLI args
  const args = process.argv.slice(2);
  const runCount = parseInt(args.find((_, i) => args[i - 1] === '--runs') || '1');
  const className = args.find((_, i) => args[i - 1] === '--class') || 'demolitionist';
  const verbose = args.includes('--verbose');
  const port = args.find((_, i) => args[i - 1] === '--port') || '8095';

  let chromium;
  try {
    const pw = await import('playwright');
    chromium = pw.chromium;
  } catch {
    console.error('Playwright not installed. Run: npm i -D playwright');
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  console.log(`Running ${runCount} simulation(s) as ${className} on port ${port}...`);
  console.log('');

  const allRuns = [];

  for (let i = 0; i < runCount; i++) {
    console.log(`─── Run ${i + 1}/${runCount} ───`);

    await page.goto(`http://localhost:${port}/?test=true`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const metrics = await simulateRun(page, { className, verbose });
    allRuns.push(metrics);

    console.log(formatRunSummary(metrics));
    console.log('');
  }

  // Aggregate stats across runs
  if (runCount > 1) {
    console.log('═══════════════════════════════════════════');
    console.log(`    AGGREGATE (${runCount} runs as ${className})`);
    console.log('═══════════════════════════════════════════');

    const victories = allRuns.filter(r => r.victory).length;
    const avgFloors = allRuns.reduce((s, r) => s + r.floorsCleared, 0) / runCount;
    const avgScore = allRuns.reduce((s, r) => s + r.totalScore, 0) / runCount;
    const avgMinesHit = allRuns.reduce((s, r) => s + r.totalMinesHit, 0) / runCount;
    const avgTime = allRuns.reduce((s, r) => s + r.totalTimeMs, 0) / runCount;

    const deathCauses = {};
    for (const r of allRuns) {
      if (r.causeOfDeath) {
        deathCauses[r.causeOfDeath] = (deathCauses[r.causeOfDeath] || 0) + 1;
      }
    }

    console.log(`Win rate:       ${victories}/${runCount} (${((victories / runCount) * 100).toFixed(1)}%)`);
    console.log(`Avg floors:     ${avgFloors.toFixed(1)}`);
    console.log(`Avg score:      ${Math.round(avgScore).toLocaleString()}`);
    console.log(`Avg mines hit:  ${avgMinesHit.toFixed(1)}`);
    console.log(`Avg time:       ${(avgTime / 1000).toFixed(1)}s`);
    console.log(`Death causes:   ${JSON.stringify(deathCauses)}`);
    console.log('═══════════════════════════════════════════');
  }

  await browser.close();
}

// Export for use in other contexts
export { simulateRun, analyzeGrid, pickRandomTile, formatRunSummary, getNeighbors };

// Run standalone if executed directly
const isMain = typeof process !== 'undefined' &&
  process.argv[1] &&
  (process.argv[1].endsWith('gameplay-sim.js') || process.argv[1].endsWith('gameplay-sim.mjs'));

if (isMain) {
  runStandalone().catch(err => {
    console.error('Simulation failed:', err);
    process.exit(1);
  });
}

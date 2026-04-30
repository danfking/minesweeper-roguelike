// Boom Town v3 — Pure Minesweeper × Balatro
// Main integration — wires all systems together

import * as PIXI from 'pixi.js';
import { eventBus } from './core/event-bus.js';
import { gameState, STATES } from './core/game-state.js';

// Grid
import { Tile, TILE_TYPES, TILE_STATES } from './grid/tile.js';
import { revealTile, flagTile, checkWinCondition } from './grid/reveal-logic.js';
import { createGridView, updateTile, TILE_SIZE, setZoneTint } from './grid/grid-renderer.js';
import { HeaderDisplay } from './grid/header-display.js';
import { attachGridInput } from './grid/grid-input.js';
import { detectPatterns, detectFlagPatterns } from './grid/pattern-detector.js';

// Run system (replaces dungeon)
import { getAnteConfig, getOpTarget, getScoreTiers, OP_TYPES, MAX_ANTE } from './run/ante-config.js';
import { generateOp } from './run/op-generator.js';
import { pickBossOp } from './run/boss-ops.js';
import { pickIntel } from './run/intel.js';

// Scoring
import { calculateTileScore, getOpCompletionGold } from './scoring/score-calculator.js';
import { ScoreAnimator } from './scoring/score-animator.js';

// Meta-progression
import { addMasteryXP } from './meta/mastery.js';
import { recordRun } from './meta/stats-tracker.js';
import { checkUnlockConditions } from './meta/progression.js';

// Player
import { Player } from './player/player.js';
import { KITS, getKitById } from './player/kits.js';
import { Inventory } from './player/inventory.js';

// Items
import { getRelicById, getRelicsByRarity } from './items/relic-data.js';
import { RelicManager } from './items/relic-manager.js';

// Shop
import { generateShop, rerollShop, buyOffering, getRerollCost } from './shop/shop-generator.js';

// UI
import { init as initMenu } from './ui/main-menu.js';
import { init as initHud, updateScore, updateGold } from './ui/hud.js';
import { init as initShopUI } from './ui/shop-ui.js';
import { init as initDeathScreen } from './ui/death-screen.js';
import { init as initVictoryScreen } from './ui/victory-screen.js';
import { init as initRelicTooltip } from './ui/relic-tooltip.js';
import { init as initBriefing } from './ui/briefing.js';
import { init as initSweepReport } from './ui/sweep-report.js';
import { showScorePopup } from './effects/score-popup.js';
import { SmileyFace } from './effects/smiley.js';

// Shaders
import { initShaders, updateShaders, resizeShaders, sendBackgroundToBack, transitionToZone } from './shaders/shader-manager.js';

// Effects
import { initScreenShake } from './effects/screen-shake.js';
import { initParticles, burst as particleBurst } from './effects/particles.js';
import { initTileFlip, animateTileReveals } from './effects/tile-flip.js';

// Audio
import { initAudio } from './audio/audio-manager.js';

// Settings
import { init as initSettings, applySettings } from './ui/settings.js';

// ─── Game State ───
let app = null;
let player = null;
let inventory = null;
let smiley = null;
let relicManager = null;
let scoreAnimator = null;

let currentGrid = null;
let currentGridView = null;
let currentGridInput = null;
let headerDisplay = null;
let currentOpData = null;
let opScore = 0;
let scoreThreshold = 0;
let totalScore = 0;
let firstClick = true;
let minesHitThisOp = 0;
let tilesRevealedWithoutMine = 0;
let consecutiveCorrectFlags = 0;
let totalCorrectFlags = 0;
let currentShopOfferings = null;
let totalMinesHit = 0;
let totalPatternsTriggered = 0;
let totalGoldEarned = 0;
let runStartTime = 0;
let seenBossOps = [];

// Run state for requisitions/intel
let runState = {};

// ─── Init ───
async function init() {
  app = new PIXI.Application();
  await app.init({
    canvas: document.getElementById('game-canvas'),
    width: 800,
    height: 600,
    backgroundColor: 0x0a0e1a,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true
  });

  // Init all UI modules
  initMenu();
  initHud();
  initShopUI();
  initBriefing();
  initSweepReport();
  initDeathScreen();
  initVictoryScreen();
  initRelicTooltip();

  // Init score animator (Balatro-style sequential display, Pixi-based)
  scoreAnimator = new ScoreAnimator(app);

  // Init smiley face (Win95-style, positioned above grid)
  smiley = new SmileyFace();
  smiley.container.visible = false;
  app.stage.addChild(smiley.container);

  // Init shaders (CRT filter + spinning background)
  initShaders(app);

  // Init juice effects (screen shake, particles, tile flip)
  initScreenShake(app);
  initParticles(app);
  initTileFlip(app);

  // Init audio (Web Audio SFX, activated on first user gesture)
  initAudio();

  // Init settings menu + apply saved preferences (CRT, volume)
  initSettings();
  applySettings();

  // Game loop — update shaders each frame
  app.ticker.add((ticker) => {
    updateShaders(ticker.deltaTime / 60);
  });

  // Wire events
  wireEvents();

  // Show menu
  emitState(STATES.MENU);

  console.log('Boom Town v3 ready!');
}

// ─── State Management ───
function emitState(state, extra = {}) {
  gameState.current = state;
  eventBus.emit('state-changed', { state, to: state, from: gameState.current, ...extra });
}

// ─── Event Wiring ───
function wireEvents() {
  // Start run from menu (kit selection)
  eventBus.on('start-run', ({ kitId }) => {
    startRun(kitId);
  });

  // Tile interactions
  eventBus.on('tile-revealed', ({ row, col }) => {
    handleTileReveal(row, col);
  });

  eventBus.on('tile-flagged', ({ row, col }) => {
    handleTileFlag(row, col);
  });

  // Briefing actions
  eventBus.on('op-play', () => {
    startOp();
  });

  eventBus.on('op-skip', ({ intel }) => {
    handleOpSkip(intel);
  });

  // Shop
  eventBus.on('shop-buy', ({ item }) => {
    handleShopBuy(item);
  });

  eventBus.on('shop-reroll', () => {
    handleShopReroll();
  });

  eventBus.on('shop-continue', () => {
    advanceToNextOp();
  });

  // Retry
  eventBus.on('retry', () => {
    resetGame();
  });

  // Player death
  eventBus.on('player-died', () => {
    finishRun(false, 'mine');
    emitState(STATES.DEAD, {
      runData: getRunSummary()
    });
  });

  // Use gadget (from HUD)
  eventBus.on('use-gadget', ({ index, gadget }) => {
    handleGadgetUse(index);
  });
}

// ─── Run Management ───
function startRun(kitId) {
  const kit = getKitById(kitId);

  // Create player with kit settings
  player = new Player({ lives: kit.lives, gold: kit.startGold, kitId: kit.id });
  inventory = new Inventory();
  relicManager = new RelicManager(inventory);

  // Apply kit modifier
  if (kit.modifier) {
    switch (kit.modifier.type) {
      case 'extra-gadget-slot':
        inventory.maxGadgets += kit.modifier.value;
        break;
      case 'interest-boost':
        // Stored in runState for interest calculation
        break;
    }
  }

  // Give starting relic
  if (kit.startRelic === 'random-rare') {
    const rareRelics = getRelicsByRarity('rare');
    if (rareRelics.length > 0) {
      const relic = { ...rareRelics[Math.floor(Math.random() * rareRelics.length)] };
      inventory.addRelic(relic);
      relicManager.onAcquire(relic, player, inventory);
    }
  } else if (kit.startRelic) {
    const startRelic = getRelicById(kit.startRelic);
    if (startRelic) {
      inventory.addRelic(startRelic);
      relicManager.onAcquire(startRelic, player, inventory);
    }
  }

  // Reset run state
  totalScore = 0;
  consecutiveCorrectFlags = 0;
  totalCorrectFlags = 0;
  totalMinesHit = 0;
  totalPatternsTriggered = 0;
  totalGoldEarned = 0;
  runStartTime = Date.now();
  seenBossOps = [];
  runState = {
    requisitions: [],
    shopDiscount: 0,
    shopExtraRelics: 0,
    nextRelicEdition: null,
    rerollDiscount: 0,
    flatDiscount: 0,
    interestCapBoost: 0,
    startRevealCount: 0,
    safeZoneBoost: 0,
    baseChipsBonus: 0,
    revealBoss: false,
    canSkipBig: false,
    freeGadget: false,
    etherealLife: false
  };

  // Apply kit interest modifier to runState
  if (kit.modifier && kit.modifier.type === 'interest-boost') {
    runState.interestCapBoost = kit.modifier.value - 5; // boost above default 5
  }

  gameState.startRun(kitId);

  // Show briefing for first op
  showBriefing();
}

function showBriefing() {
  const ante = gameState.runData.ante;
  const blindType = gameState.getBlindType();
  const target = getOpTarget(ante, blindType);

  // Pick boss op for this sector (if boss op)
  let bossOp = null;
  if (blindType === 'BOSS') {
    bossOp = pickBossOp(seenBossOps);
    seenBossOps.push(bossOp.id);
  }

  // Pick intel for skip option (only Recon ops, or Sweep if requisition allows)
  let skipIntel = null;
  const canSkip = blindType === 'SMALL' || (blindType === 'BIG' && runState.canSkipBig);
  if (canSkip) {
    skipIntel = pickIntel();
  }

  const anteConfig = getAnteConfig(ante);
  const gridRows = anteConfig.rows;
  const gridCols = anteConfig.cols;
  const mineCount = Math.floor(gridRows * gridCols * anteConfig.mineDensity);

  eventBus.emit('briefing-show', {
    ante,
    blindType,
    target,
    gridRows,
    gridCols,
    mineCount,
    bossOp: runState.revealBoss || blindType === 'BOSS' ? bossOp : null,
    bossOpHidden: !runState.revealBoss && blindType === 'BOSS',
    skipIntel,
    canSkip,
    lives: player.lives,
    gold: player.gold
  });

  // Store current boss op for when play is clicked
  currentOpData = { ante, blindType, bossOp };

  emitState(STATES.BLIND_SELECT);
}

function handleOpSkip(intel) {
  // Apply intel reward
  if (intel && intel.apply) {
    intel.apply(player, runState);
  }

  // Advance past this op
  if (gameState.advanceBlind()) {
    // Show shop after skipping
    openShop();
  }
}

function startOp() {
  if (!currentOpData) return;
  const { ante, blindType, bossOp } = currentOpData;

  // Clean up previous grid
  if (currentGridView) {
    app.stage.removeChild(currentGridView.container);
    currentGridView = null;
  }
  if (currentGridInput) {
    currentGridInput.destroy();
    currentGridInput = null;
  }

  // Generate op (pure minesweeper board)
  const opData = generateOp(ante, blindType, bossOp);

  // Apply boss op mutation if present
  const originalRows = opData.rows;
  const originalCols = opData.cols;
  if (bossOp && bossOp.apply) {
    bossOp.apply(opData);
  }
  // If boss mutated grid size, rebuild grid and recalculate mines
  if (opData.rows !== originalRows || opData.cols !== originalCols) {
    const grid = [];
    for (let r = 0; r < opData.rows; r++) {
      const row = [];
      for (let c = 0; c < opData.cols; c++) {
        row.push(new Tile(r, c));
      }
      grid.push(row);
    }
    opData.grid = grid;
    opData.mineCount = Math.floor(opData.rows * opData.cols * getAnteConfig(ante).mineDensity);
  }

  // Reset op state
  opScore = 0;
  scoreThreshold = opData.scoreThreshold;
  firstClick = true;
  minesHitThisOp = 0;
  tilesRevealedWithoutMine = 0;
  consecutiveCorrectFlags = 0;
  totalCorrectFlags = 0;
  currentGrid = opData.grid;
  currentOpData = opData;

  relicManager.resetBlindState();

  // Resize canvas for grid + header
  const gridWidth = opData.cols * (TILE_SIZE + 1);
  const gridHeight = opData.rows * (TILE_SIZE + 1);
  const headerGap = 6;

  // Create header display
  if (headerDisplay) {
    app.stage.removeChild(headerDisplay.getContainer());
  }
  headerDisplay = new HeaderDisplay(gridWidth);
  const headerH = headerDisplay.getHeight();

  const totalContentH = headerH + headerGap + gridHeight;
  const padding = 80;
  const newWidth = Math.max(800, gridWidth + padding * 2);
  const newHeight = Math.max(600, totalContentH + padding * 2);
  app.renderer.resize(newWidth, newHeight);

  // Resize shaders to match new canvas size
  resizeShaders(newWidth, newHeight);

  // Transition background based on ante (every 2 antes = new zone feel)
  const zoneIndex = Math.min(2, Math.floor((ante - 1) / 3));
  transitionToZone(zoneIndex);
  setZoneTint(zoneIndex);

  // Create grid view
  currentGridView = createGridView(currentGrid);

  // Position header and grid vertically centered as a unit
  const contentStartX = Math.floor((app.renderer.width - gridWidth) / 2);
  const contentStartY = Math.floor((app.renderer.height - totalContentH) / 2);

  headerDisplay.getContainer().x = contentStartX;
  headerDisplay.getContainer().y = contentStartY;
  app.stage.addChild(headerDisplay.getContainer());

  currentGridView.container.x = contentStartX;
  currentGridView.container.y = contentStartY + headerH + headerGap;
  app.stage.addChild(currentGridView.container);

  // Ensure background stays behind the grid
  sendBackgroundToBack();

  // Position smiley in the header center (re-add to stage so it renders on top of header)
  if (smiley) {
    const smileyPos = headerDisplay.getSmileyPosition();
    smiley.container.x = contentStartX + smileyPos.x;
    smiley.container.y = contentStartY + smileyPos.y;
    smiley.container.visible = true;
    // Ensure smiley is on top of the header by moving it to the end of the stage children
    app.stage.removeChild(smiley.container);
    app.stage.addChild(smiley.container);
  }

  // Set initial header counter values
  headerDisplay.updateMineCounter(currentOpData.mineCount);
  headerDisplay.updateScoreCounter(opScore);

  // Attach input
  currentGridInput = attachGridInput(currentGridView, opData.rows, opData.cols);

  // Update HUD
  updateScore(opScore, scoreThreshold);
  updateGold(player.gold);
  eventBus.emit('hud-update', {
    lives: player.lives,
    maxLives: player.maxLives,
    ante: ante,
    blindType: blindType,
    gold: player.gold
  });

  // Apply op-start relic effects
  const startActions = relicManager.onBlindStart(currentGrid, opData.rows, opData.cols);
  for (const action of startActions) {
    applyOpStartAction(action);
  }

  // Apply requisition start-reveal
  if (runState.startRevealCount > 0) {
    revealRandomSafeTiles(runState.startRevealCount);
  }

  eventBus.emit('op-started', { ante, blindType });
  emitState(STATES.PLAYING);
}

function applyOpStartAction(action) {
  switch (action.type) {
    case 'reveal-corners': {
      if (!currentGrid) break;
      const rows = currentGrid.length;
      const cols = currentGrid[0].length;
      const corners = [[0,0], [0,cols-1], [rows-1,0], [rows-1,cols-1]];
      for (const [r,c] of corners) {
        const t = currentGrid[r][c];
        if (t.state === TILE_STATES.HIDDEN && t.type !== TILE_TYPES.MINE) {
          t.state = TILE_STATES.REVEALED;
          if (currentGridView?.tileSprites[r]) {
            updateTile(currentGridView.tileSprites[r][c], t);
          }
        }
      }
      break;
    }
    case 'pre-reveal': {
      if (!currentGrid) break;
      const fraction = action.fraction || 0.25;
      const hidden = [];
      for (const row of currentGrid) {
        for (const t of row) {
          if (t.state === TILE_STATES.HIDDEN && t.type !== TILE_TYPES.MINE) hidden.push(t);
        }
      }
      shuffleArray(hidden);
      const count = Math.floor(hidden.length * fraction);
      for (let i = 0; i < count; i++) {
        hidden[i].state = TILE_STATES.REVEALED;
        if (currentGridView?.tileSprites[hidden[i].row]) {
          updateTile(currentGridView.tileSprites[hidden[i].row][hidden[i].col], hidden[i]);
        }
      }
      break;
    }
    case 'op-start-buff': {
      if (action.mineShield) {
        relicManager._blindState.voidWalkerUsed = false; // grant a fresh mine shield
      }
      if (action.gold && player) {
        player.addGold(action.gold);
        updateGold(player.gold);
      }
      break;
    }
  }
}

function revealRandomSafeTiles(count) {
  if (!currentGrid) return;
  const hidden = [];
  for (const row of currentGrid) {
    for (const t of row) {
      if (t.state === TILE_STATES.HIDDEN && t.type !== TILE_TYPES.MINE) hidden.push(t);
    }
  }
  shuffleArray(hidden);
  const n = Math.min(count, hidden.length);
  for (let i = 0; i < n; i++) {
    hidden[i].state = TILE_STATES.REVEALED;
    if (currentGridView?.tileSprites[hidden[i].row]) {
      updateTile(currentGridView.tileSprites[hidden[i].row][hidden[i].col], hidden[i]);
    }
  }
}

// ─── Tile Reveal Handler ───
function handleTileReveal(row, col) {
  if (gameState.current !== STATES.PLAYING) return;
  if (!currentGrid) return;

  const tile = currentGrid[row][col];
  if (tile.state !== TILE_STATES.HIDDEN) return;

  // First click: place mines (safe zone around click)
  if (firstClick) {
    placeMines(row, col);
    firstClick = false;
  }

  // Boss op: Blackout = no cascades
  const noCascade = currentOpData?.noCascade;

  // Reveal the tile(s)
  const revealed = noCascade ? revealSingleTile(row, col) : revealTile(currentGrid, row, col);
  if (revealed.length === 0) return;

  // Emit cascade event for smiley face / effects
  if (revealed.length >= 3) {
    eventBus.emit('cascade-start', { count: revealed.length });
  }

  // Update all revealed tile visuals
  for (const t of revealed) {
    if (currentGridView?.tileSprites[t.row]) {
      updateTile(currentGridView.tileSprites[t.row][t.col], t);
    }
  }

  // Animate tile reveals with card-flip effect
  animateTileReveals(revealed, currentGridView, row, col);

  // Cascade sparkle particles for big reveals
  if (revealed.length >= 3) {
    for (const t of revealed) {
      const sprite = currentGridView?.tileSprites[t.row]?.[t.col];
      if (sprite) {
        const pos = sprite.getGlobalPosition();
        eventBus.emit('particles:cascade-sparkle', { x: pos.x, y: pos.y });
      }
    }
  }

  // Check for mine hit
  const mineHit = revealed.find(t => t.type === TILE_TYPES.MINE);
  if (mineHit) {
    handleMineHit(mineHit);
    return;
  }

  // Score revealed tiles (only EMPTY type with numbers)
  const scorableTiles = revealed.filter(t => t.type === TILE_TYPES.EMPTY);
  if (scorableTiles.length > 0) {
    scoreTiles(scorableTiles, revealed);
  }

  // Track safe reveals
  tilesRevealedWithoutMine += revealed.length;
  relicManager.onSafeReveal();

  // Boss op: The Scrambler — relocate mines every N reveals
  if (currentOpData?.scrambleCounter !== undefined) {
    currentOpData.scrambleCounter += revealed.length;
    if (currentOpData.scrambleCounter >= currentOpData.scrambleInterval) {
      currentOpData.scrambleCounter = 0;
      scrambleMines(currentOpData.scrambleCount);
    }
  }

  // Check if op target reached
  checkOpCompletion();
}

function revealSingleTile(row, col) {
  const tile = currentGrid[row][col];
  if (tile.state !== TILE_STATES.HIDDEN) return [];
  tile.state = TILE_STATES.REVEALED;
  return [tile];
}

function placeMines(firstRow, firstCol) {
  const rows = currentGrid.length;
  const cols = currentGrid[0].length;
  const candidates = [];

  // Determine safe zone radius
  let safeRadius = 1;
  if (runState.safeZoneBoost) safeRadius += runState.safeZoneBoost;
  // Boss op: reduced safe zone
  if (currentOpData?.reducedSafeZone) safeRadius = 0;
  // Mine Repellent relic: 5x5 = radius 2
  if (inventory?.hasRelic('mine-repellent')) safeRadius = Math.max(safeRadius, 2);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = currentGrid[r][c];
      if (Math.abs(r - firstRow) <= safeRadius && Math.abs(c - firstCol) <= safeRadius) continue;
      if (tile.type !== TILE_TYPES.EMPTY) continue;
      candidates.push(tile);
    }
  }

  shuffleArray(candidates);

  const mineCount = Math.min(currentOpData.mineCount, candidates.length);
  for (let i = 0; i < mineCount; i++) {
    candidates[i].type = TILE_TYPES.MINE;
  }

  // Recalculate adjacency numbers
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = currentGrid[r][c];
      if (tile.type === TILE_TYPES.MINE) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && currentGrid[nr][nc].type === TILE_TYPES.MINE) {
            count++;
          }
        }
      }
      tile.adjacentMines = count;
    }
  }
}

// ─── Mine Hit ───
function handleMineHit(tile) {
  minesHitThisOp++;
  totalMinesHit++;
  tilesRevealedWithoutMine = 0;
  relicManager.onStreakReset();

  const relicResult = relicManager.onMineHit(tile);

  if (relicResult.blocked) {
    // Mine hit blocked by relic
    const tileSprite = currentGridView?.tileSprites[tile.row]?.[tile.col];
    if (tileSprite) {
      const globalPos = tileSprite.getGlobalPosition();
      showScorePopup(globalPos.x, globalPos.y, 'BLOCKED!', 1);
    }
    return;
  }

  // Lose lives
  let livesLost = relicResult.livesLost;
  // Boss op: The Serpent doubles life cost
  if (currentOpData?.doubleMineHit) livesLost *= 2;

  player.loseLife(livesLost);

  // Emit mine-hit for smiley face + screen shake
  eventBus.emit('mine-hit', { livesLost, lives: player.lives });

  // Mine explosion particles
  const tileSprite = currentGridView?.tileSprites[tile.row]?.[tile.col];
  if (tileSprite) {
    const globalPos = tileSprite.getGlobalPosition();
    eventBus.emit('particles:mine-explosion', { x: globalPos.x, y: globalPos.y });
    showScorePopup(globalPos.x, globalPos.y, `-${livesLost} ♥`, 1);
  }

  // Update HUD
  eventBus.emit('hud-update', {
    lives: player.lives,
    maxLives: player.maxLives,
    ante: gameState.runData?.ante,
    blindType: gameState.getBlindType(),
    gold: player.gold
  });
}

// ─── Scoring ───
function scoreTiles(scorableTiles, allRevealed) {
  // Trigger non-scoring relic side effects
  for (const tile of scorableTiles) {
    relicManager.onTileRevealed(tile, currentGrid);
  }

  // Build per-tile score data
  const tileScoreData = [];
  let baseChips = runState.baseChipsBonus || 0;

  for (const tile of scorableTiles) {
    // Boss op: The Psychic nerfs low numbers
    if (currentOpData?.lowNumbersNerfed && tile.adjacentMines <= 2) {
      tileScoreData.push({ row: tile.row, col: tile.col, points: 0, screenX: 0, screenY: 0 });
      continue;
    }

    // Boss op: The Window — only odd numbers score
    if (currentOpData?.oddOnly && tile.adjacentMines % 2 === 0) {
      tileScoreData.push({ row: tile.row, col: tile.col, points: 0, screenX: 0, screenY: 0 });
      continue;
    }

    const pts = calculateTileScore(tile);
    baseChips += pts;

    let screenX = 0, screenY = 0;
    if (currentGridView?.tileSprites[tile.row]) {
      const sprite = currentGridView.tileSprites[tile.row][tile.col];
      const globalPos = sprite.getGlobalPosition();
      screenX = globalPos.x;
      screenY = globalPos.y;
    }

    tileScoreData.push({ row: tile.row, col: tile.col, points: pts, screenX, screenY });
  }

  // Detect patterns
  const patterns = detectPatterns(currentGrid, allRevealed);
  let bestPattern = null;
  let patternMult = 1;
  for (const p of patterns) {
    totalPatternsTriggered++;
    const masteryId = p.pattern.toLowerCase().replace(/_/g, '-');
    const masteryResult = addMasteryXP(masteryId);
    if (masteryResult.leveledUp) {
      eventBus.emit('mastery-level-up', { patternId: masteryId, level: masteryResult.level });
    }
    if (p.mult > patternMult) {
      patternMult = p.mult;
      bestPattern = { name: p.pattern, mult: p.mult, tiles: p.tiles };
    }
  }

  // Evaluate relic chain
  const relicChain = relicManager.evaluateRelicChain({
    tiles: scorableTiles,
    pattern: bestPattern,
    baseChips,
    cascadeSize: allRevealed.length,
    flagCount: totalCorrectFlags,
    blindNum: gameState.runData?.blindsCompleted || 0,
    player,
    isBossBlind: gameState.isBossBlind()
  });

  // Compute final score
  const finalScore = relicManager.computeChainScore(baseChips, patternMult, relicChain);
  opScore += finalScore;
  totalScore += finalScore;

  // Update header score LED
  if (headerDisplay) headerDisplay.updateScoreCounter(opScore);

  // Award gold for pattern triggers
  if (bestPattern) {
    const patternGold = Math.floor(3 * bestPattern.mult);
    player.addGold(patternGold);
    totalGoldEarned += patternGold;
    updateGold(player.gold);
  }

  // Emit score data for the animator
  eventBus.emit('tiles-scored', {
    tiles: tileScoreData,
    pattern: bestPattern,
    relics: relicChain,
    baseTotal: baseChips,
    total: finalScore,
    floorScore: opScore,
    threshold: scoreThreshold
  });

  // Update HUD score
  updateScore(opScore, scoreThreshold);
}

function checkOpCompletion() {
  if (checkWinCondition(currentGrid)) {
    completeOp();
  }
}

function completeOp() {
  const blindType = gameState.getBlindType();
  const ante = gameState.runData.ante;

  // Determine score tier and bonus gold
  const [silverThreshold, goldThreshold] = getScoreTiers(ante, blindType);
  let tier = 0; // 0=bronze, 1=silver, 2=gold
  let tierBonus = 0;
  if (opScore >= goldThreshold) {
    tier = 2;
    tierBonus = 5;
  } else if (opScore >= silverThreshold) {
    tier = 1;
    tierBonus = 2;
  }

  // Award completion gold (base + tier bonus)
  const baseGold = getOpCompletionGold(blindType);
  const totalGold = baseGold + tierBonus;
  player.addGold(totalGold);
  totalGoldEarned += totalGold;

  // Earn interest (Balatro-style)
  const maxInterest = 5 + (runState.interestCapBoost || 0);
  const interest = Math.min(maxInterest, Math.floor(player.gold / 5));
  if (interest > 0) {
    player.addGold(interest);
    totalGoldEarned += interest;
  }

  updateGold(player.gold);

  // Remove ethereal life at end of sector (if applicable)
  if (runState.etherealLife && gameState.runData.blindIndex === 2) {
    player.loseLife(1);
    runState.etherealLife = false;
  }

  eventBus.emit('op-complete', {
    ante,
    blindType,
    score: opScore,
    goldEarned: totalGold,
    interest,
    tier,
    tierBonus
  });

  // Show sweep report briefly, then advance
  emitState(STATES.SCORING, {
    opScore,
    goldEarned: totalGold,
    interest,
    ante,
    blindType,
    tier,
    tierBonus
  });

  // After scoring display, advance
  setTimeout(() => {
    if (gameState.current !== STATES.SCORING) return;

    if (gameState.advanceBlind()) {
      openShop();
    }
    // If advanceBlind returns false, victory state was already set
  }, 2000);
}

// ─── Shop ───
function openShop() {
  const ante = gameState.runData.ante;

  // Handle free gadget from Buffoon intel
  if (runState.freeGadget) {
    import('./items/gadget-data.js').then(mod => {
      const gadget = mod.GADGETS[Math.floor(Math.random() * mod.GADGETS.length)];
      inventory.addGadget(gadget);
    });
    runState.freeGadget = false;
  }

  currentShopOfferings = generateShop(ante, player.gold, inventory, runState);

  const items = currentShopOfferings.map(o => ({
    name: o.item.name,
    description: o.item.description,
    price: o.price,
    type: o.type,
    icon: o.item.icon,
    rarity: o.item.rarity,
    edition: o.item.edition,
    _offering: o
  }));

  const rerollCost = getRerollCost(runState);

  eventBus.emit('shop-opened', {
    items,
    gold: player.gold,
    relics: inventory.getRelics(),
    rerollCost,
    ante
  });
  emitState(STATES.SHOP);
}

function handleShopBuy(item) {
  const offering = item._offering;
  if (!offering) return;

  if (buyOffering(offering, player, inventory, runState)) {
    // If relic was acquired, trigger onAcquire
    if (offering.type === 'relic') {
      relicManager.onAcquire(offering.item, player, inventory);
    }

    updateGold(player.gold);

    // Re-render shop items to show sold state
    const items = currentShopOfferings.map(o => ({
      name: o.item.name,
      description: o.item.description + (o.sold ? ' (SOLD)' : ''),
      price: o.price,
      type: o.type,
      icon: o.item.icon,
      rarity: o.item.rarity,
      edition: o.item.edition,
      _offering: o,
      sold: o.sold
    }));
    eventBus.emit('shop-opened', {
      items,
      gold: player.gold,
      relics: inventory.getRelics(),
      rerollCost: getRerollCost(runState)
    });
  }
}

function handleShopReroll() {
  const result = rerollShop(gameState.runData.ante, player.gold, player, inventory, runState);
  if (result) {
    currentShopOfferings = result;
    const items = result.map(o => ({
      name: o.item.name,
      description: o.item.description,
      price: o.price,
      type: o.type,
      icon: o.item.icon,
      rarity: o.item.rarity,
      edition: o.item.edition,
      _offering: o
    }));
    eventBus.emit('shop-opened', {
      items,
      gold: player.gold,
      relics: inventory.getRelics(),
      rerollCost: getRerollCost(runState)
    });
    updateGold(player.gold);
  }
}

function advanceToNextOp() {
  // Reset shop discount from intel (one-time use)
  runState.shopDiscount = 0;

  showBriefing();
}

// ─── Tile Flag Handler ───
function handleTileFlag(row, col) {
  if (gameState.current !== STATES.PLAYING) return;
  if (!currentGrid) return;

  // Boss op: The Mark disables flagging
  if (currentOpData?.flaggingDisabled) return;

  const tile = currentGrid[row][col];
  const result = flagTile(currentGrid, row, col);
  if (result === null) return;

  updateTile(currentGridView.tileSprites[row][col], tile);

  // Update header mine counter (mineCount - flagCount)
  if (headerDisplay && currentGrid) {
    let flagCount = 0;
    for (const gridRow of currentGrid) {
      for (const t of gridRow) {
        if (t.state === TILE_STATES.FLAGGED) flagCount++;
      }
    }
    headerDisplay.updateMineCounter(currentOpData.mineCount - flagCount);
  }

  if (result !== true) return;

  // Golden Detector relic: flagging gives gold
  if (inventory.hasRelic('golden-detector')) {
    const goldGain = 5;
    player.addGold(goldGain);
    totalGoldEarned += goldGain;
    updateGold(player.gold);
  }

  // Track correct/incorrect flags
  if (tile.isMine) {
    player.addGold(2);
    totalGoldEarned += 2;
    updateGold(player.gold);

    const flagPatterns = detectFlagPatterns(currentGrid, tile, {
      consecutiveCorrectFlags,
      totalCorrectFlags
    });
    consecutiveCorrectFlags++;
    totalCorrectFlags++;

    // Track for Mine Collector relic
    relicManager.onCorrectFlag();
    if (relicManager.checkFlagLifeGain()) {
      player.gainLife(1);
      eventBus.emit('hud-update', { lives: player.lives, maxLives: player.maxLives });
    }

    // Award mastery XP for flag patterns
    for (const fp of flagPatterns) {
      const masteryId = fp.pattern.toLowerCase().replace(/_/g, '-');
      const masteryResult = addMasteryXP(masteryId);
      if (masteryResult.leveledUp) {
        eventBus.emit('mastery-level-up', { patternId: masteryId, level: masteryResult.level });
      }
    }

    // Score flag patterns
    if (flagPatterns.length > 0) {
      let screenX = 0, screenY = 0;
      if (currentGridView?.tileSprites[row]) {
        const sprite = currentGridView.tileSprites[row][col];
        const globalPos = sprite.getGlobalPosition();
        screenX = globalPos.x;
        screenY = globalPos.y;
      }

      let bestPattern = null;
      let patternMult = 1;
      for (const p of flagPatterns) {
        if (p.mult > patternMult) {
          patternMult = p.mult;
          bestPattern = { name: p.pattern, mult: p.mult, tiles: p.tiles };
        }
      }

      const flagBaseScore = 50;
      const finalScore = Math.round(flagBaseScore * patternMult);
      opScore += finalScore;
      totalScore += finalScore;

      // Update header score LED
      if (headerDisplay) headerDisplay.updateScoreCounter(opScore);

      eventBus.emit('tiles-scored', {
        tiles: [{ row, col, points: flagBaseScore, screenX, screenY }],
        pattern: bestPattern,
        relics: [],
        baseTotal: flagBaseScore,
        total: finalScore,
        floorScore: opScore,
        threshold: scoreThreshold
      });

      updateScore(opScore, scoreThreshold);
      checkOpCompletion();
    }
  } else {
    consecutiveCorrectFlags = 0;
  }
}

// ─── Gadget Use ───
function handleGadgetUse(index) {
  const gadget = inventory.useGadget(index);
  if (!gadget) return;

  relicManager.onGadgetUsed();

  const ctx = {
    player,
    grid: currentGrid,
    rows: currentGrid ? currentGrid.length : 0,
    cols: currentGrid ? currentGrid[0].length : 0,
    row: currentGrid ? Math.floor(currentGrid.length / 2) : 0,
    col: currentGrid ? Math.floor(currentGrid[0].length / 2) : 0
  };

  if (!gadget.apply) {
    eventBus.emit('gadgets-updated', { gadgets: inventory.getGadgets() });
    return;
  }

  const action = gadget.apply(ctx);
  if (!action) {
    eventBus.emit('gadgets-updated', { gadgets: inventory.getGadgets() });
    return;
  }

  applyGadgetAction(action);
  eventBus.emit('gadgets-updated', { gadgets: inventory.getGadgets() });
}

function applyGadgetAction(action) {
  switch (action.type) {
    case 'safe-reveal':
      if (currentGrid && action.tiles) {
        for (const { row, col } of action.tiles) {
          const t = currentGrid[row]?.[col];
          if (t && t.state === TILE_STATES.HIDDEN) {
            t.state = TILE_STATES.REVEALED;
            if (currentGridView?.tileSprites[row]) {
              updateTile(currentGridView.tileSprites[row][col], t);
            }
          }
        }
      }
      break;

    case 'destroy-mines':
      if (currentGrid) {
        const mines = [];
        for (const row of currentGrid) {
          for (const t of row) {
            if (t.type === TILE_TYPES.MINE && t.state === TILE_STATES.HIDDEN) {
              mines.push(t);
            }
          }
        }
        shuffleArray(mines);
        const count = Math.min(action.count || 3, mines.length);
        for (let i = 0; i < count; i++) {
          mines[i].type = TILE_TYPES.EMPTY;
          recalcAdjacency(mines[i].row, mines[i].col);
        }
      }
      break;

    case 'relocate-mine':
      if (currentGrid) {
        const tile = currentGrid[action.row]?.[action.col];
        if (tile && tile.type === TILE_TYPES.MINE) {
          const empties = [];
          for (const row of currentGrid) {
            for (const t of row) {
              if (t.type === TILE_TYPES.EMPTY && t.state === TILE_STATES.HIDDEN) {
                empties.push(t);
              }
            }
          }
          if (empties.length > 0) {
            tile.type = TILE_TYPES.EMPTY;
            const dest = empties[Math.floor(Math.random() * empties.length)];
            dest.type = TILE_TYPES.MINE;
            recalcAdjacency(tile.row, tile.col);
            recalcAdjacency(dest.row, dest.col);
          }
        }
      }
      break;

    case 'row-scan':
      if (currentGrid && action.row >= 0 && action.row < currentGrid.length) {
        let mineCount = 0;
        for (const t of currentGrid[action.row]) {
          if (t.type === TILE_TYPES.MINE) mineCount++;
        }
        const centerCol = Math.floor(currentGrid[0].length / 2);
        const sprite = currentGridView?.tileSprites[action.row]?.[centerCol];
        if (sprite) {
          const pos = sprite.getGlobalPosition();
          showScorePopup(pos.x, pos.y, `Row: ${mineCount} mines`, 1);
        }
      }
      break;

    case 'col-scan':
      if (currentGrid && action.col >= 0 && action.col < currentGrid[0].length) {
        let mineCount = 0;
        for (const row of currentGrid) {
          if (row[action.col].type === TILE_TYPES.MINE) mineCount++;
        }
        const centerRow = Math.floor(currentGrid.length / 2);
        const sprite = currentGridView?.tileSprites[centerRow]?.[action.col];
        if (sprite) {
          const pos = sprite.getGlobalPosition();
          showScorePopup(pos.x, pos.y, `Col: ${mineCount} mines`, 1);
        }
      }
      break;

    case 'mine-check':
      if (currentGrid) {
        const t = currentGrid[action.row]?.[action.col];
        if (t && t.state === TILE_STATES.HIDDEN) {
          const isMine = t.type === TILE_TYPES.MINE;
          const sprite = currentGridView?.tileSprites[action.row]?.[action.col];
          if (sprite) {
            const pos = sprite.getGlobalPosition();
            showScorePopup(pos.x, pos.y, isMine ? '💣 MINE!' : '✅ SAFE', 1);
          }
        }
      }
      break;

    case 'score-buff':
      if (player) {
        player._scoreBuff = {
          multiplier: action.multiplier || 2,
          tilesRemaining: action.tilesRemaining || 10
        };
      }
      break;

    case 'permanent-cascade-bonus':
      if (player) {
        player._cascadeBonus = (player._cascadeBonus || 0) + (action.value || 0.5);
      }
      break;

    case 'pattern-buff':
      if (player) {
        player._patternBuff = { multBonus: action.multBonus || 3 };
      }
      break;
  }
}

function scrambleMines(count) {
  if (!currentGrid) return;
  const mines = [];
  const empties = [];
  for (const row of currentGrid) {
    for (const t of row) {
      if (t.type === TILE_TYPES.MINE && t.state === TILE_STATES.HIDDEN) mines.push(t);
      if (t.type === TILE_TYPES.EMPTY && t.state === TILE_STATES.HIDDEN) empties.push(t);
    }
  }
  shuffleArray(mines);
  shuffleArray(empties);
  const n = Math.min(count, mines.length, empties.length);
  for (let i = 0; i < n; i++) {
    mines[i].type = TILE_TYPES.EMPTY;
    empties[i].type = TILE_TYPES.MINE;
    recalcAdjacency(mines[i].row, mines[i].col);
    recalcAdjacency(empties[i].row, empties[i].col);
  }
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function recalcAdjacency(row, col) {
  if (!currentGrid) return;
  const rows = currentGrid.length;
  const cols = currentGrid[0].length;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = row + dr, c = col + dc;
      if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
      const t = currentGrid[r][c];
      if (t.type === TILE_TYPES.MINE) continue;
      let count = 0;
      for (let dr2 = -1; dr2 <= 1; dr2++) {
        for (let dc2 = -1; dc2 <= 1; dc2++) {
          if (dr2 === 0 && dc2 === 0) continue;
          const nr = r + dr2, nc = c + dc2;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && currentGrid[nr][nc].type === TILE_TYPES.MINE) {
            count++;
          }
        }
      }
      t.adjacentMines = count;
    }
  }
}

// ─── Reset ───
function resetGame() {
  if (currentGridView) {
    app.stage.removeChild(currentGridView.container);
    currentGridView = null;
  }
  if (currentGridInput) {
    currentGridInput.destroy();
    currentGridInput = null;
  }

  if (smiley) smiley.container.visible = false;

  // Remove header on menu
  if (headerDisplay) {
    app.stage.removeChild(headerDisplay.getContainer());
    headerDisplay = null;
  }

  player = null;
  inventory = null;
  relicManager = null;
  currentGrid = null;
  currentOpData = null;
  opScore = 0;
  totalScore = 0;
  consecutiveCorrectFlags = 0;
  totalCorrectFlags = 0;
  totalMinesHit = 0;
  totalPatternsTriggered = 0;
  totalGoldEarned = 0;
  runStartTime = 0;
  seenBossOps = [];
  runState = {};

  emitState(STATES.MENU);
}

// ─── Meta-Progression ───
function finishRun(won, causeOfDeath) {
  const runResult = {
    opsCleared: gameState.runData?.blindsCompleted || 0,
    totalScore,
    patternsTriggered: totalPatternsTriggered,
    minesHit: totalMinesHit,
    correctFlags: totalCorrectFlags,
    goldEarned: totalGoldEarned,
    anteReached: gameState.runData?.ante || 1,
    causeOfDeath,
    kitId: player?.kitId || 'red',
    won,
    duration: Date.now() - runStartTime,
    relicsHeld: inventory ? inventory.getRelics().length : 0,
    requisitionsOwned: runState.requisitions?.length || 0
  };

  recordRun(runResult);

  const newUnlocks = checkUnlockConditions(runResult);
  if (newUnlocks.length > 0) {
    eventBus.emit('new-unlocks', newUnlocks);
  }
}

// ─── Helpers ───
function getRunSummary() {
  return {
    score: totalScore,
    ante: gameState.runData?.ante || 1,
    opsCompleted: gameState.runData?.blindsCompleted || 0,
    relicsHeld: inventory ? inventory.getRelics().length : 0,
    kitId: player?.kitId || 'red'
  };
}

// ─── Test API ───
if (new URLSearchParams(window.location.search).has('test')) {
  window.__TEST__ = {
    startRun(kitId) {
      eventBus.emit('start-run', { kitId: kitId || 'red' });
    },
    setState(name) { emitState(name); },
    getState() { return gameState.current; },
    getPlayer() { return player; },
    getGrid() { return currentGrid; },
    getScore() { return { op: opScore, total: totalScore, threshold: scoreThreshold }; },
    revealTile(row, col) { handleTileReveal(row, col); },
    flagTile(row, col) { handleTileFlag(row, col); },
    playOp() { startOp(); },
    advanceOp() { advanceToNextOp(); },
    setAnte(ante) {
      if (gameState.runData) gameState.runData.ante = ante;
    },
    getInventory() { return inventory; },
    getRelicManager() { return relicManager; },
    getRunData() { return gameState.runData; },
    getRunState() { return runState; },
    getEventBus() { return eventBus; },
    addRelic(relicId) {
      const relic = getRelicById(relicId);
      if (relic && inventory) {
        inventory.addRelic(relic);
        relicManager.onAcquire(relic, player, inventory);
        return true;
      }
      return false;
    },
    getVisualState() {
      return {
        screen: gameState.current,
        opScore, totalScore, scoreThreshold,
        lives: player?.lives, maxLives: player?.maxLives, gold: player?.gold,
        ante: gameState.runData?.ante,
        blindType: gameState.getBlindType(),
        relics: inventory?.getRelics().length || 0,
        gadgets: inventory?.getGadgets().length || 0
      };
    }
  };
}

// ─── Boot ───
init().catch(console.error);

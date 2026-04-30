// Pattern detection for scoring multipliers

import { TILE_TYPES, TILE_STATES } from './tile.js';
import { getPatternMult } from '../scoring/pattern-registry.js';

export const PATTERNS = {
  CASCADE: 'CASCADE',
  MEGA_CASCADE: 'MEGA_CASCADE',
  FULL_ROW: 'FULL_ROW',
  FULL_COLUMN: 'FULL_COLUMN',
  MATCHED_SET: 'MATCHED_SET',
  NUMBER_RUN: 'NUMBER_RUN',
  PERFECT_CORNER: 'PERFECT_CORNER',
  SAFE_SWEEP: 'SAFE_SWEEP',
  MINE_DANCER: 'MINE_DANCER',
  DEDUCTION_CHAIN: 'DEDUCTION_CHAIN',
  FULL_CLEAR: 'FULL_CLEAR',
  LUCKY_7: 'LUCKY_7',
};

/**
 * Detect scoring patterns after a reveal action.
 * @param {Tile[][]} grid - The full grid
 * @param {Tile[]} revealedTiles - Tiles just revealed in this action
 * @param {Object} [context] - Optional context for stateful patterns
 *   consecutiveCorrectFlags: number - how many correct flags in a row
 *   totalCorrectFlags: number - total correct flags this floor
 * @returns {Array<{pattern: string, tiles: Tile[], mult: number}>}
 */
export function detectPatterns(grid, revealedTiles, context = {}) {
  const results = [];

  if (revealedTiles.length === 0) return results;

  const rows = grid.length;
  const cols = grid[0].length;

  // MEGA_CASCADE: 20+ tiles revealed in one action (checked first, supercedes CASCADE)
  if (revealedTiles.length >= 20) {
    results.push({ pattern: PATTERNS.MEGA_CASCADE, tiles: revealedTiles, mult: getPatternMult('MEGA_CASCADE') });
  }
  // CASCADE: 8+ tiles revealed in one action
  else if (revealedTiles.length >= 8) {
    results.push({ pattern: PATTERNS.CASCADE, tiles: revealedTiles, mult: getPatternMult('CASCADE') });
  }

  // FULL_ROW: entire row revealed
  for (let r = 0; r < rows; r++) {
    if (grid[r].every(t => t.isRevealed)) {
      if (revealedTiles.some(t => t.row === r)) {
        results.push({ pattern: PATTERNS.FULL_ROW, tiles: grid[r].slice(), mult: getPatternMult('FULL_ROW') });
      }
    }
  }

  // FULL_COLUMN: entire column revealed
  for (let c = 0; c < cols; c++) {
    const colTiles = [];
    let allRevealed = true;
    for (let r = 0; r < rows; r++) {
      colTiles.push(grid[r][c]);
      if (!grid[r][c].isRevealed) allRevealed = false;
    }
    if (allRevealed && revealedTiles.some(t => t.col === c)) {
      results.push({ pattern: PATTERNS.FULL_COLUMN, tiles: colTiles, mult: getPatternMult('FULL_COLUMN') });
    }
  }

  // MATCHED_SET: 3+ same number adjacent among revealed tiles
  const numberTiles = revealedTiles.filter(
    t => t.type === TILE_TYPES.EMPTY && t.adjacentMines > 0
  );
  const matchedSets = findMatchedSets(grid, numberTiles, rows, cols);
  for (const set of matchedSets) {
    // base + extra per tile beyond 3 + mastery bonus
    const mult = getPatternMult('MATCHED_SET') + (set.tiles.length - 3) * 1;
    results.push({ pattern: PATTERNS.MATCHED_SET, tiles: set.tiles, mult });
  }

  // NUMBER_RUN: 1-2-3-4 in sequence among revealed
  const runs = findNumberRuns(grid, revealedTiles, rows, cols);
  for (const run of runs) {
    results.push({ pattern: PATTERNS.NUMBER_RUN, tiles: run, mult: getPatternMult('NUMBER_RUN') });
  }

  // PERFECT_CORNER: all 4 grid corners are revealed
  if (rows >= 2 && cols >= 2) {
    const corners = [
      grid[0][0],
      grid[0][cols - 1],
      grid[rows - 1][0],
      grid[rows - 1][cols - 1]
    ];
    if (corners.every(t => t.isRevealed)) {
      // Only trigger if this reveal completed one of the corners
      if (revealedTiles.some(t =>
        (t.row === 0 && t.col === 0) ||
        (t.row === 0 && t.col === cols - 1) ||
        (t.row === rows - 1 && t.col === 0) ||
        (t.row === rows - 1 && t.col === cols - 1)
      )) {
        results.push({ pattern: PATTERNS.PERFECT_CORNER, tiles: corners, mult: getPatternMult('PERFECT_CORNER') });
      }
    }
  }

  // SAFE_SWEEP: 20+ tiles revealed total without hitting a mine this action
  const hitMine = revealedTiles.some(t => t.isMine);
  if (!hitMine && countTotalRevealed(grid) >= 20) {
    results.push({ pattern: PATTERNS.SAFE_SWEEP, tiles: revealedTiles, mult: getPatternMult('SAFE_SWEEP') });
  }

  // LUCKY_7: reveal a tile with adjacentMines === 7
  const lucky7Tiles = revealedTiles.filter(
    t => t.type === TILE_TYPES.EMPTY && t.adjacentMines === 7
  );
  if (lucky7Tiles.length > 0) {
    results.push({ pattern: PATTERNS.LUCKY_7, tiles: lucky7Tiles, mult: getPatternMult('LUCKY_7') });
  }

  // FULL_CLEAR: all non-mine tiles revealed
  const allNonMineRevealed = grid.every(row =>
    row.every(t => t.isMine || t.isRevealed)
  );
  if (allNonMineRevealed) {
    results.push({ pattern: PATTERNS.FULL_CLEAR, tiles: revealedTiles, mult: getPatternMult('FULL_CLEAR') });
  }

  return results;
}

/**
 * Detect flag-based patterns. Called separately when a flag is placed.
 * @param {Tile[][]} grid
 * @param {Tile} flaggedTile - The tile that was just flagged
 * @param {Object} context
 *   consecutiveCorrectFlags: number
 *   totalCorrectFlags: number
 * @returns {Array<{pattern: string, tiles: Tile[], mult: number}>}
 */
export function detectFlagPatterns(grid, flaggedTile, context = {}) {
  const results = [];

  // Only score if the flag is on an actual mine (correct flag)
  if (!flaggedTile.isMine) return results;

  const consecutive = (context.consecutiveCorrectFlags || 0) + 1;
  const total = (context.totalCorrectFlags || 0) + 1;

  // MINE_DANCER: 3+ correct flags consecutively
  if (consecutive >= 3) {
    results.push({ pattern: PATTERNS.MINE_DANCER, tiles: [flaggedTile], mult: getPatternMult('MINE_DANCER') });
  }

  // DEDUCTION_CHAIN: 5+ correct flags total this floor
  if (total >= 5) {
    results.push({ pattern: PATTERNS.DEDUCTION_CHAIN, tiles: [flaggedTile], mult: getPatternMult('DEDUCTION_CHAIN') });
  }

  return results;
}

/**
 * Find groups of 3+ adjacent tiles with the same number.
 */
function findMatchedSets(grid, numberTiles, rows, cols) {
  const sets = [];
  const visited = new Set();

  for (const tile of numberTiles) {
    const key = `${tile.row},${tile.col}`;
    if (visited.has(key)) continue;

    // BFS for connected tiles with same number
    const num = tile.adjacentMines;
    const group = [];
    const queue = [tile];
    const groupVisited = new Set();
    groupVisited.add(key);

    while (queue.length > 0) {
      const t = queue.shift();
      group.push(t);

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = t.row + dr;
          const nc = t.col + dc;
          const nk = `${nr},${nc}`;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (groupVisited.has(nk)) continue;

          const neighbor = grid[nr][nc];
          if (neighbor.isRevealed && neighbor.type === TILE_TYPES.EMPTY && neighbor.adjacentMines === num) {
            groupVisited.add(nk);
            queue.push(neighbor);
          }
        }
      }
    }

    if (group.length >= 3) {
      sets.push({ number: num, tiles: group });
      for (const t of group) visited.add(`${t.row},${t.col}`);
    }
  }

  return sets;
}

/**
 * Find 1-2-3-4 (or longer) number sequences among adjacent revealed tiles.
 */
function findNumberRuns(grid, revealedTiles, rows, cols) {
  const runs = [];

  const numbered = revealedTiles.filter(
    t => t.type === TILE_TYPES.EMPTY && t.adjacentMines > 0
  );

  // Start sequences from tiles with adjacentMines === 1
  const starts = numbered.filter(t => t.adjacentMines === 1);

  for (const start of starts) {
    const chain = buildChain(grid, start, rows, cols);
    if (chain.length >= 4) {
      runs.push(chain);
    }
  }

  return runs;
}

/**
 * Build an ascending chain of adjacent number tiles (1-2-3-4...).
 */
function buildChain(grid, start, rows, cols) {
  const chain = [start];
  let current = start;
  let targetNum = 2;

  while (true) {
    let found = null;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = current.row + dr;
        const nc = current.col + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

        const neighbor = grid[nr][nc];
        if (
          neighbor.isRevealed &&
          neighbor.type === TILE_TYPES.EMPTY &&
          neighbor.adjacentMines === targetNum &&
          !chain.includes(neighbor)
        ) {
          found = neighbor;
          break;
        }
      }
      if (found) break;
    }

    if (!found) break;
    chain.push(found);
    current = found;
    targetNum++;
  }

  return chain;
}

function countTotalRevealed(grid) {
  let count = 0;
  for (const row of grid) {
    for (const tile of row) {
      if (tile.isRevealed) count++;
    }
  }
  return count;
}

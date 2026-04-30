// Op Generator — creates pure minesweeper boards for each op
// No enemies, loot, shrines, traps, or exits — just tiles and mines

import { Tile, TILE_TYPES } from '../grid/tile.js';
import { getAnteConfig, getOpTarget, OP_TYPES } from './ante-config.js';

/**
 * Generate a pure minesweeper board for an op.
 * Mines are NOT placed here — they're placed on first click (same as v2).
 *
 * @param {number} ante - 1-indexed ante number
 * @param {string} opType - RECON, SWEEP, or BOSS
 * @param {Object} [bossOp] - optional boss op mutation
 * @returns {{ grid, rows, cols, mineCount, scoreThreshold, ante, blindType, bossBlind }}
 */
export function generateOp(ante, opType, bossOp = null) {
  const config = getAnteConfig(ante);
  const { rows, cols } = config;
  const mineCount = Math.floor(rows * cols * config.mineDensity);

  // Build empty grid
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(new Tile(r, c));
    }
    grid.push(row);
  }

  return {
    grid,
    rows,
    cols,
    mineCount,
    scoreThreshold: getOpTarget(ante, opType),
    ante,
    blindType: opType, // keep blindType key for backward compat
    bossBlind: bossOp  // keep bossBlind key for backward compat
  };
}

// Backward compatibility alias
export const generateBlind = generateOp;

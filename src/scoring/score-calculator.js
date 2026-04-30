import { eventBus } from '../core/event-bus.js';

const BASE_POINTS = [5, 10, 15, 25, 40, 60, 80];

export function calculateTileScore(tile, relicMults = {}) {
  const num = tile.adjacentMines;
  const base = num < BASE_POINTS.length ? BASE_POINTS[num] : 80;
  const relicMult = relicMults.tileMult || 1;
  return Math.round(base * relicMult);
}

export function calculateFloorScore(tileScores, patterns = [], relicMult = 1) {
  const tileTotal = tileScores.reduce((sum, s) => sum + s, 0);
  const patternMult = patterns.reduce((m, p) => m * p.multiplier, 1);
  return Math.round(tileTotal * patternMult * relicMult);
}

// ─── Gold Economy ───
// Base gold awarded for completing an op
const OP_COMPLETION_GOLD = {
  SMALL: 3,  // Recon
  BIG: 4,    // Sweep
  BOSS: 5    // Boss
};

/**
 * Calculate gold earned from completing an op.
 * Base + interest on held gold.
 */
export function getOpCompletionGold(opType) {
  return OP_COMPLETION_GOLD[opType] || 3;
}

// Backward compatibility alias
export const getBlindCompletionGold = getOpCompletionGold;

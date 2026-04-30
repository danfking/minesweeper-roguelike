// Pattern definitions — the "poker hands" of Boom Town
// Each pattern has a base multiplier boosted by cross-run mastery progression

import { getMasteryBonus } from '../meta/mastery.js';

export const PATTERNS = {
  CASCADE: {
    id: 'cascade',
    name: 'Cascade',
    description: 'Reveal 8+ tiles from a single click',
    baseMult: 2.0,
    minTiles: 8,
    level: 1
  },
  MEGA_CASCADE: {
    id: 'mega-cascade',
    name: 'Mega Cascade',
    description: 'Reveal 20+ tiles from a single click',
    baseMult: 4.0,
    minTiles: 20,
    level: 1
  },
  FULL_ROW: {
    id: 'full-row',
    name: 'Full Row',
    description: 'Clear every tile in a row',
    baseMult: 3.0,
    level: 1
  },
  FULL_COLUMN: {
    id: 'full-column',
    name: 'Full Column',
    description: 'Clear every tile in a column',
    baseMult: 3.0,
    level: 1
  },
  NUMBER_RUN: {
    id: 'number-run',
    name: 'Number Run',
    description: 'Reveal 1-2-3-4 adjacent in sequence',
    baseMult: 2.5,
    level: 1
  },
  MATCHED_SET: {
    id: 'matched-set',
    name: 'Matched Set',
    description: '3+ same number adjacent',
    baseMult: 2.0,
    extraPerMatch: 1.0,
    minCount: 3,
    level: 1
  },
  PERFECT_CORNER: {
    id: 'perfect-corner',
    name: 'Perfect Corner',
    description: 'Clear all 4 grid corners',
    baseMult: 4.0,
    level: 1
  },
  SAFE_SWEEP: {
    id: 'safe-sweep',
    name: 'Safe Sweep',
    description: '20 reveals without hitting a mine',
    baseMult: 1.5,
    minTiles: 20,
    level: 1
  },
  MINE_DANCER: {
    id: 'mine-dancer',
    name: 'Mine Dancer',
    description: 'Flag 3+ correct mines consecutively',
    baseMult: 2.0,
    minFlags: 3,
    level: 1
  },
  DEDUCTION_CHAIN: {
    id: 'deduction-chain',
    name: 'Deduction Chain',
    description: 'Deduce and flag 5+ mines',
    baseMult: 3.0,
    minFlags: 5,
    level: 1
  },
  FULL_CLEAR: {
    id: 'full-clear',
    name: 'Full Clear',
    description: 'Reveal every non-mine tile on the floor',
    baseMult: 5.0,
    level: 1
  },
  LUCKY_7: {
    id: 'lucky-7',
    name: 'Lucky 7',
    description: 'Reveal a "7" tile',
    baseMult: 7.0,
    level: 1
  }
};

/**
 * Get effective multiplier for a pattern, accounting for mastery level.
 * Returns baseMult + masteryBonus (e.g. Lv5 CASCADE = 2.0 + 0.8 = 2.8).
 */
export function getPatternMult(patternType) {
  const p = PATTERNS[patternType];
  if (!p) return 1;
  return p.baseMult + getMasteryBonus(p.id);
}

export function getPattern(patternType) {
  return PATTERNS[patternType] || null;
}

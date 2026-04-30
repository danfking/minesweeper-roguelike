// Pattern Mastery — persistent cross-run progression
// Each of 12 patterns has a mastery level (1-10) that increases its base multiplier

import { saveManager } from '../core/save-manager.js';

const SAVE_KEY = 'mastery';
const MAX_LEVEL = 10;
const BONUS_PER_LEVEL = 0.2;

// XP required to reach each level (index 0 = Lv2 threshold, etc.)
const LEVEL_THRESHOLDS = [5, 12, 22, 35, 50, 70, 95, 125, 160];

// All pattern IDs that can gain mastery
const PATTERN_IDS = [
  'cascade', 'mega-cascade', 'full-row', 'full-column',
  'number-run', 'matched-set', 'perfect-corner', 'safe-sweep',
  'mine-dancer', 'deduction-chain', 'full-clear', 'lucky-7'
];

let _data = null;

function _ensureLoaded() {
  if (_data) return;
  _data = saveManager.load(SAVE_KEY) || {};
  // Ensure all patterns have entries
  for (const id of PATTERN_IDS) {
    if (!_data[id]) {
      _data[id] = { xp: 0 };
    }
  }
}

function _save() {
  saveManager.save(SAVE_KEY, _data);
}

function _xpToLevel(xp) {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 2; // Lv2 at index 0, etc.
    } else {
      break;
    }
  }
  return Math.min(level, MAX_LEVEL);
}

/**
 * Get the mastery level for a pattern (1-10).
 */
export function getMasteryLevel(patternId) {
  _ensureLoaded();
  const entry = _data[patternId];
  return entry ? _xpToLevel(entry.xp) : 1;
}

/**
 * Get the mastery XP for a pattern.
 */
export function getMasteryXP(patternId) {
  _ensureLoaded();
  return _data[patternId]?.xp || 0;
}

/**
 * Get XP needed for next level, or null if max.
 */
export function getXPToNextLevel(patternId) {
  const level = getMasteryLevel(patternId);
  if (level >= MAX_LEVEL) return null;
  const idx = level - 1; // level 1 -> index 0 for threshold to Lv2
  return LEVEL_THRESHOLDS[idx] - getMasteryXP(patternId);
}

/**
 * Add 1 XP to a pattern's mastery. Call each time the pattern triggers.
 * Returns { level, leveledUp, bonus } with the new state.
 */
export function addMasteryXP(patternId) {
  _ensureLoaded();
  if (!_data[patternId]) {
    _data[patternId] = { xp: 0 };
  }

  const prevLevel = _xpToLevel(_data[patternId].xp);
  _data[patternId].xp++;
  const newLevel = _xpToLevel(_data[patternId].xp);
  _save();

  return {
    level: newLevel,
    leveledUp: newLevel > prevLevel,
    bonus: getMasteryBonus(patternId)
  };
}

/**
 * Get the multiplier bonus from mastery.
 * Lv1 = +0, Lv2 = +0.2, ..., Lv10 = +1.8
 */
export function getMasteryBonus(patternId) {
  const level = getMasteryLevel(patternId);
  return (level - 1) * BONUS_PER_LEVEL;
}

/**
 * Get all mastery data for display purposes.
 * Returns { [patternId]: { xp, level, bonus, nextXP } }
 */
export function getAllMastery() {
  _ensureLoaded();
  const result = {};
  for (const id of PATTERN_IDS) {
    const level = getMasteryLevel(id);
    result[id] = {
      xp: getMasteryXP(id),
      level,
      bonus: getMasteryBonus(id),
      nextXP: getXPToNextLevel(id)
    };
  }
  return result;
}

/**
 * Reset mastery data (for testing).
 */
export function resetMastery() {
  _data = null;
  saveManager.save(SAVE_KEY, {});
}

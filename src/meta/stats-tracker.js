// Run Stats — per-run and lifetime statistics
// Persists via SaveManager to localStorage

import { saveManager } from '../core/save-manager.js';

const SAVE_KEY = 'stats';
const MAX_HISTORY = 50; // keep last 50 runs

let _data = null;

function _ensureLoaded() {
  if (_data) return;
  _data = saveManager.load(SAVE_KEY) || _defaultData();
}

function _defaultData() {
  return {
    lifetime: {
      totalRuns: 0,
      wins: 0,
      bestScore: 0,
      mostFloors: 0,
      totalPatternsTriggered: 0,
      totalMinesHit: 0,
      totalCorrectFlags: 0,
      totalGoldEarned: 0,
      classUsage: {} // { classId: count }
    },
    history: [] // array of runData objects, newest first
  };
}

function _save() {
  saveManager.save(SAVE_KEY, _data);
}

/**
 * Record a completed run.
 * @param {Object} runData
 *   floorsCleared, totalScore, patternsTriggered, relicsHeld, minesHit,
 *   correctFlags, goldEarned, causeOfDeath, className, duration, won, zonesCleared
 */
export function recordRun(runData) {
  _ensureLoaded();

  const lt = _data.lifetime;
  lt.totalRuns++;
  if (runData.won) lt.wins++;
  if (runData.totalScore > lt.bestScore) lt.bestScore = runData.totalScore;
  if (runData.floorsCleared > lt.mostFloors) lt.mostFloors = runData.floorsCleared;
  lt.totalPatternsTriggered += (runData.patternsTriggered || 0);
  lt.totalMinesHit += (runData.minesHit || 0);
  lt.totalCorrectFlags += (runData.correctFlags || 0);
  lt.totalGoldEarned += (runData.goldEarned || 0);

  if (runData.className) {
    lt.classUsage[runData.className] = (lt.classUsage[runData.className] || 0) + 1;
  }

  // Add to history (newest first, capped)
  _data.history.unshift({
    ...runData,
    timestamp: Date.now()
  });
  if (_data.history.length > MAX_HISTORY) {
    _data.history.length = MAX_HISTORY;
  }

  _save();
}

/**
 * Get lifetime aggregate stats.
 */
export function getLifetimeStats() {
  _ensureLoaded();
  const lt = _data.lifetime;

  // Compute favorite class
  let favoriteClass = null;
  let maxUsage = 0;
  for (const [cls, count] of Object.entries(lt.classUsage)) {
    if (count > maxUsage) {
      maxUsage = count;
      favoriteClass = cls;
    }
  }

  return {
    ...lt,
    favoriteClass,
    winRate: lt.totalRuns > 0 ? (lt.wins / lt.totalRuns * 100).toFixed(1) + '%' : '0%'
  };
}

/**
 * Get run history (newest first).
 * @param {number} [limit] — max entries to return
 */
export function getRunHistory(limit) {
  _ensureLoaded();
  return limit ? _data.history.slice(0, limit) : [..._data.history];
}

/**
 * Reset stats (for testing).
 */
export function resetStats() {
  _data = null;
  saveManager.save(SAVE_KEY, _defaultData());
}

// Unlock Tracker — tier-based progression across runs
// Controls which kits and relics are available

import { saveManager } from '../core/save-manager.js';

const SAVE_KEY = 'unlocks';

// Unlock conditions keyed by unlock ID
// condition: { type, value } — checked against runResult
const UNLOCK_DEFS = [
  // ─── Tier 1: First few runs (unlocked by clearing early ops) ───
  { id: 'kit-reinforced',         type: 'deck',  targetId: 'reinforced',      tier: 1, condition: { type: 'blinds-cleared', value: 3 },  description: 'Clear 3 ops' },
  { id: 'relic-chain-lightning', type: 'relic', targetId: 'chain-lightning', tier: 1, condition: { type: 'blinds-cleared', value: 1 }, description: 'Clear 1 op' },
  { id: 'relic-treasure-map',   type: 'relic', targetId: 'treasure-map',   tier: 1, condition: { type: 'blinds-cleared', value: 2 }, description: 'Clear 2 ops' },
  { id: 'relic-danger-sense',   type: 'relic', targetId: 'danger-sense',   tier: 1, condition: { type: 'mines-hit', value: 5 },       description: 'Hit 5 mines in a run' },
  { id: 'relic-number-cruncher', type: 'relic', targetId: 'number-cruncher', tier: 1, condition: { type: 'patterns-triggered', value: 3 }, description: 'Trigger 3 patterns' },
  { id: 'relic-corner-scout',   type: 'relic', targetId: 'corner-scout',   tier: 1, condition: { type: 'blinds-cleared', value: 2 }, description: 'Clear 2 ops' },
  { id: 'relic-copper-wire',    type: 'relic', targetId: 'copper-wire',    tier: 1, condition: { type: 'total-score', value: 500 },   description: 'Score 500+ in a run' },
  { id: 'relic-magnifying-glass', type: 'relic', targetId: 'magnifying-glass', tier: 1, condition: { type: 'total-score', value: 1000 }, description: 'Score 1000+ in a run' },
  { id: 'relic-gold-nugget',    type: 'relic', targetId: 'gold-nugget',    tier: 1, condition: { type: 'blinds-cleared', value: 1 }, description: 'Clear 1 op' },
  { id: 'relic-blast-shield',   type: 'relic', targetId: 'blast-shield',   tier: 1, condition: { type: 'mines-hit', value: 3 },       description: 'Hit 3 mines in a run' },
  { id: 'relic-steel-beam',     type: 'relic', targetId: 'steel-beam',     tier: 1, condition: { type: 'blinds-cleared', value: 3 }, description: 'Clear 3 ops' },
  { id: 'relic-pattern-student', type: 'relic', targetId: 'pattern-student', tier: 1, condition: { type: 'patterns-triggered', value: 5 }, description: 'Trigger 5 patterns' },

  // ─── Tier 1 (new relics) ───
  { id: 'relic-loaded-dice',    type: 'relic', targetId: 'loaded-dice',    tier: 1, condition: { type: 'blinds-cleared', value: 1 }, description: 'Clear 1 op' },
  { id: 'relic-double-down',    type: 'relic', targetId: 'double-down',    tier: 1, condition: { type: 'total-score', value: 300 }, description: 'Score 300+ in a run' },
  { id: 'relic-mine-repellent', type: 'relic', targetId: 'mine-repellent', tier: 1, condition: { type: 'blinds-cleared', value: 2 }, description: 'Clear 2 ops' },
  { id: 'relic-dynamite-stick', type: 'relic', targetId: 'dynamite-stick', tier: 1, condition: { type: 'patterns-triggered', value: 2 }, description: 'Trigger 2 patterns' },
  { id: 'relic-mine-whisperer', type: 'relic', targetId: 'mine-whisperer', tier: 1, condition: { type: 'correct-flags', value: 3 }, description: 'Flag 3 mines correctly' },
  { id: 'relic-hot-streak',     type: 'relic', targetId: 'hot-streak',     tier: 1, condition: { type: 'blinds-cleared', value: 3 }, description: 'Clear 3 ops' },
  { id: 'relic-shop-magnet',    type: 'relic', targetId: 'shop-magnet',    tier: 1, condition: { type: 'total-score', value: 1500 }, description: 'Score 1500+ in a run' },
  { id: 'relic-gold-tooth',     type: 'relic', targetId: 'gold-tooth',     tier: 1, condition: { type: 'blinds-cleared', value: 2 }, description: 'Clear 2 ops' },
  { id: 'relic-bomb-suit',      type: 'relic', targetId: 'bomb-suit',      tier: 1, condition: { type: 'mines-hit', value: 3 }, description: 'Hit 3 mines in a run' },
  { id: 'relic-jackpot-token',  type: 'relic', targetId: 'jackpot-token',  tier: 2, condition: { type: 'patterns-triggered', value: 7 }, description: 'Trigger 7 patterns' },
  { id: 'relic-power-surge',    type: 'relic', targetId: 'power-surge',    tier: 2, condition: { type: 'blinds-cleared', value: 6 }, description: 'Clear 6 ops' },

  // ─── Tier 2: Mid progression (ante 3+) ───
  { id: 'kit-funded',            type: 'deck',  targetId: 'funded',         tier: 2, condition: { type: 'blinds-cleared', value: 6 },   description: 'Clear 6 ops' },
  { id: 'kit-salvage',           type: 'deck',  targetId: 'salvage',        tier: 2, condition: { type: 'ante-reached', value: 3 },     description: 'Reach Sector 3' },
  { id: 'relic-cascade-amplifier', type: 'relic', targetId: 'cascade-amplifier', tier: 2, condition: { type: 'total-score', value: 5000 }, description: 'Score 5000+ in a run' },
  { id: 'relic-golden-detector', type: 'relic', targetId: 'golden-detector', tier: 2, condition: { type: 'correct-flags', value: 10 }, description: 'Flag 10 mines correctly' },
  { id: 'relic-void-walker',    type: 'relic', targetId: 'void-walker',    tier: 2, condition: { type: 'ante-reached', value: 3 },    description: 'Reach Sector 3' },
  { id: 'relic-diamond-drill',  type: 'relic', targetId: 'diamond-drill',  tier: 2, condition: { type: 'total-score', value: 10000 }, description: 'Score 10000+' },
  { id: 'relic-geiger-counter', type: 'relic', targetId: 'geiger-counter', tier: 2, condition: { type: 'blinds-cleared', value: 6 }, description: 'Clear 6 ops' },
  { id: 'relic-the-cartographer', type: 'relic', targetId: 'the-cartographer', tier: 2, condition: { type: 'ante-reached', value: 3 }, description: 'Reach Sector 3' },

  // ─── Tier 2 (new relics) ───
  { id: 'relic-blueprint',      type: 'relic', targetId: 'blueprint',      tier: 2, condition: { type: 'total-score', value: 3000 }, description: 'Score 3000+ in a run' },
  { id: 'relic-trophy-case',    type: 'relic', targetId: 'trophy-case',    tier: 2, condition: { type: 'patterns-triggered', value: 10 }, description: 'Trigger 10 patterns' },
  { id: 'relic-zone-ace',       type: 'relic', targetId: 'zone-ace',       tier: 2, condition: { type: 'ante-reached', value: 4 }, description: 'Reach Sector 4' },
  { id: 'relic-x-ray-goggles',  type: 'relic', targetId: 'x-ray-goggles',  tier: 2, condition: { type: 'total-score', value: 8000 }, description: 'Score 8000+' },
  { id: 'relic-crystal-ball',   type: 'relic', targetId: 'crystal-ball',   tier: 2, condition: { type: 'correct-flags', value: 15 }, description: 'Flag 15 mines correctly' },
  { id: 'relic-cascade-controller', type: 'relic', targetId: 'cascade-controller', tier: 2, condition: { type: 'blinds-cleared', value: 9 }, description: 'Clear 9 ops' },
  { id: 'relic-pattern-scholar', type: 'relic', targetId: 'pattern-scholar', tier: 2, condition: { type: 'patterns-triggered', value: 15 }, description: 'Trigger 15 patterns' },
  { id: 'relic-lucky-charm',    type: 'relic', targetId: 'lucky-charm',    tier: 2, condition: { type: 'ante-reached', value: 3 }, description: 'Reach Sector 3' },

  // ─── Tier 3: Late game (beat the game) ───
  { id: 'kit-reckless',          type: 'deck',  targetId: 'reckless',       tier: 3, condition: { type: 'game-won', value: 1 },         description: 'Beat the game' },
  { id: 'relic-the-gambler',    type: 'relic', targetId: 'the-gambler',    tier: 3, condition: { type: 'game-won', value: 1 },         description: 'Beat the game' },
  { id: 'relic-veterans-medal', type: 'relic', targetId: 'veterans-medal', tier: 3, condition: { type: 'total-wins', value: 3 },       description: 'Win 3 runs' },
  { id: 'relic-mine-collector', type: 'relic', targetId: 'mine-collector', tier: 3, condition: { type: 'total-wins', value: 5 },       description: 'Win 5 runs' },
  { id: 'relic-phoenix-feather', type: 'relic', targetId: 'phoenix-feather', tier: 3, condition: { type: 'total-wins', value: 2 },     description: 'Win 2 runs' },
];

// Always-available kits and relics (no unlock needed)
const STARTER_KITS = ['standard'];
const STARTER_DECKS = STARTER_KITS; // backward compat
const STARTER_RELICS = ['steel-boots', 'lucky-coin', 'scope-lens', 'thick-gloves', 'pocket-watch'];

let _data = null;

function _ensureLoaded() {
  if (_data) return;
  _data = saveManager.load(SAVE_KEY) || { unlocked: [], totalWins: 0 };
  if (!_data.unlocked) _data.unlocked = [];
  if (!_data.totalWins) _data.totalWins = 0;
}

function _save() {
  saveManager.save(SAVE_KEY, _data);
}

/**
 * Check if a specific item is unlocked.
 */
export function isUnlocked(targetId) {
  _ensureLoaded();
  if (STARTER_KITS.includes(targetId) || STARTER_RELICS.includes(targetId)) return true;
  return _data.unlocked.includes(targetId);
}

/**
 * Check unlock conditions after a run completes.
 * @param {Object} runResult
 *   blindsCleared, totalScore, patternsTriggered, minesHit, correctFlags,
 *   anteReached, won, deckId, duration
 * @returns {Array<{id, type, targetId, description}>} newly unlocked items
 */
export function checkUnlockConditions(runResult) {
  _ensureLoaded();

  if (runResult.won) {
    _data.totalWins = (_data.totalWins || 0) + 1;
  }

  const newUnlocks = [];

  for (const def of UNLOCK_DEFS) {
    if (_data.unlocked.includes(def.targetId)) continue;

    const met = _checkCondition(def.condition, runResult);
    if (met) {
      _data.unlocked.push(def.targetId);
      newUnlocks.push({
        id: def.id,
        type: def.type,
        targetId: def.targetId,
        description: def.description
      });
    }
  }

  _save();
  return newUnlocks;
}

function _checkCondition(condition, runResult) {
  switch (condition.type) {
    case 'blinds-cleared':
      return (runResult.blindsCleared || 0) >= condition.value;
    case 'total-score':
      return (runResult.totalScore || 0) >= condition.value;
    case 'patterns-triggered':
      return (runResult.patternsTriggered || 0) >= condition.value;
    case 'mines-hit':
      return (runResult.minesHit || 0) >= condition.value;
    case 'correct-flags':
      return (runResult.correctFlags || 0) >= condition.value;
    case 'ante-reached':
      return (runResult.anteReached || 0) >= condition.value;
    case 'game-won':
      return !!runResult.won;
    case 'total-wins':
      return (_data.totalWins || 0) >= condition.value;
    default:
      return false;
  }
}

/**
 * Get all relic IDs the player has unlocked (starters + earned).
 */
export function getUnlockedRelics() {
  _ensureLoaded();
  const relicDefs = UNLOCK_DEFS.filter(d => d.type === 'relic');
  const unlockedIds = new Set(STARTER_RELICS);
  for (const def of relicDefs) {
    if (_data.unlocked.includes(def.targetId)) {
      unlockedIds.add(def.targetId);
    }
  }
  return [...unlockedIds];
}

/**
 * Get all kit IDs the player has unlocked (starters + earned).
 */
export function getUnlockedKits() {
  _ensureLoaded();
  const kitDefs = UNLOCK_DEFS.filter(d => d.type === 'deck');
  const unlockedIds = new Set(STARTER_KITS);
  for (const def of kitDefs) {
    if (_data.unlocked.includes(def.targetId)) {
      unlockedIds.add(def.targetId);
    }
  }
  return [...unlockedIds];
}

// Backward compatibility alias
export const getUnlockedDecks = getUnlockedKits;

/**
 * Get all unlock definitions for UI display.
 */
export function getAllUnlockDefs() {
  return UNLOCK_DEFS.map(def => ({
    ...def,
    unlocked: isUnlocked(def.targetId)
  }));
}

/**
 * Reset unlock data (for testing).
 */
export function resetProgression() {
  _data = null;
  saveManager.save(SAVE_KEY, { unlocked: [], totalWins: 0 });
}

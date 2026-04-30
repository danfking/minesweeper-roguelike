// Ante configuration — 8 antes × 3 ops each (Recon, Sweep, Boss)

export const OP_TYPES = {
  RECON: 'SMALL',
  SWEEP: 'BIG',
  BOSS: 'BOSS'
};

// Backward compatibility alias
export const BLIND_TYPES = OP_TYPES;

// Grid size and mine density per ante
const ANTE_TABLE = [
  { ante: 1, rows: 8,  cols: 8,  mineDensity: 0.15, targets: [300, 500, 800] },
  { ante: 2, rows: 9,  cols: 9,  mineDensity: 0.16, targets: [600, 1000, 1600] },
  { ante: 3, rows: 10, cols: 10, mineDensity: 0.17, targets: [1200, 2000, 3200] },
  { ante: 4, rows: 10, cols: 12, mineDensity: 0.18, targets: [2400, 4000, 6500] },
  { ante: 5, rows: 12, cols: 12, mineDensity: 0.19, targets: [5000, 8000, 13000] },
  { ante: 6, rows: 12, cols: 14, mineDensity: 0.20, targets: [10000, 16000, 26000] },
  { ante: 7, rows: 14, cols: 14, mineDensity: 0.21, targets: [20000, 33000, 55000] },
  { ante: 8, rows: 14, cols: 16, mineDensity: 0.22, targets: [40000, 66000, 110000] }
];

/**
 * Get config for a specific ante (1-indexed).
 */
export function getAnteConfig(ante) {
  const idx = Math.max(0, Math.min(ante - 1, ANTE_TABLE.length - 1));
  return ANTE_TABLE[idx];
}

/**
 * Get the score target for a specific ante + op type.
 * @param {number} ante - 1-indexed ante number
 * @param {string} opType - RECON (SMALL), SWEEP (BIG), or BOSS
 */
export function getOpTarget(ante, opType) {
  const config = getAnteConfig(ante);
  switch (opType) {
    case OP_TYPES.RECON: return config.targets[0];
    case OP_TYPES.SWEEP: return config.targets[1];
    case OP_TYPES.BOSS: return config.targets[2];
    default: return config.targets[1];
  }
}

// Backward compatibility alias
export const getBlindTarget = getOpTarget;

/**
 * Get grid dimensions for a specific ante.
 */
export function getGridSize(ante) {
  const config = getAnteConfig(ante);
  return { rows: config.rows, cols: config.cols };
}

/**
 * Get mine count for a specific ante.
 */
export function getMineCount(ante) {
  const config = getAnteConfig(ante);
  return Math.floor(config.rows * config.cols * config.mineDensity);
}

/**
 * Get score tier thresholds for an ante + op type.
 * Returns [silverThreshold, goldThreshold] from the existing targets array.
 */
export function getScoreTiers(ante, opType) {
  const config = getAnteConfig(ante);
  switch (opType) {
    case OP_TYPES.RECON: return [config.targets[0], config.targets[1]];
    case OP_TYPES.SWEEP: return [config.targets[1], config.targets[2]];
    case OP_TYPES.BOSS:  return [config.targets[2], Math.floor(config.targets[2] * 1.5)];
    default:             return [config.targets[1], config.targets[2]];
  }
}

export const MAX_ANTE = ANTE_TABLE.length;

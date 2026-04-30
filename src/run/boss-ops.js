// Boss Op Mutations — 10 rule-changing boss encounters
// Each boss modifies the op's behavior via apply() and onReveal() hooks

export const BOSS_OPS = [
  {
    id: 'the-fog',
    name: 'The Fog',
    description: 'Numbers are hidden until adjacent tile is revealed',
    icon: '🌫️',
    apply(blindData) {
      blindData.fogMode = true;
    },
    onReveal(tile, grid) {
      // Numbers stay hidden; only show when an adjacent tile is also revealed
      if (tile.adjacentMines > 0) {
        tile._fogHidden = true;
      }
    }
  },
  {
    id: 'blackout',
    name: 'Blackout',
    description: 'No cascades — each click reveals exactly 1 tile',
    icon: '🔇',
    apply(blindData) {
      blindData.noCascade = true;
    },
    onReveal() {}
  },
  {
    id: 'the-scrambler',
    name: 'The Scrambler',
    description: 'Every 10 reveals, 2 mines relocate to random hidden tiles',
    icon: '🔀',
    apply(blindData) {
      blindData.scrambleCounter = 0;
      blindData.scrambleInterval = 10;
      blindData.scrambleCount = 2;
    },
    onReveal() {}
  },
  {
    id: 'the-wall',
    name: 'The Wall',
    description: 'Grid is 2 rows and 2 columns larger',
    icon: '🧱',
    apply(blindData) {
      blindData.rows += 2;
      blindData.cols += 2;
    },
    onReveal() {}
  },
  {
    id: 'the-needle',
    name: 'The Needle',
    description: '+5% extra mines on the board',
    icon: '📌',
    apply(blindData) {
      const extraMines = Math.max(1, Math.floor(blindData.mineCount * 0.33));
      blindData.mineCount += extraMines;
    },
    onReveal() {}
  },
  {
    id: 'the-mark',
    name: 'The Mark',
    description: 'Flagging is disabled',
    icon: '🚫',
    apply(blindData) {
      blindData.flaggingDisabled = true;
    },
    onReveal() {}
  },
  {
    id: 'the-window',
    name: 'The Window',
    description: 'Only odd-numbered tiles score (1, 3, 5, 7)',
    icon: '🪟',
    apply(blindData) {
      blindData.oddOnly = true;
    },
    onReveal() {}
  },
  {
    id: 'the-flint',
    name: 'The Flint',
    description: 'First click safe zone reduced to 1 tile (just the clicked tile)',
    icon: '🪨',
    apply(blindData) {
      blindData.reducedSafeZone = true;
    },
    onReveal() {}
  },
  {
    id: 'the-serpent',
    name: 'The Serpent',
    description: 'Mine hits cost 2 lives instead of 1',
    icon: '🐍',
    apply(blindData) {
      blindData.doubleMineHit = true;
    },
    onReveal() {}
  },
  {
    id: 'the-psychic',
    name: 'The Psychic',
    description: '1-tiles and 2-tiles score 0 points',
    icon: '🧠',
    apply(blindData) {
      blindData.lowNumbersNerfed = true;
    },
    onReveal() {}
  }
];

/**
 * Pick a random boss op, optionally excluding already-seen ones.
 */
export function pickBossOp(excludeIds = []) {
  const pool = BOSS_OPS.filter(b => !excludeIds.includes(b.id));
  if (pool.length === 0) return BOSS_OPS[Math.floor(Math.random() * BOSS_OPS.length)];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getBossOpById(id) {
  return BOSS_OPS.find(b => b.id === id) || null;
}

// Backward compatibility aliases
export const BOSS_BLINDS = BOSS_OPS;
export const pickBossBlind = pickBossOp;
export const getBossBlindById = getBossOpById;

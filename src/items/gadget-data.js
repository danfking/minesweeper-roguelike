export const GADGETS = [
  {
    id: 'sonar-pulse',
    name: 'Sonar Pulse',
    description: 'Reveal a 3x3 area safely',
    icon: '📡',
    type: 'grid',
    apply(ctx) {
      const revealed = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const r = ctx.row + dr, c = ctx.col + dc;
          if (r >= 0 && r < ctx.rows && c >= 0 && c < ctx.cols) {
            revealed.push({ row: r, col: c });
          }
        }
      }
      return { type: 'safe-reveal', tiles: revealed };
    }
  },
  {
    id: 'mine-relocator',
    name: 'Mine Relocator',
    description: 'Move 1 mine to a random empty tile',
    icon: '🔄',
    type: 'grid',
    apply(ctx) {
      return { type: 'relocate-mine', row: ctx.row, col: ctx.col };
    }
  },
  {
    id: 'row-scanner',
    name: 'Row Scanner',
    description: 'Show total mine count in a row',
    icon: '📊',
    type: 'grid',
    apply(ctx) {
      return { type: 'row-scan', row: ctx.row };
    }
  },
  {
    id: 'score-doubler',
    name: 'Score Doubler',
    description: 'Next 10 tiles score x2',
    icon: '✨',
    type: 'scoring',
    apply(ctx) {
      return { type: 'score-buff', multiplier: 2, tilesRemaining: 10 };
    }
  },
  {
    id: 'airstrike',
    name: 'Airstrike',
    description: 'Destroy 3 random mines',
    icon: '✈️',
    type: 'grid',
    apply(ctx) {
      return { type: 'destroy-mines', count: 3 };
    }
  },
  {
    id: 'cascade-trainer',
    name: 'Cascade Trainer',
    description: 'Permanently +x0.5 cascade multiplier',
    icon: '🎓',
    type: 'scoring',
    apply(ctx) {
      return { type: 'permanent-cascade-bonus', value: 0.5 };
    }
  },
  {
    id: 'column-scanner',
    name: 'Column Scanner',
    description: 'Show total mine count in a column',
    icon: '📉',
    type: 'grid',
    apply(ctx) {
      return { type: 'col-scan', col: ctx.col };
    }
  },
  {
    id: 'edge-reveal',
    name: 'Edge Reveal',
    description: 'Safely reveal all 4 corner tiles',
    icon: '📐',
    type: 'grid',
    apply(ctx) {
      const corners = [
        { row: 0, col: 0 },
        { row: 0, col: ctx.cols - 1 },
        { row: ctx.rows - 1, col: 0 },
        { row: ctx.rows - 1, col: ctx.cols - 1 }
      ];
      return { type: 'safe-reveal', tiles: corners };
    }
  },
  {
    id: 'mine-sniff',
    name: 'Mine Sniff',
    description: 'Reveal whether a specific hidden tile is a mine',
    icon: '🐕',
    type: 'grid',
    apply(ctx) {
      return { type: 'mine-check', row: ctx.row, col: ctx.col };
    }
  },
  {
    id: 'pattern-boost',
    name: 'Pattern Boost',
    description: 'Next pattern detected gets +x3 mult',
    icon: '🔮',
    type: 'scoring',
    apply(ctx) {
      return { type: 'pattern-buff', multBonus: 3 };
    }
  }
];

export function getGadgetById(id) {
  return GADGETS.find(g => g.id === id) || null;
}

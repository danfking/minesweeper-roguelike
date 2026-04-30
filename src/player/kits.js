// Kit Definitions — 5 starting kits (replaces class system)
// Each kit modifies starting conditions and has a passive effect

export const KITS = [
  {
    id: 'standard',
    name: 'Standard Issue',
    description: '+1 gadget slot',
    icon: '🔧',
    color: '#ff3333',
    lives: 4,
    startGold: 4,
    startRelic: null,
    modifier: { type: 'extra-gadget-slot', value: 1 }
  },
  {
    id: 'reinforced',
    name: 'Reinforced',
    description: '+1 starting life',
    icon: '🛡️',
    color: '#3399ff',
    lives: 5,
    startGold: 4,
    startRelic: null,
    modifier: null
  },
  {
    id: 'funded',
    name: 'Well-Funded',
    description: 'Start with $14',
    icon: '💰',
    color: '#ffd700',
    lives: 4,
    startGold: 14,
    startRelic: null,
    modifier: null
  },
  {
    id: 'salvage',
    name: 'Salvage Op',
    description: 'Enhanced interest ($1 per $5, max $7)',
    icon: '♻️',
    color: '#00ff88',
    lives: 4,
    startGold: 4,
    startRelic: null,
    modifier: { type: 'interest-boost', value: 7 } // max interest cap increased
  },
  {
    id: 'reckless',
    name: 'Reckless',
    description: 'Random rare relic, but only 3 lives',
    icon: '☠️',
    color: '#666666',
    lives: 3,
    startGold: 4,
    startRelic: 'random-rare',
    modifier: null
  }
];

export function getKitById(id) {
  return KITS.find(d => d.id === id) || KITS[0];
}

// Backward compatibility aliases
export const DECKS = KITS;
export const getDeckById = getKitById;

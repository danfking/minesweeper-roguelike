export const RELIC_RARITY = {
  COMMON: 'common',
  UNCOMMON: 'uncommon',
  RARE: 'rare',
  LEGENDARY: 'legendary'
};

export const EDITIONS = {
  standard: { name: 'Standard', color: '#c0c0c0', bonus: null },
  foil: { name: 'Foil', color: '#c0c0ff', bonus: { type: 'addChips', value: 100 } },
  holographic: { name: 'Holographic', color: '#ff69b4', bonus: { type: 'addMult', value: 5 } },
  polychrome: { name: 'Polychrome', color: '#ff4500', bonus: { type: 'multMult', value: 1.5 } },
  negative: { name: 'Negative', color: '#4a0a4a', bonus: { type: 'noSlotCost', value: true } }
};

export function rollEdition() {
  const roll = Math.random();
  if (roll < 0.005) return 'negative';      // 0.5%
  if (roll < 0.03) return 'polychrome';      // 2.5%
  if (roll < 0.07) return 'holographic';     // 4%
  if (roll < 0.15) return 'foil';            // 8%
  return 'standard';                          // 85%
}

export const RELICS = [
  // ─── Common (8) ───
  {
    id: 'steel-boots',
    name: 'Steel Boots',
    description: 'First mine hit each op is blocked',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🥾',
    trigger: 'mine-hit',
    effect: { type: 'first-mine-shield', value: 1 }
  },
  {
    id: 'lucky-coin',
    name: 'Lucky Coin',
    description: '+10% gold from all sources',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🪙',
    trigger: 'gold-gained',
    effect: { type: 'gold-mult', value: 0.10 }
  },
  {
    id: 'scope-lens',
    name: 'Scope Lens',
    description: 'Hint an adjacent safe tile on reveal',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🔍',
    trigger: 'tile-revealed',
    effect: { type: 'hint-adjacent', value: 1 }
  },
  {
    id: 'thick-gloves',
    name: 'Thick Gloves',
    description: '+1 max life',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🧤',
    trigger: 'on-acquire',
    effect: { type: 'extra-life', value: 1 }
  },
  {
    id: 'pocket-watch',
    name: 'Pocket Watch',
    description: '+1 gadget slot',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '⏱️',
    trigger: 'on-acquire',
    effect: { type: 'gadget-slot', value: 1 }
  },
  {
    id: 'copper-wire',
    name: 'Copper Wire',
    description: '+x0.3 score multiplier for 1-tiles',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🔌',
    trigger: 'tile-revealed',
    effect: { type: 'number-mult', targetNumber: 1, value: 0.3 }
  },
  {
    id: 'magnifying-glass',
    name: 'Magnifying Glass',
    description: '+x0.5 score multiplier for 2-tiles',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🔎',
    trigger: 'tile-revealed',
    effect: { type: 'number-mult', targetNumber: 2, value: 0.5 }
  },
  {
    id: 'gold-nugget',
    name: 'Gold Nugget',
    description: '+25% gold from all sources',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🥇',
    trigger: 'gold-gained',
    effect: { type: 'gold-mult', value: 0.25 }
  },

  // ─── Uncommon (8) ───
  {
    id: 'chain-lightning',
    name: 'Chain Lightning',
    description: 'Cascade reveals +1 extra tile',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '⚡',
    trigger: 'tile-revealed',
    effect: { type: 'cascade-bonus', value: 1 }
  },
  {
    id: 'treasure-map',
    name: 'Treasure Map',
    description: 'Mines glow faintly through hidden tiles',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🗺️',
    trigger: 'blind-start',
    effect: { type: 'mine-glow', value: true }
  },
  {
    id: 'danger-sense',
    name: 'Danger Sense',
    description: 'First mine hit each op is blocked',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🔮',
    trigger: 'mine-hit',
    effect: { type: 'first-mine-shield', value: 1 }
  },
  {
    id: 'number-cruncher',
    name: 'Number Cruncher',
    description: '+x0.5 score multiplier for 3-tiles',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🔢',
    trigger: 'tile-revealed',
    effect: { type: 'number-mult', targetNumber: 3, value: 0.5 }
  },
  {
    id: 'corner-scout',
    name: 'Corner Scout',
    description: 'Corner tiles are revealed at op start',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '📐',
    trigger: 'blind-start',
    effect: { type: 'reveal-corners', value: true }
  },
  {
    id: 'steel-beam',
    name: 'Steel Beam',
    description: '+1 max life',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🏗️',
    trigger: 'on-acquire',
    effect: { type: 'extra-life', value: 1 }
  },
  {
    id: 'blast-shield',
    name: 'Blast Shield',
    description: '10% chance mine hit is blocked',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🛡️',
    trigger: 'mine-hit',
    effect: { type: 'mine-block-chance', value: 0.10 }
  },
  {
    id: 'pattern-student',
    name: 'Pattern Student',
    description: '+x0.5 bonus to all pattern multipliers',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '📚',
    trigger: 'pattern-scored',
    effect: { type: 'pattern-bonus-mult', value: 0.5 }
  },

  // ─── Rare (5) ───
  {
    id: 'cascade-amplifier',
    name: 'Cascade Amplifier',
    description: '+x1 score per 5 cascade tiles',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🌊',
    trigger: 'pattern-scored',
    effect: { type: 'cascade-scale', tilesPerBonus: 5, value: 1.0 }
  },
  {
    id: 'golden-detector',
    name: 'Golden Detector',
    description: 'Flagging mines gives gold',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '📡',
    trigger: 'tile-flagged',
    effect: { type: 'flag-gold', value: 5 }
  },
  {
    id: 'void-walker',
    name: 'Void Walker',
    description: 'Block 1 mine hit per op',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '👻',
    trigger: 'mine-hit',
    effect: { type: 'mine-pass', uses: 1 }
  },
  {
    id: 'diamond-drill',
    name: 'Diamond Drill',
    description: 'Reveal action also reveals 1 random adjacent hidden tile',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '💎',
    trigger: 'tile-revealed',
    effect: { type: 'bonus-reveal', value: 1 }
  },
  {
    id: 'geiger-counter',
    name: 'Geiger Counter',
    description: 'Tiles adjacent to mines flash briefly when revealed nearby',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '☢️',
    trigger: 'tile-revealed',
    effect: { type: 'mine-proximity-hint', radius: 2 }
  },

  // ─── Common (new) ───
  {
    id: 'loaded-dice',
    name: 'Loaded Dice',
    description: '+20 points per revealed tile (random 10-30)',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🎲',
    trigger: 'tile-revealed',
    effect: { type: 'random-chips', min: 10, max: 30 }
  },
  {
    id: 'double-down',
    name: 'Double Down',
    description: '+3 mult when scoring exactly 2 tiles',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '✌️',
    trigger: 'pattern-scored',
    effect: { type: 'exact-tile-mult', tileCount: 2, value: 3 }
  },
  {
    id: 'mine-repellent',
    name: 'Mine Repellent',
    description: 'First click safe zone is 5x5 instead of 3x3',
    rarity: RELIC_RARITY.COMMON,
    edition: 'standard',
    icon: '🧴',
    trigger: 'passive',
    effect: { type: 'safe-zone-5x5', value: true }
  },

  // ─── Uncommon (new) ───
  {
    id: 'dynamite-stick',
    name: 'Dynamite Stick',
    description: '+30 points per mine adjacent to scored tiles',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🧨',
    trigger: 'pattern-scored',
    effect: { type: 'adjacent-mine-chips', value: 30 }
  },
  {
    id: 'mine-whisperer',
    name: 'Mine Whisperer',
    description: '+2 mult per correctly flagged mine this floor',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🤫',
    trigger: 'pattern-scored',
    effect: { type: 'flag-count-mult', value: 2 }
  },
  {
    id: 'hot-streak',
    name: 'Hot Streak',
    description: '+1 mult per consecutive safe reveal (resets on mine)',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🔥',
    trigger: 'pattern-scored',
    effect: { type: 'streak-mult', value: 1 }
  },
  {
    id: 'jackpot-token',
    name: 'Jackpot Token',
    description: 'x2 mult on Lucky 7 pattern',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🪙',
    trigger: 'pattern-scored',
    effect: { type: 'pattern-mult', patternName: 'Lucky 7', value: 2 }
  },
  {
    id: 'power-surge',
    name: 'Power Surge',
    description: 'x1.3 mult after using a gadget this floor',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '⚡',
    trigger: 'pattern-scored',
    effect: { type: 'gadget-used-mult', value: 1.3 }
  },
  {
    id: 'shop-magnet',
    name: 'Shop Magnet',
    description: 'Shop offers +1 relic choice',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🧲',
    trigger: 'passive',
    effect: { type: 'shop-extra-relic', value: 1 }
  },
  {
    id: 'gold-tooth',
    name: 'Gold Tooth',
    description: '+50% gold from all sources',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🦷',
    trigger: 'gold-gained',
    effect: { type: 'gold-mult', value: 0.50 }
  },
  {
    id: 'bomb-suit',
    name: 'Bomb Suit',
    description: '15% chance mine hit is blocked',
    rarity: RELIC_RARITY.UNCOMMON,
    edition: 'standard',
    icon: '🥽',
    trigger: 'mine-hit',
    effect: { type: 'mine-block-chance', value: 0.15 }
  },

  // ─── Rare (new) ───
  {
    id: 'blueprint',
    name: 'Blueprint',
    description: '+50 points on first reveal of each op',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '📋',
    trigger: 'tile-revealed',
    effect: { type: 'first-reveal-chips', value: 50 }
  },
  {
    id: 'trophy-case',
    name: 'Trophy Case',
    description: '+10 points per pattern mastery level',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🏆',
    trigger: 'pattern-scored',
    effect: { type: 'mastery-chips', value: 10 }
  },
  {
    id: 'zone-ace',
    name: 'Zone Ace',
    description: '+5 mult on boss floors',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🃏',
    trigger: 'pattern-scored',
    effect: { type: 'boss-floor-mult', value: 5 }
  },
  {
    id: 'x-ray-goggles',
    name: 'X-Ray Goggles',
    description: 'x1.5 mult when all numbered tiles in a row are revealed',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🥽',
    trigger: 'pattern-scored',
    effect: { type: 'row-clear-mult', value: 1.5 }
  },
  {
    id: 'crystal-ball',
    name: 'Crystal Ball',
    description: 'x1.5 mult on Perfect Corner patterns',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🔮',
    trigger: 'pattern-scored',
    effect: { type: 'pattern-mult', patternName: 'Perfect Corner', value: 1.5 }
  },
  {
    id: 'cascade-controller',
    name: 'Cascade Controller',
    description: 'Cascades stop at 12 tiles, gain +3 mult per stopped tile',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🎛️',
    trigger: 'pattern-scored',
    effect: { type: 'cascade-cap', capSize: 12, multPerTile: 3 }
  },
  {
    id: 'pattern-scholar',
    name: 'Pattern Scholar',
    description: '+1 level to all pattern mastery for this run',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🎓',
    trigger: 'on-acquire',
    effect: { type: 'pattern-mastery-boost', value: 1 }
  },
  {
    id: 'lucky-charm',
    name: 'Lucky Charm',
    description: '10% chance to find relic on op completion',
    rarity: RELIC_RARITY.RARE,
    edition: 'standard',
    icon: '🍀',
    trigger: 'blind-complete',
    effect: { type: 'relic-drop-chance', value: 0.10 }
  },

  // ─── Legendary (new) ───
  {
    id: 'phoenix-feather',
    name: 'Phoenix Feather',
    description: 'Block the first mine hit of the run',
    rarity: RELIC_RARITY.LEGENDARY,
    edition: 'standard',
    icon: '🪶',
    trigger: 'mine-hit',
    effect: { type: 'survive-lethal', uses: 1 }
  },

  // ─── Legendary (4) ───
  {
    id: 'the-cartographer',
    name: 'The Cartographer',
    description: '25% of tiles pre-revealed at op start',
    rarity: RELIC_RARITY.LEGENDARY,
    edition: 'standard',
    icon: '🧭',
    trigger: 'blind-start',
    effect: { type: 'pre-reveal', value: 0.25 }
  },
  {
    id: 'the-gambler',
    name: 'The Gambler',
    description: 'Double all scores, mine hits cost 2 lives',
    rarity: RELIC_RARITY.LEGENDARY,
    edition: 'standard',
    icon: '🎰',
    trigger: 'always',
    effect: { type: 'double-edge', scoreMult: 2, liveCost: 2 }
  },
  {
    id: 'veterans-medal',
    name: "Veteran's Medal",
    description: 'Start each op with a mine shield + $3',
    rarity: RELIC_RARITY.LEGENDARY,
    edition: 'standard',
    icon: '🎖️',
    trigger: 'blind-start',
    effect: { type: 'blind-start-buff', mineShield: 1, gold: 3 }
  },
  {
    id: 'mine-collector',
    name: 'Mine Collector',
    description: 'Flag 3 mines correctly in an op to gain +1 life',
    rarity: RELIC_RARITY.LEGENDARY,
    edition: 'standard',
    icon: '💣',
    trigger: 'tile-flagged',
    effect: { type: 'flag-life-gain', flagsNeeded: 3 }
  }
];

export function getRelicById(id) {
  return RELICS.find(r => r.id === id) || null;
}

export function getRelicsByRarity(rarity) {
  return RELICS.filter(r => r.rarity === rarity);
}

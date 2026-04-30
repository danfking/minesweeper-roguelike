// Requisition Data — permanent run upgrades bought in shop
// Requisitions are one-time purchases that persist for the rest of the run

export const REQUISITIONS = [
  {
    id: 'expanded-armory',
    name: 'Expanded Armory',
    description: 'Shop has +1 extra item slot',
    price: 10,
    icon: '🏗️',
    effect: { type: 'shop-extra-slot', value: 1 }
  },
  {
    id: 'hazard-pay',
    name: 'Hazard Pay',
    description: 'Earn interest on up to $10 more ($15 cap)',
    price: 10,
    icon: '💵',
    effect: { type: 'interest-cap-boost', value: 10 }
  },
  {
    id: 'forward-observer',
    name: 'Forward Observer',
    description: 'Reveal 1 random safe tile at start of each op',
    price: 10,
    icon: '🔭',
    effect: { type: 'start-reveal', value: 1 }
  },
  {
    id: 'budget-surplus',
    name: 'Budget Surplus',
    description: 'All shop items cost $5 less',
    price: 10,
    icon: '📉',
    effect: { type: 'shop-discount-flat', value: 5 }
  },
  {
    id: 'blast-shield',
    name: 'Blast Shield',
    description: '+1 to first-click safe zone radius',
    price: 10,
    icon: '🛡️',
    effect: { type: 'safe-zone-boost', value: 1 }
  },
  {
    id: 'extra-racking',
    name: 'Extra Racking',
    description: 'Relic slot limit increased by 1',
    price: 10,
    icon: '🗄️',
    effect: { type: 'extra-relic-slot', value: 1 }
  },
  {
    id: 'supply-chain',
    name: 'Supply Chain',
    description: 'Rerolls cost $3 less (min $1)',
    price: 10,
    icon: '🔄',
    effect: { type: 'reroll-discount', value: 3 }
  },
  {
    id: 'base-camp',
    name: 'Base Camp',
    description: '+100 base points per op',
    price: 10,
    icon: '🏕️',
    effect: { type: 'base-chips-bonus', value: 100 }
  },
  {
    id: 'reconnaissance',
    name: 'Reconnaissance',
    description: 'Boss ops are revealed before choosing to play',
    price: 10,
    icon: '👁️',
    effect: { type: 'reveal-boss', value: true }
  },
  {
    id: 'standing-orders',
    name: 'Standing Orders',
    description: 'Can skip Sweep ops too (with a lesser intel reward)',
    price: 10,
    icon: '📜',
    effect: { type: 'skip-big-blind', value: true }
  }
];

export function getRequisitionById(id) {
  return REQUISITIONS.find(v => v.id === id) || null;
}

// Backward compatibility aliases
export const VOUCHERS = REQUISITIONS;
export const getVoucherById = getRequisitionById;

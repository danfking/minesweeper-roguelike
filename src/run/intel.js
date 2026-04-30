// Intel — rewards for skipping Recon ops
// One random intel item is offered when a Recon op can be skipped

export const INTEL_ITEMS = [
  {
    id: 'supply-drop',
    name: 'Supply Drop',
    description: '+$10 immediately',
    icon: '📦',
    apply(player) {
      player.addGold(10);
    }
  },
  {
    id: 'prismatic-intel',
    name: 'Prismatic Intel',
    description: 'Next shop relic is Polychrome edition',
    icon: '🌈',
    apply(player, runState) {
      runState.nextRelicEdition = 'polychrome';
    }
  },
  {
    id: 'recon-report',
    name: 'Recon Report',
    description: 'Reroll the Boss this sector',
    icon: '📋',
    apply(player, runState) {
      runState.rerollBoss = true;
    }
  },
  {
    id: 'discount-req',
    name: 'Discount Requisition',
    description: 'Next shop 50% off',
    icon: '🏷️',
    apply(player, runState) {
      runState.shopDiscount = 0.5;
    }
  },
  {
    id: 'extra-inventory',
    name: 'Extra Inventory',
    description: 'Next shop +1 extra relic',
    icon: '✨',
    apply(player, runState) {
      runState.shopExtraRelics = (runState.shopExtraRelics || 0) + 1;
    }
  },
  {
    id: 'field-salvage',
    name: 'Field Salvage',
    description: 'Free random gadget',
    icon: '🔩',
    apply(player, runState) {
      runState.freeGadget = true;
    }
  },
  {
    id: 'adrenaline',
    name: 'Adrenaline',
    description: '+1 temporary life (lost at end of sector)',
    icon: '💉',
    apply(player, runState) {
      player.gainLife(1);
      runState.etherealLife = true;
    }
  }
];

/**
 * Pick a random intel item to offer for skipping a Recon op.
 */
export function pickIntel(excludeIds = []) {
  const pool = INTEL_ITEMS.filter(t => !excludeIds.includes(t.id));
  if (pool.length === 0) return INTEL_ITEMS[Math.floor(Math.random() * INTEL_ITEMS.length)];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Backward compatibility aliases
export const TAGS = INTEL_ITEMS;
export const pickTag = pickIntel;

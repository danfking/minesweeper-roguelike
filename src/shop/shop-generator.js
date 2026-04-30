import { eventBus } from '../core/event-bus.js';
import { RELICS, RELIC_RARITY, getRelicsByRarity, rollEdition } from '../items/relic-data.js';
import { GADGETS } from '../items/gadget-data.js';
import { REQUISITIONS } from '../shop/requisition-data.js';
import { getUnlockedRelics } from '../meta/progression.js';

const RARITY_PRICES = {
  [RELIC_RARITY.COMMON]: 50,
  [RELIC_RARITY.UNCOMMON]: 100,
  [RELIC_RARITY.RARE]: 200,
  [RELIC_RARITY.LEGENDARY]: 400
};

// Rarity weights scale with ante (higher ante = better relics)
function getRarityWeights(ante) {
  if (ante <= 2) return { common: 60, uncommon: 30, rare: 8, legendary: 2 };
  if (ante <= 4) return { common: 40, uncommon: 35, rare: 20, legendary: 5 };
  if (ante <= 6) return { common: 20, uncommon: 35, rare: 30, legendary: 15 };
  return { common: 10, uncommon: 30, rare: 35, legendary: 25 };
}

const BASE_REROLL_COST = 5;

/**
 * Generate shop offerings for between-op shop.
 * @param {number} ante - current ante (1-8)
 * @param {number} playerGold
 * @param {Object} inventory
 * @param {Object} runState - { requisitions[], shopDiscount, shopExtraRelics, nextRelicEdition, rerollCost }
 */
export function generateShop(ante, playerGold, inventory = null, runState = {}) {
  const offerings = [];
  const ownedRelicIds = new Set();
  if (inventory) {
    for (const r of inventory.getRelics()) {
      ownedRelicIds.add(r.id);
    }
  }
  const offeredRelicIds = new Set();

  const discount = runState.shopDiscount || 0;
  const flatDiscount = runState.flatDiscount || 0;

  // 2 relics (+extra from intel/requisitions)
  const extraRelics = runState.shopExtraRelics || 0;
  const relicCount = 2 + extraRelics;
  const weights = getRarityWeights(ante);

  for (let i = 0; i < relicCount; i++) {
    const relic = pickUniqueRelic(weights, ownedRelicIds, offeredRelicIds);
    if (relic) {
      // Apply forced edition from Polychrome Intel
      if (i === 0 && runState.nextRelicEdition) {
        relic.edition = runState.nextRelicEdition;
        runState.nextRelicEdition = null;
      }
      offeredRelicIds.add(relic.id);
      let price = RARITY_PRICES[relic.rarity];
      price = applyDiscount(price, discount, flatDiscount);
      offerings.push({ type: 'relic', item: relic, price, sold: false });
    }
  }

  // 1 gadget
  const gadget = GADGETS[Math.floor(Math.random() * GADGETS.length)];
  let gadgetPrice = 30 + Math.floor(ante * 5);
  gadgetPrice = applyDiscount(gadgetPrice, discount, flatDiscount);
  offerings.push({ type: 'gadget', item: gadget, price: gadgetPrice, sold: false });

  // 1 requisition (if any remain unbought)
  const ownedRequisitionIds = new Set(runState.requisitions || []);
  const availableRequisitions = REQUISITIONS.filter(v => !ownedRequisitionIds.has(v.id));
  if (availableRequisitions.length > 0) {
    const requisition = availableRequisitions[Math.floor(Math.random() * availableRequisitions.length)];
    let rPrice = requisition.price;
    rPrice = applyDiscount(rPrice, discount, flatDiscount);
    offerings.push({ type: 'requisition', item: requisition, price: rPrice, sold: false });
  }

  return offerings;
}

function applyDiscount(price, percentDiscount, flatDiscount) {
  if (percentDiscount > 0) price = Math.floor(price * (1 - percentDiscount));
  if (flatDiscount > 0) price = Math.max(1, price - flatDiscount);
  return price;
}

function pickUniqueRelic(weights, ownedIds, offeredIds) {
  const unlockedIds = new Set(getUnlockedRelics());

  for (let attempt = 0; attempt < 10; attempt++) {
    const rarity = rollRarity(weights);
    const pool = getRelicsByRarity(rarity).filter(
      r => unlockedIds.has(r.id) && !ownedIds.has(r.id) && !offeredIds.has(r.id)
    );
    if (pool.length > 0) {
      const base = pool[Math.floor(Math.random() * pool.length)];
      return { ...base, edition: rollEdition() };
    }
  }
  const allAvailable = RELICS.filter(
    r => unlockedIds.has(r.id) && !ownedIds.has(r.id) && !offeredIds.has(r.id)
  );
  if (allAvailable.length > 0) {
    const base = allAvailable[Math.floor(Math.random() * allAvailable.length)];
    return { ...base, edition: rollEdition() };
  }
  return null;
}

/**
 * Get the current reroll cost, accounting for requisition discounts.
 */
export function getRerollCost(runState = {}) {
  const discount = runState.rerollDiscount || 0;
  return Math.max(1, BASE_REROLL_COST - discount);
}

export function rerollShop(ante, playerGold, player, inventory = null, runState = {}) {
  const cost = getRerollCost(runState);
  if (!player.spendGold(cost)) return null;
  return generateShop(ante, player.gold, inventory, runState);
}

export function buyOffering(offering, player, inventory, runState = {}) {
  if (offering.sold) return false;
  if (!player.spendGold(offering.price)) return false;

  offering.sold = true;

  switch (offering.type) {
    case 'relic':
      if (inventory.hasRelic(offering.item.id)) return false;
      inventory.addRelic(offering.item);
      break;
    case 'gadget':
      inventory.addGadget(offering.item);
      break;
    case 'requisition': {
      if (!runState.requisitions) runState.requisitions = [];
      runState.requisitions.push(offering.item.id);
      applyRequisitionEffect(offering.item, runState, inventory);
      break;
    }
  }

  eventBus.emit('shop-purchase', { offering });
  return true;
}

function applyRequisitionEffect(requisition, runState, inventory) {
  switch (requisition.effect.type) {
    case 'shop-extra-slot':
      runState.shopExtraRelics = (runState.shopExtraRelics || 0) + requisition.effect.value;
      break;
    case 'interest-cap-boost':
      runState.interestCapBoost = (runState.interestCapBoost || 0) + requisition.effect.value;
      break;
    case 'shop-discount-flat':
      runState.flatDiscount = (runState.flatDiscount || 0) + requisition.effect.value;
      break;
    case 'extra-relic-slot':
      if (inventory) inventory.maxRelics += requisition.effect.value;
      break;
    case 'reroll-discount':
      runState.rerollDiscount = (runState.rerollDiscount || 0) + requisition.effect.value;
      break;
    case 'start-reveal':
      runState.startRevealCount = (runState.startRevealCount || 0) + requisition.effect.value;
      break;
    case 'safe-zone-boost':
      runState.safeZoneBoost = (runState.safeZoneBoost || 0) + requisition.effect.value;
      break;
    case 'base-chips-bonus':
      runState.baseChipsBonus = (runState.baseChipsBonus || 0) + requisition.effect.value;
      break;
    case 'reveal-boss':
      runState.revealBoss = true;
      break;
    case 'skip-big-blind':
      runState.canSkipBig = true;
      break;
  }
  eventBus.emit('requisition-applied', { requisition });
}

function rollRarity(weights) {
  const total = weights.common + weights.uncommon + weights.rare + weights.legendary;
  let roll = Math.random() * total;
  if ((roll -= weights.common) < 0) return RELIC_RARITY.COMMON;
  if ((roll -= weights.uncommon) < 0) return RELIC_RARITY.UNCOMMON;
  if ((roll -= weights.rare) < 0) return RELIC_RARITY.RARE;
  return RELIC_RARITY.LEGENDARY;
}

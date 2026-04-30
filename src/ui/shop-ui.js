// Shop UI — Win95 x Vegas card-based shop with rarity borders, requisitions, and stagger animation

import { eventBus } from '../core/event-bus.js';
import { gameState } from '../core/game-state.js';
import { EDITIONS } from '../items/relic-data.js';

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

let currentGold = 0;
let currentItems = [];

const RARITY_BORDER_COLORS = {
  common: '#aaaaaa',
  uncommon: '#00ff88',
  rare: '#00fff5',
  legendary: '#ffd700',
};

const TYPE_LABELS = {
  relic: 'RELIC',
  gadget: 'GADGET',
  requisition: 'REQUISITION',
  voucher: 'REQUISITION',
};

function renderItems(items) {
  currentItems = items;
  const container = document.getElementById('shop-items');
  container.innerHTML = '';

  items.forEach((item, index) => {
    const card = document.createElement('div');
    const rarity = item.rarity || item._offering?.item?.rarity || '';
    const type = item.type || '';
    const sold = item.sold || false;

    card.className = 'shop-card';
    if (sold) card.classList.add('shop-card--sold');
    if (type === 'gadget') card.classList.add('shop-card--gadget');
    if (type === 'voucher' || type === 'requisition') card.classList.add('shop-card--requisition');
    if (rarity) card.classList.add(`shop-card--${rarity}`);

    card.style.animationDelay = `${index * 0.08}s`;

    if (rarity && RARITY_BORDER_COLORS[rarity]) {
      card.style.borderColor = RARITY_BORDER_COLORS[rarity];
    }
    if (type === 'voucher' || type === 'requisition') {
      card.style.borderColor = '#ff00ff';
    }

    const edition = item.edition || item._offering?.item?.edition || 'standard';
    if (type === 'relic' && edition !== 'standard') {
      card.dataset.edition = edition;
    }

    const icon = item.icon || item._offering?.item?.icon || (type === 'voucher' || type === 'requisition' ? '\uD83C\uDFAB' : '?');
    const typeLabel = TYPE_LABELS[type] || 'ITEM';
    const rarityLabel = rarity ? rarity.toUpperCase() : '';

    let editionBadge = '';
    if (type === 'relic' && edition !== 'standard') {
      const editionDef = EDITIONS[edition];
      if (editionDef) {
        editionBadge = `<div class="shop-card-edition" style="color:${editionDef.color};border-color:${editionDef.color}">${editionDef.name.toUpperCase()}</div>`;
      }
    }

    card.innerHTML = `
      <div class="shop-card-type">${typeLabel}${rarityLabel ? ' \u2022 ' + rarityLabel : ''}</div>
      <div class="shop-card-icon">${icon}</div>
      <div class="shop-card-name">${item.name}</div>
      ${editionBadge}
      <div class="shop-card-desc">${item.description}</div>
      <div class="shop-card-price">$ ${item.price}</div>
      <button class="btn shop-card-buy" ${sold || currentGold < item.price ? 'disabled' : ''}>${sold ? 'SOLD' : 'BUY'}</button>
    `;

    if (!sold) {
      const buyBtn = card.querySelector('.shop-card-buy');
      buyBtn.addEventListener('click', () => {
        eventBus.emit('shop-buy', { item });
      });
    }

    container.appendChild(card);
  });
}

function updateBuyButtons() {
  const buttons = document.querySelectorAll('#shop-items .shop-card-buy');
  buttons.forEach((btn, i) => {
    if (i < currentItems.length) {
      const item = currentItems[i];
      const sold = item.sold || false;
      btn.disabled = sold || currentGold < item.price;
      if (sold) btn.textContent = 'SOLD';
    }
  });
}

const SHOP_OP_LABELS = {
  SMALL: 'RECON',
  BIG: 'SWEEP',
  BOSS: 'BOSS'
};

function updateSectorLabel() {
  const label = document.getElementById('shop-sector-label');
  if (label && gameState.runData) {
    const ante = gameState.runData.ante || 1;
    const blindType = gameState.getBlindType();
    const opLabel = SHOP_OP_LABELS[blindType] || blindType;
    label.textContent = `Sector ${ante} \u2022 ${opLabel}`;
  }
}

function renderPlayerRelics(relics) {
  const container = document.getElementById('shop-player-relics');
  if (!container) return;
  container.innerHTML = '';

  if (!relics || relics.length === 0) {
    container.innerHTML = '<span class="shop-relics-empty">No relics yet</span>';
    return;
  }

  relics.forEach(relic => {
    const el = document.createElement('div');
    el.className = `shop-relic-slot rarity-${relic.rarity || 'common'}`;
    el.textContent = relic.icon || '?';
    el.title = `${relic.name}: ${relic.description}`;
    const edition = relic.edition || 'standard';
    if (edition !== 'standard') {
      el.dataset.edition = edition;
    }
    container.appendChild(el);
  });
}

export function init() {
  eventBus.on('shop-opened', ({ items, gold, relics, rerollCost }) => {
    currentGold = gold ?? currentGold;
    document.getElementById('shop-gold-value').textContent = currentGold;
    updateSectorLabel();
    renderItems(items);
    if (relics) renderPlayerRelics(relics);

    // Update reroll button cost
    const rerollBtn = document.getElementById('reroll-btn');
    if (rerollBtn && rerollCost !== undefined) {
      rerollBtn.textContent = `Reroll ($${rerollCost})`;
    }
  });

  eventBus.on('gold-changed', ({ gold }) => {
    currentGold = gold;
    document.getElementById('shop-gold-value').textContent = currentGold;
    updateBuyButtons();
  });

  document.getElementById('reroll-btn').addEventListener('click', () => {
    eventBus.emit('shop-reroll');
  });

  document.getElementById('continue-btn').addEventListener('click', () => {
    eventBus.emit('shop-continue');
  });

  eventBus.on('state-changed', ({ state }) => {
    if (state === 'SHOP') {
      showScreen('shop-screen');
    } else {
      hideScreen('shop-screen');
    }
  });
}

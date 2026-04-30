// HUD — Win95 window frame panels with casino-style score counter

import { eventBus } from '../core/event-bus.js';

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

let relics = [];
let gadgets = [];

export function updateLives(lives, maxLives) {
  const container = document.getElementById('lives-display');
  if (!container) return;
  let html = '';
  for (let i = 0; i < maxLives; i++) {
    html += i < lives ? '<span class="life life--full">♥</span>' : '<span class="life life--empty">♡</span>';
  }
  container.innerHTML = html;

  // Low lives warning
  if (lives <= 1) {
    container.classList.add('lives--critical');
  } else {
    container.classList.remove('lives--critical');
  }
}

// Score display moved to Pixi header LED — this is kept as no-op for compatibility
export function updateScore(score, threshold) {
  // Score is now rendered in the Pixi header via HeaderDisplay
}

export function updateGold(amount) {
  const el = document.getElementById('gold-display');
  if (el) el.textContent = `$ ${amount}`;
}

const OP_TYPE_LABELS = {
  SMALL: 'RECON',
  BIG: 'SWEEP',
  BOSS: 'BOSS'
};

export function updateAnteInfo(ante, blindType) {
  const el = document.getElementById('sector-display');
  const opLabel = OP_TYPE_LABELS[blindType] || blindType;
  if (el) el.textContent = `Sector ${ante} \u2022 ${opLabel}`;
}

export function addRelic(relic) {
  relics.push(relic);
  renderRelics();
}

export function addGadget(gadget) {
  gadgets.push(gadget);
  renderGadgets();
}

function renderRelics() {
  const bar = document.getElementById('relic-bar');
  bar.innerHTML = '';
  relics.forEach(relic => {
    const icon = document.createElement('div');
    icon.className = `relic-icon rarity-${relic.rarity || 'common'}`;
    icon.textContent = relic.icon || '?';
    icon.dataset.relicId = relic.id;
    icon.dataset.relicName = relic.name || relic.id;
    icon.dataset.relicDesc = relic.description || '';
    icon.dataset.relicRarity = relic.rarity || 'common';
    icon.dataset.relicEdition = relic.edition || 'standard';
    icon.dataset.edition = relic.edition || 'standard';
    bar.appendChild(icon);
  });
}

function renderGadgets() {
  const bar = document.getElementById('gadget-bar');
  bar.innerHTML = '';

  const maxSlots = Math.max(3, gadgets.length);
  for (let i = 0; i < maxSlots; i++) {
    const slot = document.createElement('div');
    const gadget = gadgets[i];

    if (gadget) {
      const used = gadget._used || false;
      slot.className = `gadget-slot${used ? ' gadget-slot--used' : ''}`;
      slot.dataset.gadgetName = gadget.name || '';
      slot.dataset.gadgetDesc = gadget.description || '';
      slot.dataset.gadgetType = gadget.type || '';

      if (used) {
        slot.innerHTML = `<span class="gadget-icon">${gadget.icon || '?'}</span><span class="gadget-used-label">USED</span>`;
      } else {
        slot.innerHTML = `<span class="gadget-icon">${gadget.icon || '?'}</span>`;
        slot.addEventListener('click', () => {
          eventBus.emit('use-gadget', { index: i, gadget });
        });
      }
    } else {
      slot.className = 'gadget-slot gadget-slot--empty';
    }

    bar.appendChild(slot);
  }
}

export function init() {
  eventBus.on('lives-changed', ({ lives, maxLives }) => updateLives(lives, maxLives));
  eventBus.on('gold-changed', ({ gold }) => updateGold(gold));
  eventBus.on('relic-added', ({ relic }) => addRelic(relic));
  eventBus.on('gadget-added', ({ gadget }) => addGadget(gadget));

  eventBus.on('hud-update', ({ lives, maxLives, ante, blindType, gold }) => {
    if (lives !== undefined) updateLives(lives, maxLives || lives);
    if (ante !== undefined) updateAnteInfo(ante, blindType || '');
    if (gold !== undefined) updateGold(gold);
  });

  eventBus.on('state-changed', ({ state }) => {
    if (state === 'PLAYING' || state === 'SCORING') {
      showScreen('hud');
    } else {
      hideScreen('hud');
    }
  });

  eventBus.on('gadget-used', ({ index }) => {
    if (gadgets[index]) {
      gadgets[index]._used = true;
      renderGadgets();
    }
  });

  // Gadget tooltips
  const gadgetBar = document.getElementById('gadget-bar');
  const tooltip = document.getElementById('relic-tooltip');

  gadgetBar.addEventListener('mouseover', (e) => {
    const slot = e.target.closest('.gadget-slot');
    if (!slot || slot.classList.contains('gadget-slot--empty')) return;
    const name = slot.dataset.gadgetName || '';
    const desc = slot.dataset.gadgetDesc || '';
    const type = slot.dataset.gadgetType || '';
    if (!name) return;

    const typeLabel = type === 'grid' ? 'GRID' : type === 'scoring' ? 'SCORING' : 'PASSIVE';
    tooltip.innerHTML = `
      <div class="tooltip-name" style="color:var(--neon-cyan)">${name}</div>
      <div class="tooltip-rarity" style="color:var(--neon-cyan)">${typeLabel}</div>
      <div class="tooltip-desc">${desc}</div>
    `;
    tooltip.classList.add('visible');
  });

  gadgetBar.addEventListener('mousemove', (e) => {
    const w = 240;
    const h = tooltip.offsetHeight || 80;
    let x = e.clientX - w / 2;
    let y = e.clientY - h - 12;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    if (y < 8) y = e.clientY + 20;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  });

  gadgetBar.addEventListener('mouseout', (e) => {
    const slot = e.target.closest('.gadget-slot');
    if (!slot) return;
    tooltip.classList.remove('visible');
  });

  eventBus.on('start-run', () => {
    relics = [];
    gadgets = [];
    renderRelics();
    renderGadgets();
  });
}

// Main Menu — Win95 x Vegas title screen with kit selection

import { eventBus } from '../core/event-bus.js';
import { KITS } from '../player/kits.js';

let selectedKit = null;

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

function showKitSelect() {
  document.getElementById('kit-select').classList.add('visible');
}

function hideKitSelect() {
  document.getElementById('kit-select').classList.remove('visible');
}

function renderKitCards() {
  const list = document.getElementById('kit-list');
  list.innerHTML = '';
  selectedKit = null;
  document.getElementById('start-btn').disabled = true;

  KITS.forEach((kit) => {
    const card = document.createElement('div');
    card.className = 'kit-card';
    card.style.borderColor = kit.color;

    const lives = '\u2665'.repeat(kit.lives);
    card.innerHTML = `
      <div class="kit-card-icon" style="font-size: 2em">${kit.icon}</div>
      <div class="kit-card-name" style="color:${kit.color}">${kit.name}</div>
      <div class="kit-card-lives">${lives}</div>
      <div class="kit-card-desc">${kit.description}</div>
      <div class="kit-card-gold">Start: $${kit.startGold}</div>
    `;
    card.addEventListener('click', () => selectKit(kit, card));
    list.appendChild(card);
  });
}

function selectKit(kit, card) {
  document.querySelectorAll('.kit-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  selectedKit = kit;
  document.getElementById('start-btn').disabled = false;
}

export function init() {
  // NEW RUN opens kit selection
  document.getElementById('new-run-btn').addEventListener('click', () => {
    renderKitCards();
    showKitSelect();
  });

  // START RUN from kit selection
  document.getElementById('start-btn').addEventListener('click', () => {
    if (!selectedKit) return;
    hideKitSelect();
    eventBus.emit('start-run', { kitId: selectedKit.id });
  });

  eventBus.on('state-changed', ({ state }) => {
    if (state === 'MENU') {
      hideKitSelect();
      showScreen('main-menu');
    } else {
      hideScreen('main-menu');
    }
  });
}

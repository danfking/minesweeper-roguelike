// Briefing — shows sector/op info with play/skip options

import { eventBus } from '../core/event-bus.js';

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

let currentIntel = null;

const OP_TYPE_LABELS = {
  SMALL: 'RECON',
  BIG: 'SWEEP',
  BOSS: 'BOSS'
};

export function init() {
  // Play button
  document.getElementById('op-play-btn').addEventListener('click', () => {
    eventBus.emit('op-play');
  });

  // Skip button
  document.getElementById('op-skip-btn').addEventListener('click', () => {
    eventBus.emit('op-skip', { intel: currentIntel });
  });

  eventBus.on('briefing-show', ({ ante, blindType, target, gridRows, gridCols, mineCount, bossOp, bossOpHidden, skipIntel, canSkip, lives, gold }) => {
    // Update sector display
    document.getElementById('briefing-sector-num').textContent = ante;

    // Update op type badge
    const typeEl = document.getElementById('briefing-op-type');
    const opLabel = OP_TYPE_LABELS[blindType] || blindType;
    typeEl.textContent = opLabel;
    typeEl.className = 'op-type op-type--' + opLabel.toLowerCase();

    // Update target — show grid size instead of score target
    document.getElementById('briefing-target').textContent = `${gridRows}×${gridCols} grid (${mineCount} mines)`;

    // Boss info
    const bossInfo = document.getElementById('boss-op-info');
    if (blindType === 'BOSS' && bossOp) {
      bossInfo.style.display = 'block';
      if (bossOpHidden) {
        bossInfo.innerHTML = '<div class="boss-name">??? BOSS ???</div><div class="boss-desc">Play to find out...</div>';
      } else {
        bossInfo.innerHTML = `
          <div class="boss-icon">${bossOp.icon}</div>
          <div class="boss-name">${bossOp.name}</div>
          <div class="boss-desc">${bossOp.description}</div>
        `;
      }
    } else {
      bossInfo.style.display = 'none';
    }

    // Skip intel
    const skipSection = document.getElementById('op-skip-section');
    const skipBtn = document.getElementById('op-skip-btn');
    if (canSkip && skipIntel) {
      currentIntel = skipIntel;
      skipSection.style.display = 'block';
      document.getElementById('skip-intel-name').textContent = skipIntel.name;
      document.getElementById('skip-intel-desc').textContent = skipIntel.description;
      document.getElementById('skip-intel-icon').textContent = skipIntel.icon;
      skipBtn.disabled = false;
    } else {
      currentIntel = null;
      skipSection.style.display = 'none';
      skipBtn.disabled = true;
    }

    // Player info
    document.getElementById('briefing-lives').textContent = '\u2665'.repeat(lives);
    document.getElementById('briefing-gold').textContent = '$ ' + gold;
  });

  eventBus.on('state-changed', ({ state }) => {
    if (state === 'BRIEFING') {
      showScreen('briefing-screen');
    } else {
      hideScreen('briefing-screen');
    }
  });
}

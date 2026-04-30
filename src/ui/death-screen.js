// Death Screen — Win95 window frame with run summary

import { eventBus } from '../core/event-bus.js';

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

export function showDeath(runData) {
  const summary = document.getElementById('death-summary');
  summary.innerHTML = renderSummary(runData);
}

function renderSummary(data) {
  const kitName = data.deckId ? data.deckId.charAt(0).toUpperCase() + data.deckId.slice(1) + ' Kit' : 'Unknown';
  return `
    <div class="summary-row"><span class="label">Kit</span><span class="value">${kitName}</span></div>
    <div class="summary-row"><span class="label">Final Score</span><span class="value summary-value--gold">${(data.score ?? 0).toLocaleString()}</span></div>
    <div class="summary-row"><span class="label">Sector Reached</span><span class="value">${data.ante ?? 1}</span></div>
    <div class="summary-row"><span class="label">Ops Cleared</span><span class="value">${data.blindsCompleted ?? 0}</span></div>
    <div class="summary-row"><span class="label">Relics Held</span><span class="value">${data.relicsHeld ?? 0}</span></div>
  `;
}

export function init() {
  document.getElementById('retry-btn').addEventListener('click', () => {
    eventBus.emit('retry');
  });

  eventBus.on('state-changed', ({ state, runData }) => {
    if (state === 'DEAD') {
      if (runData) showDeath(runData);
      showScreen('death-screen');
    } else {
      hideScreen('death-screen');
    }
  });
}

// Sweep Report — end-of-op summary shown briefly before shop

import { eventBus } from '../core/event-bus.js';

function showScreen(id) { document.getElementById(id).classList.add('visible'); }
function hideScreen(id) { document.getElementById(id).classList.remove('visible'); }

const TIER_LABELS = ['BRONZE', 'SILVER', 'GOLD'];
const TIER_STARS = ['★', '★★', '★★★'];
const TIER_COLORS = ['#cd7f32', '#c0c0c0', '#ffd700'];

export function init() {
  eventBus.on('state-changed', ({ state, opScore, goldEarned, interest, ante, blindType, tier, tierBonus }) => {
    if (state === 'SCORING') {
      const el = document.getElementById('sweep-report-summary');
      if (el) {
        const score = opScore ?? 0;
        const tierIdx = tier ?? 0;
        const tierLabel = TIER_LABELS[tierIdx];
        const tierStars = TIER_STARS[tierIdx];
        const tierColor = TIER_COLORS[tierIdx];
        const bonus = tierBonus ?? 0;

        el.innerHTML = `
          <div class="scoring-result scoring-result--win">SWEEP CLEAR!</div>
          <div class="scoring-row"><span class="label">Score</span><span class="value">${score.toLocaleString()}</span></div>
          <div class="scoring-row"><span class="label">Rating</span><span class="value" style="color:${tierColor}">${tierStars} ${tierLabel}</span></div>
          <div class="scoring-divider"></div>
          <div class="scoring-row"><span class="label">Reward</span><span class="value scoring-value--gold">+$${goldEarned}${bonus > 0 ? ` (+$${bonus} bonus)` : ''}</span></div>
          ${interest > 0 ? `<div class="scoring-row"><span class="label">Interest</span><span class="value scoring-value--gold">+$${interest}</span></div>` : ''}
        `;
      }
      showScreen('sweep-report-screen');
    } else {
      hideScreen('sweep-report-screen');
    }
  });
}

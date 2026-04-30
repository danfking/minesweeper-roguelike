// Relic Tooltip — Balatro-style card info with rarity color, description, edition badge

const RARITY_COLORS = {
  common: '#aaaaaa',
  uncommon: '#00ff88',
  rare: '#00fff5',
  legendary: '#ffd700'
};

const EDITION_LABELS = {
  standard: null,
  foil: 'FOIL',
  holographic: 'HOLOGRAPHIC',
  polychrome: 'POLYCHROME',
  negative: 'NEGATIVE'
};

const EDITION_COLORS = {
  foil: '#c0c0ff',
  holographic: '#ff69b4',
  polychrome: '#ff4500',
  negative: '#4a0a4a'
};

const EDITION_BONUS_TEXT = {
  foil: '+100 Points',
  holographic: '+5 Mult',
  polychrome: 'x1.5 Mult',
  negative: 'No slot cost'
};

let hoverTimer = null;

export function init() {
  const tooltip = document.getElementById('relic-tooltip');
  const relicBar = document.getElementById('relic-bar');

  relicBar.addEventListener('mouseover', (e) => {
    const icon = e.target.closest('.relic-icon');
    if (!icon) return;

    // Clear any existing timer
    if (hoverTimer) clearTimeout(hoverTimer);

    // 200ms delay before showing
    hoverTimer = setTimeout(() => {
      const name = icon.dataset.relicName || '???';
      const desc = icon.dataset.relicDesc || '';
      const rarity = icon.dataset.relicRarity || 'common';
      const edition = icon.dataset.relicEdition || 'standard';
      const nameColor = RARITY_COLORS[rarity] || RARITY_COLORS.common;
      const editionLabel = EDITION_LABELS[edition];
      const editionColor = EDITION_COLORS[edition];

      let html = `
        <div class="tooltip-name" style="color:${nameColor}">${name}</div>
        <div class="tooltip-rarity" style="color:${nameColor}">${rarity.toUpperCase()}</div>
      `;

      if (editionLabel) {
        const bonusText = EDITION_BONUS_TEXT[edition] || '';
        html += `<div class="tooltip-edition" style="color:${editionColor};border-color:${editionColor}">${editionLabel}${bonusText ? ' \u2022 ' + bonusText : ''}</div>`;
      }

      html += `<div class="tooltip-desc">${desc}</div>`;

      tooltip.innerHTML = html;
      tooltip.classList.add('visible');
    }, 200);
  });

  relicBar.addEventListener('mousemove', (e) => {
    // Position above the relic icon, clamped to viewport
    const tooltipWidth = 240;
    const tooltipHeight = tooltip.offsetHeight || 80;

    let x = e.clientX - tooltipWidth / 2;
    let y = e.clientY - tooltipHeight - 12;

    // Clamp to viewport edges
    x = Math.max(8, Math.min(x, window.innerWidth - tooltipWidth - 8));
    if (y < 8) y = e.clientY + 20; // Flip below if too close to top

    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  });

  relicBar.addEventListener('mouseout', (e) => {
    const icon = e.target.closest('.relic-icon');
    if (!icon) return;

    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    tooltip.classList.remove('visible');
  });
}

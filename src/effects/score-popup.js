// Score popups — neon floating numbers with glow trail
// Pattern names flash center-screen

export function showScorePopup(x, y, score, mult) {
  const container = document.getElementById('score-popups');

  const popup = document.createElement('div');
  popup.className = 'score-popup';
  popup.style.left = x + 'px';
  popup.style.top = y + 'px';
  const scoreStr = String(score);
  popup.textContent = (scoreStr.startsWith('+') || scoreStr.startsWith('-')) ? scoreStr : '+' + scoreStr;

  container.appendChild(popup);

  if (mult > 1) {
    const multEl = document.createElement('div');
    multEl.className = 'score-popup mult';
    multEl.style.left = (x + 50) + 'px';
    multEl.style.top = y + 'px';
    multEl.textContent = '\u00D7' + mult.toFixed(1);
    container.appendChild(multEl);

    setTimeout(() => multEl.remove(), 2500);
  }

  setTimeout(() => popup.remove(), 2500);
}

/**
 * Flash a pattern name center-screen with neon glow.
 * @param {string} name - Pattern name e.g. "CASCADE"
 * @param {number} mult - Pattern multiplier
 */
export function showPatternPopup(name, mult) {
  const container = document.getElementById('score-popups');

  const el = document.createElement('div');
  el.className = 'score-popup pattern-name';
  el.textContent = `${name} \u00D7${mult.toFixed(1)}`;

  container.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

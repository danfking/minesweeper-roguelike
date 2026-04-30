// Settings Menu — Win95 dialog with volume controls, CRT toggle, and progression management

import { setMasterVolume, setSFXVolume, toggleMute } from '../audio/audio-manager.js';
import { setCRTIntensity } from '../shaders/shader-manager.js';
import { getLifetimeStats, resetStats } from '../meta/stats-tracker.js';
import { resetProgression } from '../meta/progression.js';

const STORAGE_KEY = 'boom-town-settings';

const DEFAULTS = {
  masterVolume: 50,
  sfxVolume: 70,
  muted: false,
  crtLevel: 'classic'
};

let settings = { ...DEFAULTS };

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      settings = { ...DEFAULTS, ...parsed };
    }
  } catch (_) { /* ignore */ }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (_) { /* ignore */ }
}

/** Apply all saved settings to audio + shader systems. */
export function applySettings() {
  setMasterVolume(settings.masterVolume / 100);
  setSFXVolume(settings.sfxVolume / 100);
  setCRTIntensity(settings.crtLevel);
}

function show() {
  const overlay = document.getElementById('settings-overlay');
  if (!overlay) return;
  renderContent();
  overlay.classList.add('visible');
}

function hide() {
  const overlay = document.getElementById('settings-overlay');
  if (overlay) overlay.classList.remove('visible');
}

function renderContent() {
  const dialog = document.getElementById('settings-dialog');
  if (!dialog) return;

  dialog.innerHTML = `
    <div class="settings-title-bar">
      <span>OPTIONS</span>
      <button id="settings-close-x" class="settings-close-x">X</button>
    </div>
    <div class="settings-body">
      <fieldset class="settings-section">
        <legend>Audio</legend>
        <div class="settings-row">
          <label class="settings-label" for="master-vol">Master Volume</label>
          <input type="range" id="master-vol" class="settings-slider" min="0" max="100" value="${settings.masterVolume}">
          <span id="master-vol-val" class="settings-slider-val">${settings.masterVolume}%</span>
        </div>
        <div class="settings-row">
          <label class="settings-label" for="sfx-vol">SFX Volume</label>
          <input type="range" id="sfx-vol" class="settings-slider" min="0" max="100" value="${settings.sfxVolume}">
          <span id="sfx-vol-val" class="settings-slider-val">${settings.sfxVolume}%</span>
        </div>
        <div class="settings-row">
          <label class="settings-label" for="mute-all">Mute All</label>
          <input type="checkbox" id="mute-all" ${settings.muted ? 'checked' : ''}>
        </div>
      </fieldset>

      <fieldset class="settings-section">
        <legend>Display</legend>
        <div class="settings-row">
          <label class="settings-label" for="crt-level">CRT Filter</label>
          <select id="crt-level" class="settings-select">
            <option value="off" ${settings.crtLevel === 'off' ? 'selected' : ''}>Off</option>
            <option value="subtle" ${settings.crtLevel === 'subtle' ? 'selected' : ''}>Subtle</option>
            <option value="classic" ${settings.crtLevel === 'classic' ? 'selected' : ''}>Classic</option>
            <option value="heavy" ${settings.crtLevel === 'heavy' ? 'selected' : ''}>Heavy</option>
          </select>
        </div>
      </fieldset>

      <fieldset class="settings-section">
        <legend>Progression</legend>
        <div class="settings-row settings-row--buttons">
          <button id="view-stats-btn" class="btn settings-btn">View Stats</button>
          <button id="reset-progress-btn" class="btn settings-btn settings-btn--danger">Reset All Progress</button>
        </div>
      </fieldset>

      <div class="settings-footer">
        <button id="settings-close-btn" class="btn btn-primary settings-done-btn">DONE</button>
      </div>
    </div>
  `;

  // Wire controls
  dialog.querySelector('#settings-close-x').addEventListener('click', hide);
  dialog.querySelector('#settings-close-btn').addEventListener('click', hide);

  // Master volume
  const masterSlider = dialog.querySelector('#master-vol');
  const masterVal = dialog.querySelector('#master-vol-val');
  masterSlider.addEventListener('input', () => {
    settings.masterVolume = parseInt(masterSlider.value, 10);
    masterVal.textContent = settings.masterVolume + '%';
    setMasterVolume(settings.masterVolume / 100);
    saveSettings();
  });

  // SFX volume
  const sfxSlider = dialog.querySelector('#sfx-vol');
  const sfxVal = dialog.querySelector('#sfx-vol-val');
  sfxSlider.addEventListener('input', () => {
    settings.sfxVolume = parseInt(sfxSlider.value, 10);
    sfxVal.textContent = settings.sfxVolume + '%';
    setSFXVolume(settings.sfxVolume / 100);
    saveSettings();
  });

  // Mute
  const muteBox = dialog.querySelector('#mute-all');
  muteBox.addEventListener('change', () => {
    settings.muted = muteBox.checked;
    toggleMute();
    saveSettings();
  });

  // CRT
  const crtSelect = dialog.querySelector('#crt-level');
  crtSelect.addEventListener('change', () => {
    settings.crtLevel = crtSelect.value;
    setCRTIntensity(settings.crtLevel);
    saveSettings();
  });

  // View Stats
  dialog.querySelector('#view-stats-btn').addEventListener('click', showStats);

  // Reset Progress
  dialog.querySelector('#reset-progress-btn').addEventListener('click', showResetConfirm);
}

function showStats() {
  const stats = getLifetimeStats();
  const dialog = document.getElementById('settings-dialog');
  if (!dialog) return;

  // Create sub-dialog over the settings body
  const sub = document.createElement('div');
  sub.className = 'settings-sub-dialog';
  sub.innerHTML = `
    <div class="settings-title-bar">
      <span>LIFETIME STATS</span>
      <button class="settings-close-x settings-sub-close">X</button>
    </div>
    <div class="settings-sub-body">
      <div class="stats-grid">
        <div class="stats-row"><span class="stats-label">Total Runs</span><span class="stats-value">${stats.totalRuns}</span></div>
        <div class="stats-row"><span class="stats-label">Wins</span><span class="stats-value stats-value--green">${stats.wins}</span></div>
        <div class="stats-row"><span class="stats-label">Win Rate</span><span class="stats-value">${stats.winRate}</span></div>
        <div class="stats-row"><span class="stats-label">Best Score</span><span class="stats-value stats-value--gold">${stats.bestScore.toLocaleString()}</span></div>
        <div class="stats-row"><span class="stats-label">Most Floors</span><span class="stats-value">${stats.mostFloors}</span></div>
        <div class="stats-row"><span class="stats-label">Favorite Class</span><span class="stats-value stats-value--cyan">${stats.favoriteClass || 'N/A'}</span></div>
      </div>
      <button class="btn settings-sub-done">OK</button>
    </div>
  `;

  dialog.appendChild(sub);

  const close = () => { sub.remove(); };
  sub.querySelector('.settings-sub-close').addEventListener('click', close);
  sub.querySelector('.settings-sub-done').addEventListener('click', close);
}

function showResetConfirm() {
  const dialog = document.getElementById('settings-dialog');
  if (!dialog) return;

  const sub = document.createElement('div');
  sub.className = 'settings-sub-dialog settings-sub-dialog--danger';
  sub.innerHTML = `
    <div class="settings-title-bar settings-title-bar--danger">
      <span>CONFIRM RESET</span>
    </div>
    <div class="settings-sub-body">
      <p class="settings-confirm-text">Are you sure? This cannot be undone.</p>
      <p class="settings-confirm-detail">All progression, unlocks, and stats will be erased.</p>
      <div class="settings-confirm-actions">
        <button class="btn settings-btn--danger" id="confirm-reset-yes">RESET</button>
        <button class="btn" id="confirm-reset-no">CANCEL</button>
      </div>
    </div>
  `;

  dialog.appendChild(sub);

  sub.querySelector('#confirm-reset-no').addEventListener('click', () => { sub.remove(); });
  sub.querySelector('#confirm-reset-yes').addEventListener('click', () => {
    resetProgression();
    resetStats();
    window.location.reload();
  });
}

export function init() {
  loadSettings();

  // Wire Options button on main menu
  const optionsBtn = document.getElementById('options-btn');
  if (optionsBtn) {
    optionsBtn.addEventListener('click', show);
  }

  // Close overlay when clicking backdrop
  const overlay = document.getElementById('settings-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) hide();
    });
  }
}

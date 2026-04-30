// Balatro-style sequential score animation — ALL Pixi.js, no DOM
// Tile scores fly up -> pattern multiplier flashes -> relics fire left-to-right -> total slams
// Rendered inside the Pixi stage so CRT post-processing filter wraps everything.

import * as PIXI from 'pixi.js';
import { eventBus } from '../core/event-bus.js';

const TILE_ANIM_STAGGER = 50;   // ms between each tile score launch
const TILE_FLY_DURATION = 400;  // ms for number to fly to counter
const PATTERN_DISPLAY_MS = 500; // ms for pattern name display
const RELIC_FIRE_MS = 200;      // ms pause between each relic firing
const SLAM_DURATION = 400;      // ms for final score slam

// Neon colors matching the Win95 x Vegas theme
const COLOR_GOLD = 0xffd700;
const COLOR_CYAN = 0x00fff5;
const COLOR_MAGENTA = 0xff00ff;
const COLOR_WHITE = 0xffffff;

// Shared text styles
const FLOAT_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 14,
  fontWeight: 'bold',
  fill: COLOR_GOLD,
  dropShadow: {
    color: 0x000000,
    blur: 4,
    distance: 0,
    alpha: 0.8,
  },
});

const PATTERN_NAME_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 28,
  fontWeight: 'bold',
  fill: COLOR_CYAN,
  dropShadow: {
    color: 0x005555,
    blur: 12,
    distance: 0,
    alpha: 0.9,
  },
});

const PATTERN_MULT_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 40,
  fontWeight: 'bold',
  fill: COLOR_MAGENTA,
  dropShadow: {
    color: 0x550055,
    blur: 12,
    distance: 0,
    alpha: 0.9,
  },
});

const RELIC_LABEL_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 16,
  fontWeight: 'bold',
  fill: COLOR_GOLD,
  dropShadow: {
    color: 0x000000,
    blur: 4,
    distance: 0,
    alpha: 0.8,
  },
});

const SLAM_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 44,
  fontWeight: 'bold',
  fill: COLOR_GOLD,
  dropShadow: {
    color: 0x554400,
    blur: 16,
    distance: 0,
    alpha: 0.9,
  },
});

const COUNTER_STYLE = new PIXI.TextStyle({
  fontFamily: '"Press Start 2P", monospace',
  fontSize: 28,
  fontWeight: 'bold',
  fill: COLOR_GOLD,
  dropShadow: {
    color: 0x000000,
    blur: 4,
    distance: 0,
    alpha: 0.6,
  },
});

export class ScoreAnimator {
  /**
   * @param {PIXI.Application} app — the Pixi application (needed for stage + screen size)
   */
  constructor(app) {
    this._app = app;
    this._queue = [];
    this._playing = false;
    this._skipping = false;
    this._runningScore = 0;

    // Active tweens managed by our ticker callback
    this._tweens = [];

    // Container sits on top of all game objects
    this._layer = new PIXI.Container();
    this._layer.zIndex = 1000;
    this._layer.eventMode = 'none'; // don't intercept clicks
    app.stage.addChild(this._layer);

    // Pixi-based running score counter (top-center of stage)
    this._counterText = new PIXI.Text({ text: '0', style: COUNTER_STYLE });
    this._counterText.anchor.set(0.5, 0);
    this._counterText.x = app.screen.width / 2;
    this._counterText.y = 8;
    this._counterText.visible = false;
    this._layer.addChild(this._counterText);

    // Register ticker for tween animation
    this._tickerCb = (ticker) => this._onTick(ticker.deltaMS);
    app.ticker.add(this._tickerCb);

    this._bindSkip();

    // Listen for score events
    eventBus.on('tiles-scored', (data) => this.enqueue(data));

    // Reset on new run
    eventBus.on('start-run', () => {
      this._runningScore = 0;
      this._queue = [];
      this._playing = false;
      this._skipping = false;
      this._clearLayer();
    });

    // Show/hide Pixi counter when HUD is visible
    eventBus.on('state-changed', ({ state }) => {
      this._counterText.visible = (state === 'PLAYING' || state === 'COMBAT');
    });
  }

  _bindSkip() {
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this._playing) {
        this._skipping = true;
      }
    });
  }

  // ─── Tween system (lightweight, no external dep) ───

  _onTick(deltaMS) {
    for (let i = this._tweens.length - 1; i >= 0; i--) {
      const tw = this._tweens[i];
      // Guard: skip tweens on destroyed Pixi objects
      if (tw.target && tw.target.destroyed) {
        this._tweens.splice(i, 1);
        continue;
      }
      tw.elapsed += deltaMS;
      const t = Math.min(1, tw.elapsed / tw.duration);
      const eased = tw.ease(t);
      tw.update(eased, tw.target);
      if (t >= 1) {
        if (tw.onComplete) tw.onComplete();
        this._tweens.splice(i, 1);
      }
    }
  }

  /**
   * Create a tween. Returns a promise that resolves when done.
   */
  _tween(target, duration, update, ease = easeOutCubic) {
    return new Promise(resolve => {
      this._tweens.push({ target, duration, elapsed: 0, update, ease, onComplete: resolve });
    });
  }

  _cancelTweensFor(target) {
    this._tweens = this._tweens.filter(tw => tw.target !== target);
  }

  // ─── Queue ───

  enqueue(scoreData) {
    this._queue.push(scoreData);
    if (!this._playing) {
      this._playNext();
    }
  }

  async _playNext() {
    if (this._queue.length === 0) {
      this._playing = false;
      return;
    }

    this._playing = true;
    this._skipping = false;
    const data = this._queue.shift();

    await this.animateScore(data);
    this._playNext();
  }

  async animateScore(scoreData) {
    const { tiles, pattern, relics, baseTotal, total, floorScore, threshold } = scoreData;

    let runningDisplay = this._runningScore;

    // Phase 1: Tile scores fly to counter
    if (tiles && tiles.length > 0) {
      runningDisplay = await this._animateTileScores(tiles, runningDisplay);
    }

    // Phase 2: Pattern multiplier
    if (pattern) {
      if (!this._skipping) {
        runningDisplay = await this._animatePattern(pattern, runningDisplay);
      } else {
        runningDisplay = Math.round(runningDisplay * pattern.mult);
      }
    }

    // Phase 3: Relic chain (left to right)
    if (relics && relics.length > 0) {
      if (!this._skipping) {
        runningDisplay = await this._animateRelicChain(relics, runningDisplay);
      } else {
        for (const relic of relics) {
          runningDisplay = this._applyRelicEffect(relic, runningDisplay);
        }
      }
    }

    // Phase 4: Final score slam
    this._runningScore = floorScore;

    if (!this._skipping) {
      await this._animateFinalScore(total, floorScore, threshold);
    } else {
      this._updateHudScore(floorScore, threshold);
    }

    this._updateCounter(floorScore);
    this._clearLayer();
  }

  // ─── Phase 1: Tile Scores ───

  async _animateTileScores(tiles, runningDisplay) {
    const targetX = this._counterText.x;
    const targetY = this._counterText.y + this._counterText.height / 2;
    let accumulatedDisplay = runningDisplay;

    this._counterText.visible = true;

    for (let i = 0; i < tiles.length; i++) {
      if (this._skipping) {
        for (let j = i; j < tiles.length; j++) {
          accumulatedDisplay += tiles[j].points;
        }
        this._updateCounter(accumulatedDisplay);
        break;
      }

      const tile = tiles[i];
      accumulatedDisplay += tile.points;

      // Create Pixi text at tile's stage position
      const floater = new PIXI.Text({ text: '+' + tile.points, style: FLOAT_STYLE });
      floater.anchor.set(0.5);
      floater.x = tile.screenX;
      floater.y = tile.screenY;
      floater.alpha = 1;
      this._layer.addChild(floater);

      // Emit per-tile sfx
      eventBus.emit('sfx:tile-score', { points: tile.points });

      // Tween: fly to counter position, shrink, fade
      const displayAtArrival = accumulatedDisplay;
      const startX = floater.x, startY = floater.y;
      this._tween(floater, TILE_FLY_DURATION, (t, obj) => {
        obj.x = startX + (targetX - startX) * t;
        obj.y = startY + (targetY - startY) * t;
        obj.scale.set(1 - t * 0.5);
        obj.alpha = 1 - t * 0.6;
      }, easeInOutQuad).then(() => {
        this._updateCounter(displayAtArrival);
        this._pulseCounter();
        if (floater.parent) floater.parent.removeChild(floater);
        floater.destroy();
      });

      // Stagger
      if (i < tiles.length - 1) {
        await this._delay(TILE_ANIM_STAGGER);
      }
    }

    // Wait for last floater to land
    if (!this._skipping && tiles.length > 0) {
      await this._delay(TILE_FLY_DURATION);
    }

    return accumulatedDisplay;
  }

  // ─── Phase 2: Pattern Animation ───

  async _animatePattern(pattern, runningDisplay) {
    const cx = this._app.screen.width / 2;
    const cy = this._app.screen.height * 0.38;

    // White flash overlay
    const flash = new PIXI.Graphics();
    flash.rect(0, 0, this._app.screen.width, this._app.screen.height).fill({ color: COLOR_WHITE });
    flash.alpha = 0;
    this._layer.addChild(flash);

    // Pattern name text
    const nameText = new PIXI.Text({ text: pattern.name.toUpperCase(), style: PATTERN_NAME_STYLE });
    nameText.anchor.set(0.5);
    nameText.x = cx;
    nameText.y = cy - 24;
    nameText.alpha = 0;
    nameText.scale.set(0.3);
    this._layer.addChild(nameText);

    // Pattern mult text
    const multText = new PIXI.Text({ text: '\u00d7' + pattern.mult, style: PATTERN_MULT_STYLE });
    multText.anchor.set(0.5);
    multText.x = cx;
    multText.y = cy + 28;
    multText.alpha = 0;
    multText.scale.set(0.3);
    this._layer.addChild(multText);

    // Emit sfx
    eventBus.emit('sfx:pattern-trigger', { name: pattern.name, mult: pattern.mult });

    // Flash in
    this._tween(flash, 100, (t, obj) => {
      obj.alpha = t < 0.5 ? t * 0.3 : (1 - t) * 0.3;
    });

    // Scale/fade in name + mult
    await this._tween(nameText, 200, (t, obj) => {
      obj.alpha = t;
      obj.scale.set(0.3 + t * 0.7);
    }, easeOutBack);

    this._tween(multText, 200, (t, obj) => {
      obj.alpha = t;
      obj.scale.set(0.3 + t * 0.7);
    }, easeOutBack);

    // Hold
    await this._delay(PATTERN_DISPLAY_MS);

    // Roll up the score with the multiplier
    const newTotal = Math.round(runningDisplay * pattern.mult);
    await this._rollUpCounter(runningDisplay, newTotal, 300);

    // Fade out
    const fadePromises = [nameText, multText, flash].map(obj =>
      this._tween(obj, 200, (t, o) => { o.alpha = 1 - t; })
    );
    await Promise.all(fadePromises);

    // Clean up
    for (const obj of [nameText, multText, flash]) {
      if (obj.parent) obj.parent.removeChild(obj);
      obj.destroy();
    }

    return newTotal;
  }

  // ─── Phase 3: Relic Chain ───

  async _animateRelicChain(relics, runningDisplay) {
    for (const relic of relics) {
      if (this._skipping) {
        runningDisplay = this._applyRelicEffect(relic, runningDisplay);
        continue;
      }

      // Glow the relic icon in the DOM HUD (relic bar is DOM-based)
      const rid = relic.relicId || relic.id;
      const relicIcon = document.querySelector(`.relic-icon[data-relic-id="${rid}"]`);
      if (relicIcon) {
        relicIcon.classList.add('relic-firing');
      }

      // Show Pixi label near bottom-center of stage
      const labelText = relic.label || this._formatRelicEffect(relic);
      const label = new PIXI.Text({ text: labelText, style: RELIC_LABEL_STYLE });
      label.anchor.set(0.5, 1);
      label.x = this._app.screen.width / 2;
      label.y = this._app.screen.height - 60;
      label.alpha = 0;
      label.scale.set(0.8);
      this._layer.addChild(label);

      // Emit sfx
      eventBus.emit('sfx:relic-fire', { id: relic.relicId || relic.id, effectType: relic.effectType });

      // Animate label in
      await this._tween(label, 150, (t, obj) => {
        obj.alpha = t;
        obj.scale.set(0.8 + t * 0.2);
        obj.y = (this._app.screen.height - 60) - t * 8;
      }, easeOutCubic);

      // Apply the effect
      const prevScore = runningDisplay;
      runningDisplay = this._applyRelicEffect(relic, runningDisplay);

      // Roll up counter
      await this._rollUpCounter(prevScore, runningDisplay, 150);

      // Hold
      await this._delay(RELIC_FIRE_MS);

      // Fade out label
      await this._tween(label, 100, (t, obj) => { obj.alpha = 1 - t; });

      // Clean up
      if (label.parent) label.parent.removeChild(label);
      label.destroy();
      if (relicIcon) {
        relicIcon.classList.remove('relic-firing');
      }
    }

    return runningDisplay;
  }

  _applyRelicEffect(relic, score) {
    const val = relic.effectValue ?? relic.value ?? 0;
    switch (relic.effectType) {
      case 'addChips':
        return score + val;
      case 'addMult':
        return Math.round(score * (1 + val));
      case 'multMult':
        return Math.round(score * val);
      // Legacy effect types (backwards compat)
      case 'add-points':
        return score + val;
      case 'add-mult':
        return Math.round(score * (1 + val));
      case 'multiply':
        return Math.round(score * (val || 1));
      default:
        return score + val;
    }
  }

  _formatRelicEffect(relic) {
    const val = relic.effectValue ?? relic.value ?? 0;
    // Use description from chain if available
    if (relic.description) return relic.description;
    switch (relic.effectType) {
      case 'addChips':
        return `+${val} points`;
      case 'addMult':
        return `+\u00d7${val.toFixed(1)}`;
      case 'multMult':
        return `\u00d7${val}`;
      case 'add-points':
        return `+${val} pts`;
      case 'add-mult':
        return `+\u00d7${val}`;
      case 'multiply':
        return `\u00d7${val}`;
      default:
        return `+${val}`;
    }
  }

  // ─── Phase 4: Final Score Slam ───

  async _animateFinalScore(total, floorScore, threshold) {
    const cx = this._app.screen.width / 2;
    const cy = this._app.screen.height * 0.35;

    // Big slam text
    const slam = new PIXI.Text({ text: '+' + total.toLocaleString(), style: SLAM_STYLE });
    slam.anchor.set(0.5);
    slam.x = cx;
    slam.y = cy;
    slam.alpha = 0;
    slam.scale.set(2);
    this._layer.addChild(slam);

    // Slam in (scale from big to 1, alpha in)
    await this._tween(slam, 150, (t, obj) => {
      obj.alpha = t;
      obj.scale.set(2 - t * 1); // 2 -> 1
    }, easeOutBack);

    // Update HUD
    this._updateHudScore(floorScore, threshold);

    // Emit effect events
    const magnitude = Math.min(1, total / 5000);
    eventBus.emit('sfx:score-slam', { magnitude, total });
    eventBus.emit('screen-shake', { intensity: Math.max(0.2, magnitude) });
    eventBus.emit('particles:burst', { count: Math.floor(10 + magnitude * 40) });

    if (floorScore >= threshold) {
      eventBus.emit('threshold-reached', { floorScore, threshold });
    }

    // Hold
    await this._delay(SLAM_DURATION);

    // Fade + shrink out
    await this._tween(slam, 200, (t, obj) => {
      obj.alpha = 1 - t;
      obj.scale.set(1 - t * 0.4);
      obj.y = cy - t * 30;
    }, easeInCubic);

    if (slam.parent) slam.parent.removeChild(slam);
    slam.destroy();
  }

  // ─── Pixi Counter ───

  _updateCounter(value) {
    this._counterText.text = Math.round(value).toLocaleString();
    this._counterText.x = this._app.screen.width / 2;
  }

  _pulseCounter() {
    this._cancelTweensFor(this._counterText);
    this._counterText.scale.set(1.15);
    this._tween(this._counterText, 150, (t, obj) => {
      obj.scale.set(1.15 - t * 0.15);
    }, easeOutCubic);
  }

  async _rollUpCounter(from, to, durationMs) {
    if (this._skipping || from === to) {
      this._updateCounter(to);
      return;
    }

    const steps = Math.max(1, Math.floor(durationMs / 16));
    const increment = (to - from) / steps;
    let current = from;

    for (let i = 0; i < steps; i++) {
      if (this._skipping) {
        this._updateCounter(to);
        return;
      }
      current += increment;
      this._updateCounter(Math.round(current));
      await this._delay(16);
    }
    this._updateCounter(to);
  }

  // ─── HUD (DOM) score update ───

  _updateHudScore(floorScore, threshold) {
    const scoreEl = document.getElementById('score-value');
    if (scoreEl) scoreEl.textContent = Math.round(floorScore).toLocaleString();
    const fill = document.querySelector('.threshold-fill');
    const text = document.getElementById('threshold-text');
    if (fill) {
      const pct = Math.min(100, (floorScore / threshold) * 100);
      fill.style.width = pct + '%';
    }
    if (text) {
      text.textContent = `${floorScore} / ${threshold}`;
    }
  }

  // ─── Cleanup ───

  _clearLayer() {
    // Remove everything except the persistent counter
    const children = [...this._layer.children];
    for (const child of children) {
      if (child === this._counterText) continue;
      this._layer.removeChild(child);
      child.destroy();
    }
    this._tweens = this._tweens.filter(tw => tw.target === this._counterText);
  }

  _delay(ms) {
    if (this._skipping) return Promise.resolve();
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ─── Easing functions ───

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(t) {
  return t * t * t;
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// Win95-style Smiley Face — state machine driven by event bus
// Renders above the grid, clickable to restart

import * as PIXI from 'pixi.js';
import { eventBus } from '../core/event-bus.js';

// Smiley states
export const SMILEY_STATES = {
  NEUTRAL: 'neutral',       // :)
  SURPRISED: 'surprised',   // :o
  SUNGLASSES: 'sunglasses', // 8)
  WORRIED: 'worried',       // :(
  HIT: 'hit',               // X(
  DEAD: 'dead',             // X_X
  VICTORY: 'victory',       // ^_^
  JACKPOT: 'jackpot',       // $.$
};

const SMILEY_SIZE = 36;
const FACE_COLOR = 0xffdd00;
const FACE_BORDER = 0x000000;

// Proportions (relative to center of the face circle)
// Face radius = ~22px (SMILEY_SIZE - 14 gives us room inside the border box)
const FACE_R = 20;
const EYE_X = 6;       // horizontal offset from center
const EYE_Y = -6;      // vertical offset (negative = above center)
const EYE_R = 2;       // eye dot radius
const MOUTH_Y = 6;     // mouth center vertical offset
const SMILE_R = 7;     // smile arc radius
const FROWN_R = 7;     // frown arc radius
const OPEN_R = 3;      // surprised "O" mouth radius
const X_SIZE = 3;      // half-length of X eye lines
const SHADES_W = 8;    // sunglasses lens width (half)
const SHADES_H = 5;    // sunglasses lens height (half)

export class SmileyFace {
  constructor() {
    this.container = new PIXI.Container();
    this.state = SMILEY_STATES.NEUTRAL;
    this._graphics = new PIXI.Graphics();
    this._stateTimeout = null;

    this.container.addChild(this._graphics);
    this.container.eventMode = 'static';
    this.container.cursor = 'pointer';
    this.container.hitArea = new PIXI.Circle(0, 0, SMILEY_SIZE);

    // No border box — smiley sits directly in the header bar

    this._draw();
    this._setupEvents();

    // Click to restart
    this.container.on('pointerdown', () => {
      eventBus.emit('smiley-clicked');
    });
  }

  _setupEvents() {
    // Cascade reveal -> surprised face briefly
    eventBus.on('cascade-start', () => {
      this._transitionTo(SMILEY_STATES.SURPRISED, 2000);
    });

    // Big scoring pattern -> sunglasses (uses tiles-scored which carries pattern data)
    eventBus.on('tiles-scored', (data) => {
      if (data && data.pattern && data.pattern.mult >= 5) {
        this._transitionTo(SMILEY_STATES.SUNGLASSES, 3000);
      }
    });

    // Mine hit -> flash HIT, then check remaining lives
    eventBus.on('mine-hit', (data) => {
      this._transitionTo(SMILEY_STATES.HIT, 500, () => {
        if (data && data.lives !== undefined && data.lives <= 1) {
          this.setState(SMILEY_STATES.WORRIED);
        } else {
          this.setState(SMILEY_STATES.NEUTRAL);
        }
      });
    });

    // Lives changed -> worried when low, dead when zero
    eventBus.on('lives-changed', (data) => {
      if (!data) return;
      const { lives } = data;
      if (lives <= 0) {
        this.setState(SMILEY_STATES.DEAD);
      } else if (lives <= 1 && this.state !== SMILEY_STATES.HIT && this.state !== SMILEY_STATES.DEAD) {
        this.setState(SMILEY_STATES.WORRIED);
      }
    });

    // Player died -> permanent DEAD face
    eventBus.on('player-died', () => {
      if (this._stateTimeout) {
        clearTimeout(this._stateTimeout);
        this._stateTimeout = null;
      }
      this.setState(SMILEY_STATES.DEAD);
    });

    // State machine transitions
    eventBus.on('state-changed', ({ state }) => {
      if (state === 'SCORING') {
        this.setState(SMILEY_STATES.VICTORY);
      } else if (state === 'MENU') {
        if (this._stateTimeout) {
          clearTimeout(this._stateTimeout);
          this._stateTimeout = null;
        }
        this.setState(SMILEY_STATES.NEUTRAL);
      } else if (state === 'PLAYING') {
        // Reset from victory/dead when starting a new blind
        if (this.state === SMILEY_STATES.VICTORY || this.state === SMILEY_STATES.DEAD) {
          this.setState(SMILEY_STATES.NEUTRAL);
        }
      }
    });

    // New run -> reset
    eventBus.on('start-run', () => {
      if (this._stateTimeout) {
        clearTimeout(this._stateTimeout);
        this._stateTimeout = null;
      }
      this.setState(SMILEY_STATES.NEUTRAL);
    });

    // Score threshold reached -> jackpot face
    eventBus.on('threshold-reached', () => {
      this._transitionTo(SMILEY_STATES.JACKPOT, 2000);
    });
  }

  _transitionTo(state, duration, afterCallback) {
    // Don't override permanent states
    if (this.state === SMILEY_STATES.DEAD) return;

    if (this._stateTimeout) clearTimeout(this._stateTimeout);
    this.setState(state);
    this._stateTimeout = setTimeout(() => {
      this._stateTimeout = null;
      if (afterCallback) {
        afterCallback();
      } else {
        this.setState(SMILEY_STATES.NEUTRAL);
      }
    }, duration);
  }

  setState(state) {
    if (this.state === state) return;
    this.state = state;
    this._draw();
  }

  _draw() {
    const g = this._graphics;
    g.clear();

    // Yellow face circle with black outline
    g.circle(0, 0, FACE_R).fill(FACE_COLOR);
    g.circle(0, 0, FACE_R).stroke({ color: FACE_BORDER, width: 2 });

    switch (this.state) {
      case SMILEY_STATES.NEUTRAL:
        this._drawEyes(g, 'dot');
        this._drawMouth(g, 'smile');
        break;

      case SMILEY_STATES.SURPRISED:
        this._drawEyes(g, 'dot');
        this._drawMouth(g, 'open');
        break;

      case SMILEY_STATES.SUNGLASSES:
        this._drawEyes(g, 'sunglasses');
        this._drawMouth(g, 'smile');
        break;

      case SMILEY_STATES.WORRIED:
        this._drawEyes(g, 'dot');
        this._drawMouth(g, 'frown');
        break;

      case SMILEY_STATES.HIT:
        this._drawEyes(g, 'x');
        this._drawMouth(g, 'frown');
        break;

      case SMILEY_STATES.DEAD:
        this._drawEyes(g, 'x');
        this._drawMouth(g, 'dead');
        break;

      case SMILEY_STATES.VICTORY:
        this._drawEyes(g, 'happy');
        this._drawMouth(g, 'bigsmile');
        break;

      case SMILEY_STATES.JACKPOT:
        this._drawEyes(g, 'dollar');
        this._drawMouth(g, 'grin');
        break;
    }
  }

  _drawEyes(g, type) {
    switch (type) {
      case 'dot':
        // Small solid black circles — classic Minesweeper tiny eyes
        g.circle(-EYE_X, EYE_Y, EYE_R).fill(FACE_BORDER);
        g.circle(EYE_X, EYE_Y, EYE_R).fill(FACE_BORDER);
        break;

      case 'x': {
        // X eyes for dead/hit — each line starts with moveTo to prevent path artifacts
        [-EYE_X, EYE_X].forEach(ex => {
          g.moveTo(ex - X_SIZE, EYE_Y - X_SIZE).lineTo(ex + X_SIZE, EYE_Y + X_SIZE)
            .stroke({ color: FACE_BORDER, width: 2 });
          g.moveTo(ex + X_SIZE, EYE_Y - X_SIZE).lineTo(ex - X_SIZE, EYE_Y + X_SIZE)
            .stroke({ color: FACE_BORDER, width: 2 });
        });
        break;
      }

      case 'sunglasses': {
        // Two dark rectangular lenses + bridge — chunky Win95 style
        const lensY = EYE_Y;
        // Left lens
        g.rect(-EYE_X - SHADES_W, lensY - SHADES_H, SHADES_W * 2, SHADES_H * 2).fill(FACE_BORDER);
        // Right lens
        g.rect(EYE_X - SHADES_W, lensY - SHADES_H, SHADES_W * 2, SHADES_H * 2).fill(FACE_BORDER);
        // Bridge connecting lenses
        g.rect(-EYE_X + SHADES_W, lensY - 1, (EYE_X - SHADES_W) * 2, 2).fill(FACE_BORDER);
        // Tiny lens shine highlights
        g.rect(-EYE_X - SHADES_W + 2, lensY - SHADES_H + 1, 3, 2).fill(0x444444);
        g.rect(EYE_X - SHADES_W + 2, lensY - SHADES_H + 1, 3, 2).fill(0x444444);
        break;
      }

      case 'happy':
        // ^_^ eyes — small inverted V shapes
        [-EYE_X, EYE_X].forEach(ex => {
          g.moveTo(ex - 3, EYE_Y + 1).lineTo(ex, EYE_Y - 3).lineTo(ex + 3, EYE_Y + 1)
            .stroke({ color: FACE_BORDER, width: 2 });
        });
        break;

      case 'dollar':
        // Dollar sign eyes for jackpot — two small $ shapes approximated as vertical lines with crossbars
        [-EYE_X, EYE_X].forEach(ex => {
          // Vertical line
          g.moveTo(ex, EYE_Y - 4).lineTo(ex, EYE_Y + 4)
            .stroke({ color: FACE_BORDER, width: 2 });
          // Top crossbar
          g.moveTo(ex - 2, EYE_Y - 2).lineTo(ex + 2, EYE_Y - 2)
            .stroke({ color: FACE_BORDER, width: 1.5 });
          // Bottom crossbar
          g.moveTo(ex - 2, EYE_Y + 2).lineTo(ex + 2, EYE_Y + 2)
            .stroke({ color: FACE_BORDER, width: 1.5 });
        });
        break;
    }
  }

  _drawMouth(g, type) {
    switch (type) {
      case 'smile': {
        // Small gentle arc — classic Minesweeper tiny smile
        // moveTo the arc start to prevent path continuation from eyes
        const smStartX = SMILE_R * Math.cos(0.3);
        const smStartY = (MOUTH_Y - 2) + SMILE_R * Math.sin(0.3);
        g.moveTo(smStartX, smStartY)
          .arc(0, MOUTH_Y - 2, SMILE_R, 0.3, Math.PI - 0.3)
          .stroke({ color: FACE_BORDER, width: 2 });
        break;
      }

      case 'bigsmile': {
        // Slightly wider smile for victory
        const bsR = SMILE_R + 2;
        const bsStartX = bsR * Math.cos(0.2);
        const bsStartY = (MOUTH_Y - 3) + bsR * Math.sin(0.2);
        g.moveTo(bsStartX, bsStartY)
          .arc(0, MOUTH_Y - 3, bsR, 0.2, Math.PI - 0.2)
          .stroke({ color: FACE_BORDER, width: 2 });
        break;
      }

      case 'frown': {
        // Small inverted arc — worried/frown
        const frStartX = FROWN_R * Math.cos(Math.PI + 0.3);
        const frStartY = (MOUTH_Y + 6) + FROWN_R * Math.sin(Math.PI + 0.3);
        g.moveTo(frStartX, frStartY)
          .arc(0, MOUTH_Y + 6, FROWN_R, Math.PI + 0.3, -0.3)
          .stroke({ color: FACE_BORDER, width: 2 });
        break;
      }

      case 'open':
        // Small O mouth — surprised
        g.circle(0, MOUTH_Y + 1, OPEN_R).fill(FACE_BORDER);
        g.circle(0, MOUTH_Y + 1, OPEN_R - 1).fill(0x333333);
        break;

      case 'grin': {
        // Wide grin for jackpot — arc with flat top
        const grR = SMILE_R + 2;
        const grStartX = grR * Math.cos(0.15);
        const grStartY = (MOUTH_Y - 2) + grR * Math.sin(0.15);
        g.moveTo(grStartX, grStartY)
          .arc(0, MOUTH_Y - 2, grR, 0.15, Math.PI - 0.15)
          .stroke({ color: FACE_BORDER, width: 2 });
        g.moveTo(-(SMILE_R + 1), MOUTH_Y - 2).lineTo(SMILE_R + 1, MOUTH_Y - 2)
          .stroke({ color: FACE_BORDER, width: 2 });
        break;
      }

      case 'dead':
        // Wavy dead mouth — small zigzag
        g.moveTo(-7, MOUTH_Y + 3)
          .lineTo(-3, MOUTH_Y)
          .lineTo(0, MOUTH_Y + 3)
          .lineTo(3, MOUTH_Y)
          .lineTo(7, MOUTH_Y + 3)
          .stroke({ color: FACE_BORDER, width: 2 });
        break;
    }
  }

  /**
   * Position the smiley centered above the grid.
   * @param {number} gridCenterX - X center of the grid container
   * @param {number} gridTopY - Y position of the top of the grid
   */
  positionAboveGrid(gridCenterX, gridTopY) {
    this.container.x = gridCenterX;
    this.container.y = gridTopY - SMILEY_SIZE - 16;
  }

  destroy() {
    if (this._stateTimeout) clearTimeout(this._stateTimeout);
    this.container.destroy({ children: true });
  }
}

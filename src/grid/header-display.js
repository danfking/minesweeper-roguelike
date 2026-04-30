// Classic Minesweeper header bar — 7-segment LED counters + smiley center
// Rendered entirely in Pixi.js so it lives inside the CRT shader

import * as PIXI from 'pixi.js';

// 7-segment digit encoding: [top, topLeft, topRight, middle, bottomLeft, bottomRight, bottom]
const SEGMENT_MAP = {
  '0': [1,1,1,0,1,1,1],
  '1': [0,0,1,0,0,1,0],
  '2': [1,0,1,1,1,0,1],
  '3': [1,0,1,1,0,1,1],
  '4': [0,1,1,1,0,1,0],
  '5': [1,1,0,1,0,1,1],
  '6': [1,1,0,1,1,1,1],
  '7': [1,0,1,0,0,1,0],
  '8': [1,1,1,1,1,1,1],
  '9': [1,1,1,1,0,1,1],
  '-': [0,0,0,1,0,0,0],
};

const SEG_ON  = 0xff0000;
const SEG_OFF = 0x1a0000;
const LED_BG  = 0x0a0a0a;

// Digit dimensions
const DIGIT_W = 13;
const DIGIT_H = 23;
const SEG_THICK = 2;
const DIGIT_GAP = 2; // gap between digits
const SEG_MARGIN = 1; // small gap at segment corners

// Win95 bevel colors
const BEVEL_LIGHT = 0xffffff;
const BEVEL_DARK  = 0x808080;
const BEVEL_MID   = 0xc0c0c0;

/**
 * Draw a single 7-segment digit into a Graphics object at (ox, oy).
 */
function drawDigit(g, ox, oy, char) {
  const segs = SEGMENT_MAP[char] || SEGMENT_MAP['0'];
  const m = SEG_MARGIN;
  const t = SEG_THICK;
  const w = DIGIT_W;
  const h = DIGIT_H;
  const halfH = Math.floor(h / 2);

  // Segment definitions: [x, y, width, height]
  const segDefs = [
    // 0: top — horizontal
    [ox + m, oy, w - m * 2, t],
    // 1: top-left — vertical
    [ox, oy + m, t, halfH - m],
    // 2: top-right — vertical
    [ox + w - t, oy + m, t, halfH - m],
    // 3: middle — horizontal
    [ox + m, oy + halfH - Math.floor(t / 2), w - m * 2, t],
    // 4: bottom-left — vertical
    [ox, oy + halfH + m, t, halfH - m],
    // 5: bottom-right — vertical
    [ox + w - t, oy + halfH + m, t, halfH - m],
    // 6: bottom — horizontal
    [ox + m, oy + h - t, w - m * 2, t],
  ];

  for (let i = 0; i < 7; i++) {
    const [sx, sy, sw, sh] = segDefs[i];
    const color = segs[i] ? SEG_ON : SEG_OFF;
    g.rect(sx, sy, sw, sh).fill(color);
  }
}

/**
 * Create a sunken LED panel with N digits.
 * Returns { container, graphics, update(value) }
 */
function createLedPanel(digitCount) {
  const container = new PIXI.Container();

  const innerPad = 3;
  const panelW = digitCount * (DIGIT_W + DIGIT_GAP) - DIGIT_GAP + innerPad * 2;
  const panelH = DIGIT_H + innerPad * 2;

  const g = new PIXI.Graphics();
  container.addChild(g);

  // Store dimensions for layout
  container._panelW = panelW;
  container._panelH = panelH;
  container._digitCount = digitCount;
  container._innerPad = innerPad;
  container._graphics = g;

  // Initial draw
  _drawPanel(g, panelW, panelH, innerPad, digitCount, 0);

  return {
    container,
    width: panelW,
    height: panelH,
    update(value) {
      _drawPanel(g, panelW, panelH, innerPad, digitCount, value);
    }
  };
}

function _drawPanel(g, panelW, panelH, innerPad, digitCount, value) {
  g.clear();

  // Sunken bevel border (dark top+left, light bottom+right)
  const bw = 2; // bevel width
  // Dark edges (top + left)
  g.rect(0, 0, panelW, bw).fill(BEVEL_DARK);
  g.rect(0, 0, bw, panelH).fill(BEVEL_DARK);
  // Light edges (bottom + right)
  g.rect(0, panelH - bw, panelW, bw).fill(BEVEL_LIGHT);
  g.rect(panelW - bw, 0, bw, panelH).fill(BEVEL_LIGHT);
  // Black inner fill
  g.rect(bw, bw, panelW - bw * 2, panelH - bw * 2).fill(LED_BG);

  // Format the value as a string with leading zeros or minus sign
  let str = String(Math.abs(Math.floor(value)));
  const isNeg = value < 0;
  const maxDigits = isNeg ? digitCount - 1 : digitCount;

  // Clamp display
  const maxVal = Math.pow(10, maxDigits) - 1;
  if (Math.abs(value) > maxVal) {
    str = String(maxVal);
  }

  // Pad with leading zeros
  while (str.length < maxDigits) {
    str = '0' + str;
  }

  if (isNeg) {
    str = '-' + str;
  }

  // Draw each digit
  for (let i = 0; i < digitCount; i++) {
    const char = str[i] || '0';
    const dx = innerPad + i * (DIGIT_W + DIGIT_GAP);
    const dy = innerPad;
    drawDigit(g, bw + dx, bw + dy, char);
  }
}

/**
 * HeaderDisplay — classic Minesweeper header bar.
 * Contains left LED (mine counter), center space (smiley), right LED (score).
 */
export class HeaderDisplay {
  constructor(gridWidth) {
    this._container = new PIXI.Container();
    this._gridWidth = gridWidth;

    // Header dimensions
    const headerPadX = 8;
    const headerPadY = 6;
    const bevelWidth = 3;

    // Create LED panels
    this._minePanel = createLedPanel(3);   // 3-digit mine counter
    this._scorePanel = createLedPanel(5);  // 5-digit score counter

    // Calculate header height from panel height + padding + bevel
    const panelH = this._minePanel.height;
    this._headerHeight = panelH + headerPadY * 2 + bevelWidth * 2;

    // Draw the raised background panel (Win95 gray)
    const bg = new PIXI.Graphics();
    const totalW = Math.max(gridWidth, 200);
    const totalH = this._headerHeight;

    // Main fill
    bg.rect(0, 0, totalW, totalH).fill(BEVEL_MID);
    // Raised bevel: light top+left, dark bottom+right
    bg.rect(0, 0, totalW, bevelWidth).fill(BEVEL_LIGHT);
    bg.rect(0, 0, bevelWidth, totalH).fill(BEVEL_LIGHT);
    bg.rect(0, totalH - bevelWidth, totalW, bevelWidth).fill(BEVEL_DARK);
    bg.rect(totalW - bevelWidth, 0, bevelWidth, totalH).fill(BEVEL_DARK);

    this._container.addChild(bg);

    // Position mine panel (left side)
    this._minePanel.container.x = bevelWidth + headerPadX;
    this._minePanel.container.y = bevelWidth + headerPadY;
    this._container.addChild(this._minePanel.container);

    // Position score panel (right side)
    this._scorePanel.container.x = totalW - bevelWidth - headerPadX - this._scorePanel.width;
    this._scorePanel.container.y = bevelWidth + headerPadY;
    this._container.addChild(this._scorePanel.container);

    // Store center position for smiley
    this._smileyPos = {
      x: Math.floor(totalW / 2),
      y: Math.floor(totalH / 2)
    };

    this._totalW = totalW;
  }

  /** Returns the Pixi.Container for this header. */
  getContainer() {
    return this._container;
  }

  /** Returns total header height in pixels. */
  getHeight() {
    return this._headerHeight;
  }

  /** Returns { x, y } in header-local coords for centering the smiley. */
  getSmileyPosition() {
    return { ...this._smileyPos };
  }

  /** Update left LED counter (mines remaining = mineCount - flagCount). */
  updateMineCounter(value) {
    this._minePanel.update(value);
  }

  /** Update right LED counter (current score). */
  updateScoreCounter(value) {
    this._scorePanel.update(value);
  }
}

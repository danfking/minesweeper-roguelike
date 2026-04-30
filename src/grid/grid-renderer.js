// Pixi.js grid renderer — Win95 Minesweeper tile visuals with neon accents

import * as PIXI from 'pixi.js';
import { TILE_STATES, TILE_TYPES } from './tile.js';

export const TILE_SIZE = 40;
const TILE_GAP = 1;
const CELL = TILE_SIZE + TILE_GAP;

// Classic Minesweeper number colors (1-8)
const NUMBER_COLORS = [
  null,            // 0 unused
  '#0000ff',       // 1 blue
  '#008000',       // 2 green
  '#ff0000',       // 3 red
  '#000080',       // 4 dark blue
  '#800000',       // 5 maroon
  '#008080',       // 6 teal
  '#000000',       // 7 black
  '#808080',       // 8 gray
];

// Neon glow colors per number for the subtle glow behind text
const NUMBER_GLOW = [
  null,
  'rgba(0, 80, 255, 0.3)',       // 1
  'rgba(0, 180, 80, 0.3)',       // 2
  'rgba(255, 50, 50, 0.3)',      // 3
  'rgba(0, 0, 180, 0.25)',       // 4
  'rgba(180, 0, 50, 0.25)',      // 5
  'rgba(0, 180, 180, 0.25)',     // 6
  'rgba(100, 100, 100, 0.15)',   // 7
  'rgba(150, 150, 150, 0.15)',   // 8
];

// Win95 bevel colors
const BEVEL = {
  light: 0xdfdfdf,
  mid: 0xc0c0c0,
  dark: 0x808080,
  shadow: 0x404040,
};

const COLORS = {
  hiddenFace: 0xc0c0c0,
  revealedFace: 0xbdbdbd,
  revealedBorder: 0x808080,
  hover: 0x00fff5,
  flag: 0xff0000,
  mine: 0x000000,
  mineBg: 0xff3333,
  loot: 0xffd700,
  shrine: 0x9b59b6,
  trap: 0xe67e22,
  exit: 0x00ff88,
  enemy: 0xff3333,
};

// Zone-specific tile tint overlays (subtle color shifts on backgrounds/borders)
const ZONE_TINTS = [
  // Zone 0 (Outskirts): Standard gray — no tint
  { light: 0xdfdfdf, mid: 0xc0c0c0, dark: 0x808080, shadow: 0x404040, revealed: 0xbdbdbd, border: 0x808080 },
  // Zone 1 (Underground): Slight green/teal tint
  { light: 0xd4e8d4, mid: 0xb0c8b0, dark: 0x6a8a6a, shadow: 0x354a35, revealed: 0xadc4ad, border: 0x6a8a6a },
  // Zone 2 (The Core): Slight red/warm tint
  { light: 0xe8d4d4, mid: 0xc8b0b0, dark: 0x8a6a6a, shadow: 0x4a3535, revealed: 0xc4adad, border: 0x8a6a6a },
];

let currentZoneTint = ZONE_TINTS[0];

/**
 * Set the zone tint for tile rendering.
 * @param {number} zoneIndex - Zone 0, 1, or 2
 */
export function setZoneTint(zoneIndex) {
  currentZoneTint = ZONE_TINTS[zoneIndex] ?? ZONE_TINTS[0];
}

/**
 * Draw a Win95-style raised 3D button (unrevealed tile).
 */
function drawRaisedTile(g) {
  const z = currentZoneTint;
  // Main face
  g.rect(0, 0, TILE_SIZE, TILE_SIZE).fill(z.mid);
  // Top-left highlight
  g.rect(0, 0, TILE_SIZE, 3).fill(z.light);
  g.rect(0, 0, 3, TILE_SIZE).fill(z.light);
  // Bottom-right shadow
  g.rect(0, TILE_SIZE - 3, TILE_SIZE, 3).fill(z.dark);
  g.rect(TILE_SIZE - 3, 0, 3, TILE_SIZE).fill(z.dark);
  // Inner corner shadows
  g.rect(TILE_SIZE - 3, 0, 3, 3).fill(z.mid);
  g.rect(0, TILE_SIZE - 3, 3, 3).fill(z.mid);
}

/**
 * Draw a Win95-style sunken/flat tile (revealed tile).
 */
function drawSunkenTile(g, fillColor) {
  const z = currentZoneTint;
  g.rect(0, 0, TILE_SIZE, TILE_SIZE).fill(fillColor ?? z.revealed);
  // Thin border to show the inset
  g.rect(0, 0, TILE_SIZE, 1).fill(z.border);
  g.rect(0, 0, 1, TILE_SIZE).fill(z.border);
}

/**
 * Create a Pixi.js Container with graphics for each tile in the grid.
 * Returns { container, tileSprites[][] }
 */
export function createGridView(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const container = new PIXI.Container();

  // Win95-style sunken border around the grid area
  const gridPixelW = cols * CELL - TILE_GAP;
  const gridPixelH = rows * CELL - TILE_GAP;
  const borderW = 3;
  const borderFrame = new PIXI.Graphics();
  // Sunken bevel: dark on top+left, light on bottom+right
  borderFrame.rect(-borderW, -borderW, gridPixelW + borderW * 2, borderW).fill(0x808080);
  borderFrame.rect(-borderW, -borderW, borderW, gridPixelH + borderW * 2).fill(0x808080);
  borderFrame.rect(-borderW, gridPixelH, gridPixelW + borderW * 2, borderW).fill(0xffffff);
  borderFrame.rect(gridPixelW, -borderW, borderW, gridPixelH + borderW * 2).fill(0xffffff);
  container.addChild(borderFrame);

  const tileSprites = [];

  for (let r = 0; r < rows; r++) {
    const spriteRow = [];
    for (let c = 0; c < cols; c++) {
      const tileContainer = new PIXI.Container();
      tileContainer.x = c * CELL;
      tileContainer.y = r * CELL;
      tileContainer.eventMode = 'static';
      tileContainer.cursor = 'pointer';

      // Background graphics
      const bg = new PIXI.Graphics();
      tileContainer.addChild(bg);

      // Content layer (numbers, icons)
      const contentContainer = new PIXI.Container();
      tileContainer.addChild(contentContainer);

      // Hover border
      const hoverBorder = new PIXI.Graphics();
      hoverBorder.visible = false;
      tileContainer.addChild(hoverBorder);

      // Store references
      tileContainer._bg = bg;
      tileContainer._content = contentContainer;
      tileContainer._hoverBorder = hoverBorder;
      tileContainer._gridRow = r;
      tileContainer._gridCol = c;

      updateTile(tileContainer, grid[r][c]);
      container.addChild(tileContainer);
      spriteRow.push(tileContainer);
    }
    tileSprites.push(spriteRow);
  }

  return { container, tileSprites };
}

/**
 * Update a tile sprite to match current tile state.
 */
export function updateTile(tileSprite, tile) {
  const bg = tileSprite._bg;
  const content = tileSprite._content;
  const hoverBorder = tileSprite._hoverBorder;

  bg.clear();
  content.removeChildren();

  // Draw hover border — cyan neon glow
  hoverBorder.clear();
  hoverBorder.rect(-1, -1, TILE_SIZE + 2, TILE_SIZE + 2).stroke({ color: 0x00fff5, width: 2, alpha: 0.7 });

  if (tile.state === TILE_STATES.HIDDEN) {
    drawRaisedTile(bg);
  } else if (tile.state === TILE_STATES.FLAGGED) {
    drawRaisedTile(bg);
    drawFlag(content);
  } else {
    // REVEALED
    switch (tile.type) {
      case TILE_TYPES.MINE:
        drawSunkenTile(bg, 0xff3333);
        drawMine(content);
        break;
      case TILE_TYPES.ENEMY:
        drawSunkenTile(bg);
        drawSpecialIcon(content, COLORS.enemy, 'E');
        break;
      case TILE_TYPES.LOOT:
        drawSunkenTile(bg);
        drawSpecialIcon(content, COLORS.loot, 'L');
        break;
      case TILE_TYPES.SHRINE:
        drawSunkenTile(bg);
        drawSpecialIcon(content, COLORS.shrine, 'S');
        break;
      case TILE_TYPES.TRAP:
        drawSunkenTile(bg);
        drawSpecialIcon(content, COLORS.trap, 'T');
        break;
      case TILE_TYPES.EXIT:
        drawSunkenTile(bg, 0x1a3a2a);
        drawSpecialIcon(content, COLORS.exit, '\u25BC');
        break;
      case TILE_TYPES.EMPTY:
      default:
        drawSunkenTile(bg);
        if (tile.adjacentMines > 0) {
          drawNumber(content, tile.adjacentMines);
        }
        break;
    }
  }
}

/**
 * Draw a number with classic Minesweeper colors and subtle neon glow.
 */
function drawNumber(container, num) {
  const color = NUMBER_COLORS[num] || '#ffffff';

  // Subtle neon glow circle behind the number
  const glow = new PIXI.Graphics();
  glow.circle(TILE_SIZE / 2, TILE_SIZE / 2, 12);
  glow.fill({ color: 0xffffff, alpha: 0.06 });
  container.addChild(glow);

  const text = new PIXI.Text({
    text: String(num),
    style: new PIXI.TextStyle({
      fontFamily: '"Press Start 2P", monospace',
      fontSize: 14,
      fontWeight: 'bold',
      fill: color,
      dropShadow: true,
      dropShadowColor: color,
      dropShadowBlur: 6,
      dropShadowAlpha: 0.35,
      dropShadowDistance: 0,
    }),
  });
  text.anchor.set(0.5);
  text.x = TILE_SIZE / 2;
  text.y = TILE_SIZE / 2;
  container.addChild(text);
}

/**
 * Draw classic red flag on gray pole.
 */
function drawFlag(container) {
  const g = new PIXI.Graphics();
  // Pole — dark gray
  g.rect(TILE_SIZE / 2 - 1, 10, 2, 22).fill(0x333333);
  // Base — small rectangle
  g.rect(TILE_SIZE / 2 - 6, 30, 12, 3).fill(0x333333);
  // Flag — red triangle
  g.poly([
    TILE_SIZE / 2 + 1, 10,
    TILE_SIZE / 2 + 13, 16,
    TILE_SIZE / 2 + 1, 22,
  ]).fill(0xff0000);
  container.addChild(g);
}

/**
 * Draw classic bomb shape: black circle with spikes.
 */
function drawMine(container) {
  const cx = TILE_SIZE / 2;
  const cy = TILE_SIZE / 2;
  const g = new PIXI.Graphics();

  // Spikes (8 lines radiating from center)
  const spikeLen = 12;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x1 = cx + Math.cos(angle) * 5;
    const y1 = cy + Math.sin(angle) * 5;
    const x2 = cx + Math.cos(angle) * spikeLen;
    const y2 = cy + Math.sin(angle) * spikeLen;
    g.moveTo(x1, y1).lineTo(x2, y2).stroke({ color: 0x000000, width: 2 });
  }

  // Main body — black circle
  g.circle(cx, cy, 8).fill(0x000000);

  // Highlight — small white circle for shine
  g.circle(cx - 3, cy - 3, 2).fill(0xffffff);

  container.addChild(g);
}

function drawSpecialIcon(container, color, letter) {
  const g = new PIXI.Graphics();
  g.circle(TILE_SIZE / 2, TILE_SIZE / 2, 12).fill(color);
  container.addChild(g);

  const text = new PIXI.Text({
    text: letter,
    style: new PIXI.TextStyle({
      fontFamily: 'monospace',
      fontSize: 16,
      fontWeight: 'bold',
      fill: '#ffffff',
    }),
  });
  text.anchor.set(0.5);
  text.x = TILE_SIZE / 2;
  text.y = TILE_SIZE / 2;
  container.addChild(text);
}

/**
 * Show or hide hover highlight on a tile sprite.
 */
export function setTileHover(tileSprite, hovered) {
  if (tileSprite._hoverBorder) {
    tileSprite._hoverBorder.visible = hovered;
  }
}

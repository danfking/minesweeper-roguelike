// Grid input handling - pointer events, click-to-reveal, right-click-to-flag

import * as PIXI from 'pixi.js';
import { eventBus } from '../core/event-bus.js';
import { setTileHover, TILE_SIZE } from './grid-renderer.js';

const CELL = TILE_SIZE + 1; // tile + gap

/**
 * Attach input handlers to the grid container.
 * @param {object} gridView - { container, tileSprites } from createGridView
 * @param {number} rows
 * @param {number} cols
 */
export function attachGridInput(gridView, rows, cols) {
  const { container, tileSprites } = gridView;
  let hoveredSprite = null;

  // Make container interactive for hit area
  container.eventMode = 'static';
  container.hitArea = new PIXI.Rectangle(0, 0, cols * CELL, rows * CELL);

  // Disable context menu on the canvas
  const canvas = document.querySelector('canvas');
  if (canvas) {
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // We attach events to each individual tile sprite
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sprite = tileSprites[r][c];

      sprite.on('pointerover', () => {
        if (hoveredSprite && hoveredSprite !== sprite) {
          setTileHover(hoveredSprite, false);
        }
        hoveredSprite = sprite;
        setTileHover(sprite, true);
      });

      sprite.on('pointerout', () => {
        setTileHover(sprite, false);
        if (hoveredSprite === sprite) hoveredSprite = null;
      });

      sprite.on('pointerdown', (e) => {
        const row = sprite._gridRow;
        const col = sprite._gridCol;

        if (e.button === 2) {
          // Right click - flag
          eventBus.emit('tile-flagged', { row, col });
        } else {
          // Left click - reveal
          eventBus.emit('tile-revealed', { row, col });
        }
      });
    }
  }

  return {
    destroy() {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          tileSprites[r][c].removeAllListeners();
        }
      }
    }
  };
}

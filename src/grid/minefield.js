// Grid generation - mine placement, adjacency calculation, special tile placement

import { Tile, TILE_TYPES } from './tile.js';

/**
 * Create a minefield grid with mines, adjacency numbers, and special tiles.
 * First click area (3x3 around firstClickRow/Col) is guaranteed safe.
 */
export function createMinefield(rows, cols, mineCount, firstClickRow, firstClickCol) {
  // Build empty grid
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      row.push(new Tile(r, c));
    }
    grid.push(row);
  }

  // Collect valid mine positions (exclude 3x3 around first click)
  const candidates = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.abs(r - firstClickRow) <= 1 && Math.abs(c - firstClickCol) <= 1) {
        continue; // safe zone
      }
      candidates.push([r, c]);
    }
  }

  // Shuffle and place mines
  shuffle(candidates);
  const actualMineCount = Math.min(mineCount, candidates.length);
  for (let i = 0; i < actualMineCount; i++) {
    const [r, c] = candidates[i];
    grid[r][c].type = TILE_TYPES.MINE;
  }

  // Calculate adjacency numbers
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].isMine) continue;
      grid[r][c].adjacentMines = countAdjacentMines(grid, r, c, rows, cols);
    }
  }

  // Place special tiles on remaining empty (non-mine, 0-adjacent) tiles
  placeSpecialTiles(grid, rows, cols, firstClickRow, firstClickCol);

  return grid;
}

function countAdjacentMines(grid, row, col, rows, cols) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc].isMine) {
        count++;
      }
    }
  }
  return count;
}

function placeSpecialTiles(grid, rows, cols, firstClickRow, firstClickCol) {
  // Gather non-mine, non-first-click-area tiles for special placement
  const available = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = grid[r][c];
      if (tile.isMine) continue;
      if (Math.abs(r - firstClickRow) <= 1 && Math.abs(c - firstClickCol) <= 1) continue;
      available.push(tile);
    }
  }

  shuffle(available);

  // Place 1 exit (always), then scale others by grid size
  const totalTiles = rows * cols;
  const specials = [
    { type: TILE_TYPES.EXIT, count: 1 },
    { type: TILE_TYPES.ENEMY, count: Math.max(1, Math.floor(totalTiles * 0.04)) },
    { type: TILE_TYPES.LOOT, count: Math.max(1, Math.floor(totalTiles * 0.03)) },
    { type: TILE_TYPES.SHRINE, count: Math.max(1, Math.floor(totalTiles * 0.015)) },
    { type: TILE_TYPES.TRAP, count: Math.max(1, Math.floor(totalTiles * 0.03)) },
  ];

  let idx = 0;
  for (const { type, count } of specials) {
    for (let i = 0; i < count && idx < available.length; i++, idx++) {
      available[idx].type = type;
    }
  }
}

/** Fisher-Yates shuffle (in-place) */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

/**
 * Get all neighbor coordinates for a cell.
 */
export function getNeighbors(row, col, rows, cols) {
  const neighbors = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        neighbors.push([nr, nc]);
      }
    }
  }
  return neighbors;
}

// Reveal mechanics - cascade flood-fill, flagging, win condition

import { TILE_STATES, TILE_TYPES } from './tile.js';
import { getNeighbors } from './minefield.js';

/**
 * Reveal a tile. If it has 0 adjacent mines and is EMPTY, flood-fill neighbors.
 * Returns array of all tiles that were revealed in this action.
 */
export function revealTile(grid, row, col) {
  const rows = grid.length;
  const cols = grid[0].length;
  const tile = grid[row][col];

  // Can't reveal flagged or already-revealed tiles
  if (tile.state !== TILE_STATES.HIDDEN) return [];

  const revealed = [];
  const queue = [[row, col]];
  const visited = new Set();
  visited.add(`${row},${col}`);

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    const t = grid[r][c];

    if (t.state !== TILE_STATES.HIDDEN) continue;

    t.state = TILE_STATES.REVEALED;
    revealed.push(t);

    // Cascade: only flood-fill if tile is EMPTY with 0 adjacent mines
    if (t.type === TILE_TYPES.EMPTY && t.adjacentMines === 0) {
      for (const [nr, nc] of getNeighbors(r, c, rows, cols)) {
        const key = `${nr},${nc}`;
        if (visited.has(key)) continue;
        visited.add(key);

        const neighbor = grid[nr][nc];
        if (neighbor.state === TILE_STATES.HIDDEN && !neighbor.isMine) {
          queue.push([nr, nc]);
        }
      }
    }
  }

  return revealed;
}

/**
 * Toggle flag on a hidden tile. Returns true if flag was placed, false if removed.
 * Returns null if tile can't be flagged (already revealed).
 */
export function flagTile(grid, row, col) {
  const tile = grid[row][col];

  if (tile.state === TILE_STATES.REVEALED) return null;

  if (tile.state === TILE_STATES.FLAGGED) {
    tile.state = TILE_STATES.HIDDEN;
    return false;
  }

  tile.state = TILE_STATES.FLAGGED;
  return true;
}

/**
 * Check if all non-mine tiles have been revealed.
 */
export function checkWinCondition(grid) {
  for (const row of grid) {
    for (const tile of row) {
      if (!tile.isMine && tile.state !== TILE_STATES.REVEALED) {
        return false;
      }
    }
  }
  return true;
}

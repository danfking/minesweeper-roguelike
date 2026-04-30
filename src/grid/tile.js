// Tile types and states for the Minesweeper roguelike grid

export const TILE_TYPES = {
  EMPTY: 'EMPTY',
  MINE: 'MINE'
};

export const TILE_STATES = {
  HIDDEN: 'HIDDEN',
  REVEALED: 'REVEALED',
  FLAGGED: 'FLAGGED'
};

export class Tile {
  constructor(row, col) {
    this.row = row;
    this.col = col;
    this.type = TILE_TYPES.EMPTY;
    this.state = TILE_STATES.HIDDEN;
    this.adjacentMines = 0;
  }

  get isHidden() {
    return this.state === TILE_STATES.HIDDEN;
  }

  get isRevealed() {
    return this.state === TILE_STATES.REVEALED;
  }

  get isFlagged() {
    return this.state === TILE_STATES.FLAGGED;
  }

  get isMine() {
    return this.type === TILE_TYPES.MINE;
  }

  get isDangerous() {
    return this.type === TILE_TYPES.MINE;
  }
}

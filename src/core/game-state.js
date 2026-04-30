import { eventBus } from './event-bus.js';

export const STATES = {
  MENU: 'MENU',
  BLIND_SELECT: 'BRIEFING',
  BRIEFING: 'BRIEFING',
  PLAYING: 'PLAYING',
  SCORING: 'SCORING',
  SHOP: 'SHOP',
  DEAD: 'DEAD',
  VICTORY: 'VICTORY'
};

class GameState {
  constructor() {
    this.current = STATES.MENU;
    this.runData = null;
  }

  transition(newState) {
    const prev = this.current;
    this.current = newState;
    eventBus.emit('state-changed', { from: prev, to: newState, state: newState });
  }

  startRun(kitId) {
    this.runData = {
      kitId,
      ante: 1,
      blindIndex: 0, // 0=SMALL, 1=BIG, 2=BOSS
      blindsCompleted: 0,
      score: 0,
      tilesRevealed: 0
    };
    this.transition(STATES.BLIND_SELECT);
  }

  /**
   * Get the current blind type based on blindIndex.
   */
  getBlindType() {
    if (!this.runData) return 'BIG';
    switch (this.runData.blindIndex) {
      case 0: return 'SMALL';
      case 1: return 'BIG';
      case 2: return 'BOSS';
      default: return 'BIG';
    }
  }

  /**
   * Advance to the next blind. Returns true if run continues, false if victory.
   */
  advanceBlind() {
    if (!this.runData) return false;
    this.runData.blindIndex++;
    this.runData.blindsCompleted++;

    // After BOSS blind (index 2), advance ante
    if (this.runData.blindIndex > 2) {
      this.runData.ante++;
      this.runData.blindIndex = 0;

      // Victory: beat Ante 8 Boss
      if (this.runData.ante > 8) {
        this.transition(STATES.VICTORY);
        return false;
      }
    }

    return true;
  }

  isBossBlind() {
    return this.runData && this.runData.blindIndex === 2;
  }
}

export const gameState = new GameState();

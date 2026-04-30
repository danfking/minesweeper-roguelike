// Player — simple lives + gold model (replaces Sapper HP system)

import { eventBus } from '../core/event-bus.js';

export class Player {
  constructor({ lives = 4, gold = 0, deckId = null } = {}) {
    this.lives = lives;
    this.maxLives = lives;
    this.gold = gold;
    this.deckId = deckId;
  }

  loseLife(count = 1) {
    this.lives = Math.max(0, this.lives - count);
    eventBus.emit('lives-changed', { lives: this.lives, maxLives: this.maxLives, lost: count });
    if (this.lives <= 0) {
      eventBus.emit('player-died', { gold: this.gold });
    }
    return this.lives;
  }

  gainLife(count = 1) {
    this.lives = Math.min(this.maxLives + 1, this.lives + count); // can exceed max by 1
    eventBus.emit('lives-changed', { lives: this.lives, maxLives: this.maxLives, gained: count });
    return this.lives;
  }

  addGold(amount) {
    this.gold += amount;
    eventBus.emit('gold-changed', { gold: this.gold, added: amount });
  }

  spendGold(amount) {
    if (this.gold < amount) return false;
    this.gold -= amount;
    eventBus.emit('gold-changed', { gold: this.gold, spent: amount });
    return true;
  }

  /**
   * Interest earned between blinds (Balatro-style: $1 per $5 held, max $5)
   */
  earnInterest() {
    const interest = Math.min(5, Math.floor(this.gold / 5));
    if (interest > 0) this.addGold(interest);
    return interest;
  }
}

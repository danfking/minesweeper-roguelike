import { eventBus } from '../core/event-bus.js';
import { EDITIONS } from '../items/relic-data.js';

export class RelicManager {
  constructor(inventory) {
    this.inventory = inventory;
    this._blindState = { firstMineUsed: false, voidWalkerUsed: false, firstRevealUsed: false, gadgetUsed: false, safeStreak: 0, correctFlags: 0 };
    this._phoenixUsed = false; // per-run state
  }

  resetBlindState() {
    this._blindState = { firstMineUsed: false, voidWalkerUsed: false, firstRevealUsed: false, gadgetUsed: false, safeStreak: 0, correctFlags: 0 };
  }

  /** Call when a gadget is used this blind (for Power Surge) */
  onGadgetUsed() {
    this._blindState.gadgetUsed = true;
  }

  /** Call on each safe reveal (for Hot Streak) */
  onSafeReveal() {
    this._blindState.safeStreak++;
  }

  /** Call when a mine is hit (resets Hot Streak) */
  onStreakReset() {
    this._blindState.safeStreak = 0;
  }

  /** Track correct flags for Mine Collector relic */
  onCorrectFlag() {
    this._blindState.correctFlags++;
  }

  /**
   * Evaluate the full relic chain for scoring. Iterates relics in slot order (L-to-R)
   * and returns an array describing each relic's contribution.
   */
  evaluateRelicChain(context) {
    const chain = [];
    const { tiles = [], pattern = null, baseChips = 0, cascadeSize = 0, flagCount = 0, blindNum = 0, player = null } = context;

    for (const relic of this.inventory.getRelics()) {
      const entry = this._evaluateRelicForScoring(relic, {
        tiles, pattern, baseChips, cascadeSize, flagCount, blindNum, player
      });
      if (entry) {
        chain.push(entry);
      }

      // Edition bonus step (applied whether or not the base relic scored)
      const edition = relic.edition || 'standard';
      if (edition !== 'standard') {
        const editionDef = EDITIONS[edition];
        if (editionDef && editionDef.bonus && editionDef.bonus.type !== 'noSlotCost') {
          chain.push({
            relicId: relic.id,
            name: relic.name + ' (Edition)',
            icon: relic.icon,
            rarity: relic.rarity,
            edition: edition,
            effectType: editionDef.bonus.type,
            effectValue: editionDef.bonus.value,
            description: `${editionDef.name} edition bonus`
          });
        }
      }
    }

    return chain;
  }

  _evaluateRelicForScoring(relic, ctx) {
    const base = {
      relicId: relic.id,
      name: relic.name,
      icon: relic.icon,
      rarity: relic.rarity,
      edition: relic.edition || 'standard'
    };

    switch (relic.effect.type) {
      // ─── Chip adders (addChips) ───
      case 'number-mult': {
        const matching = ctx.tiles.filter(t => t.adjacentMines === relic.effect.targetNumber);
        if (matching.length === 0) return null;
        const totalAdd = relic.effect.value * matching.length;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: totalAdd,
          description: `+\u00d7${totalAdd.toFixed(1)} (${matching.length} \u00d7 ${relic.effect.targetNumber}-tiles)`
        };
      }

      case 'cascade-scale': {
        if (!ctx.pattern) return null;
        const bonus = Math.floor(ctx.cascadeSize / relic.effect.tilesPerBonus) * relic.effect.value;
        if (bonus <= 0) return null;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: bonus,
          description: `+\u00d7${bonus.toFixed(1)} (${ctx.cascadeSize} tiles)`
        };
      }

      case 'pattern-bonus-mult': {
        if (!ctx.pattern) return null;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: relic.effect.value,
          description: `+\u00d7${relic.effect.value} (pattern bonus)`
        };
      }

      case 'random-chips': {
        if (ctx.tiles.length === 0) return null;
        const perTile = Math.floor(Math.random() * (relic.effect.max - relic.effect.min + 1)) + relic.effect.min;
        const total = perTile * ctx.tiles.length;
        return {
          ...base,
          effectType: 'addChips',
          effectValue: total,
          description: `+${total} points (${perTile} x ${ctx.tiles.length} tiles)`
        };
      }

      case 'adjacent-mine-chips': {
        if (!ctx.tiles || ctx.tiles.length === 0) return null;
        const totalMines = ctx.tiles.reduce((sum, t) => sum + (t.adjacentMines || 0), 0);
        if (totalMines === 0) return null;
        const chips = totalMines * relic.effect.value;
        return {
          ...base,
          effectType: 'addChips',
          effectValue: chips,
          description: `+${chips} points (${totalMines} adjacent mines)`
        };
      }

      case 'first-reveal-chips': {
        if (this._blindState.firstRevealUsed) return null;
        this._blindState.firstRevealUsed = true;
        return {
          ...base,
          effectType: 'addChips',
          effectValue: relic.effect.value,
          description: `+${relic.effect.value} points (first reveal)`
        };
      }

      case 'mastery-chips': {
        if (!ctx.pattern) return null;
        const masteryLevel = ctx.player?.patternMastery?.[ctx.pattern.name] || 0;
        if (masteryLevel === 0) return null;
        const chips = masteryLevel * relic.effect.value;
        return {
          ...base,
          effectType: 'addChips',
          effectValue: chips,
          description: `+${chips} points (mastery lv${masteryLevel})`
        };
      }

      case 'exact-tile-mult': {
        if (ctx.tiles.length !== relic.effect.tileCount) return null;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: relic.effect.value,
          description: `+\u00d7${relic.effect.value} (exactly ${relic.effect.tileCount} tiles)`
        };
      }

      case 'flag-count-mult': {
        if (!ctx.flagCount || ctx.flagCount === 0) return null;
        const mult = ctx.flagCount * relic.effect.value;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: mult,
          description: `+\u00d7${mult} (${ctx.flagCount} flags)`
        };
      }

      case 'streak-mult': {
        const streak = this._blindState.safeStreak || 0;
        if (streak === 0) return null;
        const mult = streak * relic.effect.value;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: mult,
          description: `+\u00d7${mult} (${streak} streak)`
        };
      }

      case 'boss-floor-mult': {
        // Fire on boss ops
        if (!ctx.isBossBlind) return null;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: relic.effect.value,
          description: `+\u00d7${relic.effect.value} (boss op)`
        };
      }

      case 'pattern-mult': {
        if (!ctx.pattern || ctx.pattern.name !== relic.effect.patternName) return null;
        return {
          ...base,
          effectType: 'multMult',
          effectValue: relic.effect.value,
          description: `\u00d7${relic.effect.value} (${relic.effect.patternName})`
        };
      }

      case 'gadget-used-mult': {
        if (!this._blindState.gadgetUsed) return null;
        return {
          ...base,
          effectType: 'multMult',
          effectValue: relic.effect.value,
          description: `\u00d7${relic.effect.value} (gadget used)`
        };
      }

      case 'row-clear-mult': {
        if (!ctx.pattern) return null;
        return {
          ...base,
          effectType: 'multMult',
          effectValue: relic.effect.value,
          description: `\u00d7${relic.effect.value} (row cleared)`
        };
      }

      case 'cascade-cap': {
        if (ctx.cascadeSize <= relic.effect.capSize) return null;
        const stoppedTiles = ctx.cascadeSize - relic.effect.capSize;
        const mult = stoppedTiles * relic.effect.multPerTile;
        return {
          ...base,
          effectType: 'addMult',
          effectValue: mult,
          description: `+\u00d7${mult} (${stoppedTiles} stopped tiles)`
        };
      }

      // ─── Multipliers (multMult) ───
      case 'double-edge': {
        return {
          ...base,
          effectType: 'multMult',
          effectValue: relic.effect.scoreMult,
          description: `\u00d7${relic.effect.scoreMult} (all scores)`
        };
      }

      // ─── Non-scoring relics: not included in chain ───
      case 'first-mine-shield':
      case 'mine-block-chance':
      case 'mine-pass':
      case 'survive-lethal':
      case 'hint-adjacent':
      case 'cascade-bonus':
      case 'bonus-reveal':
      case 'mine-proximity-hint':
      case 'gold-mult':
      case 'flag-gold':
      case 'flag-life-gain':
      case 'mine-glow':
      case 'reveal-corners':
      case 'pre-reveal':
      case 'blind-start-buff':
      case 'extra-life':
      case 'gadget-slot':
      case 'safe-zone-5x5':
      case 'shop-extra-relic':
      case 'pattern-mastery-boost':
      case 'relic-drop-chance':
        return null;

      default:
        return null;
    }
  }

  /**
   * Apply relic chain results to compute final score.
   * Follows Balatro math: (baseChips) * (baseMult + addMult bonuses) * (multMult product)
   */
  computeChainScore(baseChips, patternMult, chain) {
    let mult = patternMult;
    let multMult = 1;

    for (const entry of chain) {
      switch (entry.effectType) {
        case 'addChips':
          baseChips += entry.effectValue;
          break;
        case 'addMult':
          mult += entry.effectValue;
          break;
        case 'multMult':
          multMult *= entry.effectValue;
          break;
      }
    }

    return Math.round(baseChips * mult * multMult);
  }

  // ─── Non-scoring relic hooks ───

  onTileRevealed(tile, grid) {
    for (const relic of this.inventory.getRelics()) {
      if (relic.trigger !== 'tile-revealed') continue;
      if (relic.effect.type === 'hint-adjacent') {
        eventBus.emit('relic-hint', { tile, range: relic.effect.value });
      }
    }
  }

  /**
   * Called when a mine is hit. Returns { blocked, livesLost }.
   * Lives-based system: mine hit = -1 life (or more with boss/relics).
   */
  onMineHit(tile) {
    let blocked = false;
    let livesLost = 1;

    for (const relic of this.inventory.getRelics()) {
      if (relic.trigger !== 'mine-hit') continue;

      switch (relic.effect.type) {
        case 'first-mine-shield':
          if (!this._blindState.firstMineUsed) {
            this._blindState.firstMineUsed = true;
            blocked = true;
            eventBus.emit('relic-triggered', { relic, message: `${relic.name} absorbed the hit!` });
          }
          break;
        case 'mine-block-chance':
          if (!blocked && Math.random() < relic.effect.value) {
            blocked = true;
            eventBus.emit('relic-triggered', { relic, message: `${relic.name} blocked the mine!` });
          }
          break;
        case 'mine-pass':
          if (!this._blindState.voidWalkerUsed) {
            this._blindState.voidWalkerUsed = true;
            blocked = true;
            eventBus.emit('relic-triggered', { relic, message: 'Void Walker phased through!' });
          }
          break;
        case 'survive-lethal':
          if (!this._phoenixUsed) {
            this._phoenixUsed = true;
            blocked = true;
            eventBus.emit('relic-triggered', { relic, message: 'Phoenix Feather saved you!' });
          }
          break;
      }
    }

    // The Gambler: mine hits cost 2 lives
    if (!blocked && this.inventory.hasRelic('the-gambler')) {
      livesLost = 2;
    }

    return { blocked, livesLost };
  }

  onOpStart(grid, rows, cols) {
    const actions = [];

    for (const relic of this.inventory.getRelics()) {
      if (relic.trigger !== 'blind-start') continue;

      switch (relic.effect.type) {
        case 'mine-glow':
          actions.push({ type: 'mine-glow' });
          break;
        case 'reveal-corners':
          actions.push({ type: 'reveal-corners' });
          break;
        case 'pre-reveal':
          actions.push({ type: 'pre-reveal', fraction: relic.effect.value });
          break;
        case 'blind-start-buff':
          actions.push({ type: 'blind-start-buff', mineShield: relic.effect.mineShield, gold: relic.effect.gold });
          break;
      }
    }

    return actions;
  }

  getGoldMultiplier() {
    let mult = 1;
    for (const relic of this.inventory.getRelics()) {
      if (relic.effect.type === 'gold-mult') {
        mult += relic.effect.value;
      }
    }
    return mult;
  }

  /**
   * Check Mine Collector: returns true if player earned a life from flagging.
   */
  checkFlagLifeGain() {
    for (const relic of this.inventory.getRelics()) {
      if (relic.effect.type === 'flag-life-gain') {
        if (this._blindState.correctFlags > 0 && this._blindState.correctFlags % relic.effect.flagsNeeded === 0) {
          eventBus.emit('relic-triggered', { relic, message: `${relic.name}: +1 life!` });
          return true;
        }
      }
    }
    return false;
  }

  onAcquire(relic, player, inventory) {
    switch (relic.effect.type) {
      case 'extra-life':
        player.maxLives = (player.maxLives || player.lives) + relic.effect.value;
        player.lives += relic.effect.value;
        eventBus.emit('lives-changed', { lives: player.lives, maxLives: player.maxLives });
        break;
      case 'gadget-slot':
        inventory.maxGadgets += relic.effect.value;
        break;
    }
  }
}

// Backward compatibility alias
RelicManager.prototype.onBlindStart = RelicManager.prototype.onOpStart;

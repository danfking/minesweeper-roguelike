import { eventBus } from '../core/event-bus.js';

export class Inventory {
  constructor(maxRelics = 5, maxGadgets = 3) {
    this.relics = [];
    this.gadgets = [];
    this.maxRelics = maxRelics;
    this.maxGadgets = maxGadgets;
    this._nextSlotIndex = 0;
  }

  addRelic(relic) {
    // Negative edition relics don't count toward the slot limit
    const isNegative = relic.edition === 'negative';
    if (!isNegative && this.relics.length >= this.maxRelics) return false;
    relic.slotIndex = this._nextSlotIndex++;
    this.relics.push(relic);
    eventBus.emit('relic-added', { relic });
    return true;
  }

  removeRelic(id) {
    const idx = this.relics.findIndex(r => r.id === id);
    if (idx === -1) return false;
    const removed = this.relics.splice(idx, 1)[0];
    eventBus.emit('relic-removed', { relic: removed });
    return true;
  }

  hasRelic(id) {
    return this.relics.some(r => r.id === id);
  }

  addGadget(gadget) {
    if (this.gadgets.length >= this.maxGadgets) return false;
    this.gadgets.push(gadget);
    eventBus.emit('gadget-added', { gadget });
    return true;
  }

  useGadget(index) {
    if (index < 0 || index >= this.gadgets.length) return null;
    const gadget = this.gadgets.splice(index, 1)[0];
    eventBus.emit('gadget-used', { gadget });
    return gadget;
  }

  getGadgets() {
    return [...this.gadgets];
  }

  getRelics() {
    return [...this.relics].sort((a, b) => (a.slotIndex || 0) - (b.slotIndex || 0));
  }
}

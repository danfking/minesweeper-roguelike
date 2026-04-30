import { eventBus } from '../core/event-bus.js';

export class GadgetManager {
  constructor(inventory) {
    this.inventory = inventory;
  }

  useGadget(index, context) {
    const gadget = this.inventory.useGadget(index);
    if (!gadget) return null;

    const result = gadget.apply(context);
    eventBus.emit('gadget-effect', { gadget, result });
    return result;
  }

  canUse(index) {
    const gadgets = this.inventory.getGadgets();
    return index >= 0 && index < gadgets.length;
  }

  getAvailable() {
    return this.inventory.getGadgets();
  }
}

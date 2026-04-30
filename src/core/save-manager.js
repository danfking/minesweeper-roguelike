// Central localStorage persistence interface
// Keys: 'boom-town:mastery', 'boom-town:unlocks', 'boom-town:stats', 'boom-town:settings'
// Future: bridge to Steam Cloud via Electron preload

const PREFIX = 'boom-town:';

export const saveManager = {
  save(key, data) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn(`SaveManager: failed to save '${key}'`, e);
      return false;
    }
  },

  load(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn(`SaveManager: failed to load '${key}'`, e);
      return null;
    }
  },

  clear() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    for (const k of keys) {
      localStorage.removeItem(k);
    }
  },

  exportAll() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        try {
          data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
        } catch {
          data[k.slice(PREFIX.length)] = localStorage.getItem(k);
        }
      }
    }
    return data;
  },

  importAll(data) {
    if (!data || typeof data !== 'object') return false;
    for (const [key, value] of Object.entries(data)) {
      this.save(key, value);
    }
    return true;
  }
};

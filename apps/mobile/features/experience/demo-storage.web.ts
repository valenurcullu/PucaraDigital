import type { DemoStorage } from './demo-persistence';
// Access is deferred until hydration/interaction. Safari private mode or policy may throw.
export const demoStorage: DemoStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: (key) => window.localStorage.removeItem(key),
};

import type { DemoStorage } from './demo-persistence';
// Expo native retains its existing in-memory behavior, without a new dependency.
export const demoStorage: DemoStorage | undefined = undefined;

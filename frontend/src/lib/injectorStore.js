/**
 * HYPER AI — floating injector state (position persisted).
 */
import { createStore } from './createStore';
import { loadJSON, saveJSON } from './storage';

const KEY = 'injector';
const saved = loadJSON(KEY, {});

export const injectorStore = createStore({
  x: typeof saved.x === 'number' ? saved.x : 12,
  y: typeof saved.y === 'number' ? saved.y : 96,
  collapsed: !!saved.collapsed,
});

export function setInjectorState(partial) {
  injectorStore.setState(partial);
  const { x, y, collapsed } = injectorStore.getState();
  saveJSON(KEY, { x, y, collapsed });
}

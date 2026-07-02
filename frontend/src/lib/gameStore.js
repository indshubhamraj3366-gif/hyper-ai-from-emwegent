/**
 * HYPER AI — game session state (persists across tab switches & reloads).
 * The iframe is hosted globally (GameHost) so switching tabs NEVER
 * unmounts or reloads the game.
 */
import { createStore } from './createStore';
import { loadJSON, saveJSON } from './storage';

const KEY = 'game-session';
const saved = loadJSON(KEY, {});

export const gameStore = createStore({
  activeUrl: saved.activeUrl || '',
  loading: false,
});

export function launchGame(url) {
  gameStore.setState({ activeUrl: url, loading: true });
  saveJSON(KEY, { activeUrl: url });
}

export function gameLoaded() {
  gameStore.setState({ loading: false });
}

export function exitGame() {
  gameStore.setState({ activeUrl: '', loading: false });
  saveJSON(KEY, { activeUrl: '' });
}

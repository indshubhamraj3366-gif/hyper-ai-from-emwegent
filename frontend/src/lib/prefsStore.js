/**
 * HYPER AI — user preferences (persisted).
 */
import { createStore } from './createStore';
import { loadJSON, saveJSON } from './storage';

const KEY = 'prefs';
const DEFAULTS = {
  reducedMotion: false,
  batterySaver: false,
  injectorEnabled: false,
  soundEffects: true,
};

const saved = loadJSON(KEY, {});

export const prefsStore = createStore({ ...DEFAULTS, ...(saved || {}) });

export function setPref(key, value) {
  prefsStore.setState({ [key]: value });
  saveJSON(KEY, prefsStore.getState());
}

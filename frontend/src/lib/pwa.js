/**
 * HYPER AI — PWA install prompt handling.
 */
import { createStore } from './createStore';

export const pwaStore = createStore({
  canInstall: false,
  installed: false,
});

let deferredPrompt = null;
let wired = false;

export function initPwa() {
  if (wired) return;
  wired = true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    pwaStore.setState({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    pwaStore.setState({ canInstall: false, installed: true });
  });
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    pwaStore.setState({ installed: true });
  }
}

export async function promptInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => null);
  if (choice && choice.outcome === 'accepted') {
    deferredPrompt = null;
    pwaStore.setState({ canInstall: false, installed: true });
    return true;
  }
  return false;
}

import { useSyncExternalStore } from 'react';

/**
 * "Install the app" state shared by everything that offers it (the phone install card, the More sheet's Get the app row).
 * Chrome / Android fire `beforeinstallprompt` once, early — so it's caught here at module load (this file is imported by
 * PwaPrompts at the app root) and kept for whoever asks later.
 */
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let state = { deferred: null, installed: typeof window !== 'undefined' && isStandalone() };
const subs = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // keep the browser's own mini-bar away; we offer it ourselves
    set({ deferred: e });
  });
  window.addEventListener('appinstalled', () => set({ installed: true, deferred: null }));
}

const subscribe = (f) => {
  subs.add(f);
  return () => subs.delete(f);
};

/** Opens the browser's install dialog (only when `canPrompt`). Resolves 'accepted' | 'dismissed'. */
async function promptInstall() {
  const e = state.deferred;
  if (!e) return 'dismissed';
  e.prompt();
  const { outcome } = await e.userChoice.catch(() => ({ outcome: 'dismissed' }));
  set(outcome === 'accepted' ? { installed: true, deferred: null } : { deferred: null });
  return outcome;
}

/** { installed, canPrompt, ios, promptInstall } */
export function useInstallPrompt() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { installed: s.installed, canPrompt: Boolean(s.deferred), ios: isIos(), promptInstall };
}

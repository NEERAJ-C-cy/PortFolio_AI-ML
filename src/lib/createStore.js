import { useSyncExternalStore } from 'react';

/**
 * Minimal external store (no dependencies). Returns hooks that stay
 * referentially stable, so React only re-renders the components that read a
 * changed value — the WebGL scene never re-renders because of chat state.
 */
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();

  const get = () => state;

  const set = (patch) => {
    const next = typeof patch === 'function' ? patch(state) : patch;
    // Skip notifications when nothing actually changed (cheap shallow compare)
    let changed = false;
    for (const k in next) {
      if (state[k] !== next[k]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  };

  const subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };

  function useStore(selector = (s) => s) {
    return useSyncExternalStore(
      subscribe,
      () => selector(state),
      () => selector(state),
    );
  }

  return { get, set, subscribe, useStore };
}

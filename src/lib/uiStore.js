import { createStore } from './createStore.js';

/* Global UI state that is not worth a context provider: modals + boot state. */
export const uiStore = createStore({
  booted: false,
  modal: null, // { type: 'architecture' | 'animatic', projectId }
});

export function openModal(modal) {
  uiStore.set({ modal });
}
export function closeModal() {
  uiStore.set({ modal: null });
}

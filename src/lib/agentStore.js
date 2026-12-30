import { createStore } from './createStore.js';

/* ----------------------------------------------------------------------------
   Shared state for the 3D AI guide agent. The React UI (mood widget, chat
   drawer) writes here; the WebGL agent reads it every frame without any
   React re-render in between.
   animation: 'idle' | 'wave' | 'talk'
   ------------------------------------------------------------------------- */
export const agentStore = createStore({
  animation: 'idle',
  talking: false,
  mood: null, // mood id from portfolioData.moods or null
  bubble: null, // { id, text }
  drawerOpen: false,
  interacted: false, // becomes true after the first click on the agent
  compact: false, // true once the page is scrolled past the hero (agent shrinks)
  greeted: false, // the intro bubble has been shown at least once
});

let waveTimer = 0;
let bubbleTimer = 0;

export const agentActions = {
  /** Play the one-shot "Wave" animation, then return to idle. */
  wave(duration = 2400) {
    clearTimeout(waveTimer);
    agentStore.set({ animation: 'wave' });
    waveTimer = setTimeout(() => {
      if (agentStore.get().animation === 'wave') agentStore.set({ animation: 'idle' });
    }, duration);
  },

  /** Keep the agent in the "Talk" animation while a reply is being typed. */
  setTalking(value) {
    agentStore.set((s) => {
      if (value) return { talking: true, animation: 'talk' };
      return { talking: false, animation: s.animation === 'talk' ? 'idle' : s.animation };
    });
  },

  setMood(moodId) {
    agentStore.set({ mood: moodId });
  },

  /** Show a speech bubble above the agent for `ttl` ms. */
  say(text, ttl = 6500) {
    const id = (agentStore.get().bubble?.id ?? 0) + 1;
    agentStore.set({ bubble: { id, text } });
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      if (agentStore.get().bubble?.id === id) agentStore.set({ bubble: null });
    }, ttl);
  },

  openDrawer() {
    agentStore.set({ drawerOpen: true, interacted: true, bubble: null });
  },
  closeDrawer() {
    agentStore.set({ drawerOpen: false });
  },
  markInteracted() {
    if (!agentStore.get().interacted) agentStore.set({ interacted: true });
  },

  /** Shrink into the corner once the visitor scrolls past the hero. */
  setCompact(value) {
    if (agentStore.get().compact !== value) agentStore.set({ compact: value });
  },
};

export const useAgentStore = agentStore.useStore;

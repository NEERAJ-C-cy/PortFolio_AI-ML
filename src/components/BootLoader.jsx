import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { uiStore } from '../lib/uiStore.js';
import { agent } from '../data/portfolioData.js';

/** Brief boot screen that hides once the WebGL scene reports its first frame. */
export default function BootLoader() {
  const booted = uiStore.useStore((s) => s.booted);

  // Never trap the visitor behind the loader
  useEffect(() => {
    const id = setTimeout(() => uiStore.set({ booted: true }), 3200);
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence>
      {!booted && (
        <motion.div
          key="boot"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-obsidian"
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          aria-hidden="true"
        >
          <div className="relative px-6 py-4">
            <span className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-neon-cyan" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-neon-cyan" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-neon-cyan" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-neon-cyan" />
            <p className="font-mono text-sm tracking-[0.3em] text-neon-cyan">{agent.name.toUpperCase()}</p>
          </div>
          <div className="mt-6 h-px w-48 overflow-hidden bg-white/10">
            <motion.div
              className="h-full bg-neon-cyan"
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 2.4, ease: 'easeInOut' }}
            />
          </div>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-mist">initialising vision pipeline…</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

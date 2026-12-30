import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X } from 'lucide-react';
import { agent } from '../data/portfolioData.js';
import { agentActions, useAgentStore } from '../lib/agentStore.js';
import { Corners } from './ui/atoms.jsx';

/**
 * DOM layer around the 3D agent: speech bubbles ("NAVI says…"), the first-visit
 * hint and a text fallback button when WebGL is unavailable.
 */
export default function AgentOverlay({ webgl }) {
  const bubble = useAgentStore((s) => s.bubble);
  const compact = useAgentStore((s) => s.compact);
  const interacted = useAgentStore((s) => s.interacted);
  const greeted = useAgentStore((s) => s.greeted);
  const drawerOpen = useAgentStore((s) => s.drawerOpen);

  return (
    <>
      {/* Speech bubble */}
      <AnimatePresence>
        {bubble && !drawerOpen && (
          <motion.div
            key={bubble.id}
            role="status"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`agent-bubble glass max-w-[260px] rounded-xl p-3 pr-8 text-sm leading-relaxed text-frost ${compact ? 'agent-bubble--compact' : ''}`}
          >
            <Corners size={10} width={2} color="#00F0FF" />
            <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-neon-cyan">{agent.name}</p>
            <p>{bubble.text}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => agentActions.say('', 1)}
              className="absolute right-2 top-2 rounded p-1 text-mist hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="agent-bubble-caret" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* First-visit hint (only once the intro bubble has gone) */}
      {greeted && !interacted && !bubble && !drawerOpen && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: [0, 1, 1, 0.55] }}
          transition={{ duration: 2.6, times: [0, 0.2, 0.6, 1], repeat: Infinity, repeatDelay: 1.2 }}
          className={`agent-hint ${compact ? 'agent-hint--compact' : ''}`}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neon-cyan text-obsidian">
            <MessageSquare className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[11px] text-neon-cyan">{agent.hint}</span>
        </motion.div>
      )}

      {/* Text fallback when WebGL is unavailable */}
      {!webgl && !drawerOpen && (
        <button
          type="button"
          onClick={() => agentActions.openDrawer()}
          className="glass fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-frost"
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-neon-cyan" />
          Ask {agent.name}
        </button>
      )}
    </>
  );
}

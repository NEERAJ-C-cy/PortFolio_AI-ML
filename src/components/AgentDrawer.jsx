import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Sparkles, X } from 'lucide-react';
import { chat, moods, agent, profile } from '../data/portfolioData.js';
import { agentActions, useAgentStore } from '../lib/agentStore.js';
import { answerQuestion, typingDuration } from '../lib/agentBrain.js';
import { sceneState } from '../lib/sceneState.js';
import { Corners } from './ui/atoms.jsx';

/* ============================================================================
   "ASK NEERAJ'S AI AGENT" — a terminal-style drawer. Preset recruiter prompts
   (or free text) are answered on-device by agentBrain.js; while an answer is
   being typed the 3D agent plays its Talk animation.
   ========================================================================== */

/** Minimal rich text: **bold**, `code`, line breaks. */
function Rich({ text }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, li) => {
        const bullet = line.startsWith('• ');
        const parts = line.replace(/^• /, '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
        return (
          <span key={li} className={`block ${bullet ? 'pl-4 relative' : ''}`}>
            {bullet && <span className="absolute left-1.5 top-[0.6em] h-1 w-1 rounded-full bg-neon-cyan" />}
            {parts.map((p, pi) =>
              p.startsWith('**') ? (
                <strong key={pi} className="font-semibold text-white">
                  {p.slice(2, -2)}
                </strong>
              ) : p.startsWith('`') ? (
                <code key={pi} className="rounded bg-white/8 px-1 py-0.5 font-mono text-[0.85em] text-neon-cyan">
                  {p.slice(1, -1)}
                </code>
              ) : (
                <span key={pi}>{p}</span>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}

export default function AgentDrawer() {
  const open = useAgentStore((s) => s.drawerOpen);
  const [messages, setMessages] = useState(() => [{ id: 0, role: 'agent', text: chat.intro }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(0);

  // Body scroll lock, escape key and focus management
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') agentActions.closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 350);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open]);

  // Auto-scroll on new content
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  const ask = useCallback(
    (raw) => {
      const q = raw.trim();
      if (!q || typing) return;
      setMessages((m) => [...m, { id: m.length, role: 'user', text: q }]);
      setInput('');
      setTyping(true);
      agentActions.setTalking(true);

      const { text, action } = answerQuestion(q);
      const dur = typingDuration(text);
      const id = Date.now();
      const started = performance.now();
      let shown = 0;
      setMessages((m) => [...m, { id, role: 'agent', text: '' }]);

      // Typewriter reveal (~30 updates/sec) while the agent "talks"
      timerRef.current = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - started) / dur);
        const eased = 1 - Math.pow(1 - k, 2);
        const n = Math.floor(text.length * eased);
        if (n !== shown) {
          shown = n;
          setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, text: text.slice(0, n) } : msg)));
        }
        if (k >= 1) {
          clearInterval(timerRef.current);
          setTyping(false);
          agentActions.setTalking(false);
          if (action?.type === 'mood') {
            const mood = moods.find((mm) => mm.id === action.moodId);
            if (mood) {
              agentActions.setMood(mood.id);
              sceneState.moodColorTarget.set(mood.color);
              sceneState.moodBurst = 1;
            }
          }
        }
      }, 32);
    },
    [typing],
  );

  useEffect(() => () => clearInterval(timerRef.current), []);

  const onSubmit = (e) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 flex justify-end bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) agentActions.closeDrawer();
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Ask Neeraj's AI agent"
        >
          <motion.aside
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="glass-strong relative flex h-full w-full max-w-md flex-col border-l border-neon-cyan/15 md:my-4 md:mr-4 md:h-[calc(100%-2rem)] md:rounded-2xl"
          >
            <Corners size={14} width={2} color="#00F0FF" />
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-neon-cyan/40 bg-neon-cyan/10 font-mono text-xs font-bold text-neon-cyan">
                  {agent.name.slice(0, 2)}
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Ask {agent.name} — Neeraj&apos;s AI agent</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-mist">
                    on-device · résumé knowledge base · {profile.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => agentActions.closeDrawer()}
                aria-label="Close chat"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-mist transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={listRef} className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-br-sm bg-neon-cyan/15 text-frost border border-neon-cyan/25'
                        : 'rounded-bl-sm border border-white/8 bg-ink-900/80 text-frost/90'
                    }`}
                  >
                    {m.role === 'agent' && (
                      <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-neon-cyan">
                        <Sparkles className="h-3 w-3" /> {agent.name}
                      </p>
                    )}
                    <Rich text={m.text || '…'} />
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-1 pl-1" aria-label="Agent is typing">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 animate-typing rounded-full bg-neon-cyan"
                      style={{ animationDelay: `${i * 0.18}s` }}
                    />
                  ))}
                </div>
              )}

              {/* Presets */}
              <div className="pt-2">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-mist">Recruiter quick prompts</p>
                <div className="flex flex-wrap gap-2">
                  {chat.presets.map((p) => (
                    <button
                      key={p}
                      type="button"
                      disabled={typing}
                      onClick={() => ask(p)}
                      className="rounded-full border border-neon-violet/40 bg-neon-violet/10 px-3 py-1.5 text-xs text-frost transition-colors hover:bg-neon-violet/20 disabled:opacity-50"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Input */}
            <form onSubmit={onSubmit} className="border-t border-white/8 p-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-ink-900/80 px-3 py-2 focus-within:border-neon-cyan/50">
                <span className="font-mono text-sm text-neon-cyan" aria-hidden="true">
                  &gt;_
                </span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={chat.placeholder}
                  aria-label="Message"
                  className="flex-1 bg-transparent text-sm text-frost placeholder:text-mist/60 focus:outline-none"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Send"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon-cyan text-obsidian transition-transform hover:scale-105 disabled:opacity-40"
                >
                  <CornerDownLeft className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center font-mono text-[10px] text-mist/70">
                Answers are generated locally from portfolioData.js — nothing leaves your browser.
              </p>
            </form>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

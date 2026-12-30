import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bug, Focus, Moon, Music2, RotateCcw, Timer } from 'lucide-react';
import { moods, agent } from '../data/portfolioData.js';
import { agentActions } from '../lib/agentStore.js';
import { sceneState } from '../lib/sceneState.js';
import TiltCard from './ui/TiltCard.jsx';
import { Corners } from './ui/atoms.jsx';

const ICONS = { focus: Focus, bug: Bug, timer: Timer, moon: Moon };

/** Deterministic "pick of the day" so the suggestion feels alive but stable. */
function pickOfDay(mood, salt = 0) {
  const day = Math.floor(Date.now() / 86400000);
  let h = 0;
  const s = mood.id + day;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return (h + salt) % mood.tracks.length;
}

export default function MoodWidget({ className = '' }) {
  const [moodId, setMoodId] = useState(null);
  const [salt, setSalt] = useState(0);
  const mood = moods.find((m) => m.id === moodId) || null;
  const trackIdx = useMemo(() => (mood ? pickOfDay(mood, salt) : 0), [mood, salt]);
  const track = mood ? mood.tracks[trackIdx] : null;

  const choose = (m) => {
    setMoodId(m.id);
    setSalt(0);
    agentActions.setMood(m.id);
    agentActions.wave(2000);
    agentActions.say(m.agentLine, 7000);
    sceneState.moodColorTarget.set(m.color);
    sceneState.moodBurst = 1;
  };

  return (
    <TiltCard
      className={`w-full max-w-sm rounded-2xl p-5 ${className}`}
      style={{ background: 'rgba(9, 13, 23, 0.9)', border: '1px solid rgba(0,240,255,0.14)', boxShadow: '0 30px 70px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)' }}
      maxTilt={5}
      glareColor={mood ? hexToRgb(mood.color) : '0,240,255'}
    >
      <Corners size={14} width={2} color={mood?.color ?? '#00F0FF'} />
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-neon-violet/15 text-neon-violet">
            <Music2 className="h-4 w-4" />
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">AI Mood &amp; Song Recommender</p>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-neon-violet">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-violet" />
          {agent.name}
        </span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-white">What&apos;s your coding vibe?</h3>
      <p className="mt-1 text-sm text-mist">Pick one — {agent.name} reacts and queues a track.</p>

      {/* Vibe grid */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {moods.map((m) => {
          const Icon = ICONS[m.icon] ?? Music2;
          const on = m.id === moodId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => choose(m)}
              aria-pressed={on}
              className="group relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 min-h-[52px]"
              style={{
                borderColor: on ? m.color : 'rgba(255,255,255,0.08)',
                background: on ? `${m.color}1f` : 'rgba(255,255,255,0.02)',
                boxShadow: on ? `0 0 0 1px ${m.color}55, 0 8px 30px -10px ${m.color}aa` : 'none',
              }}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
                style={{ background: `${m.color}22`, color: m.color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium leading-tight text-white">{m.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Result */}
      <div className="mt-4 min-h-[132px]">
        <AnimatePresence mode="wait">
          {mood ? (
            <motion.div
              key={mood.id + salt}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="rounded-xl border p-4"
              style={{ borderColor: `${mood.color}55`, background: `linear-gradient(135deg, ${mood.color}1a, rgba(255,255,255,0.02))` }}
            >
              <p className="text-sm italic text-frost/90">&ldquo;{mood.agentLine}&rdquo;</p>
              <p className="mt-1.5 text-xs" style={{ color: mood.color }}>{mood.tagline}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-white">{track.title}</p>
                  <p className="truncate text-sm text-mist">{track.artist}</p>
                </div>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(track.youtube)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-obsidian transition-transform hover:scale-105"
                  style={{ background: mood.color }}
                >
                  Search on YouTube
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: mood.color }}>
                  {agent.name}'s pick · {mood.label}
                </span>
                <button
                  type="button"
                  onClick={() => setSalt((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-[11px] text-mist transition-colors hover:border-white/30 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Another track
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-[132px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 text-center"
            >
              <Music2 className="h-5 w-5 text-mist" />
              <p className="mt-2 text-sm text-mist">No vibe selected yet.</p>
              <p className="text-xs text-mist/70">Deep Focus, debugging, exam sprint or late night?</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TiltCard>
  );
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

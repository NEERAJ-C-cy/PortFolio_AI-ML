import { motion } from 'framer-motion';
import {
  Activity,
  Braces,
  Brain,
  Camera,
  ClipboardList,
  Cloud,
  Crosshair,
  Database,
  Flag,
  Hash,
  Monitor,
  Route,
  ScanFace,
  ScanLine,
  Search,
  Shapes,
  ShieldCheck,
  Upload,
  Boxes,
} from 'lucide-react';
import ModalShell from './ModalShell.jsx';

const ICONS = {
  upload: Upload,
  hash: Hash,
  database: Database,
  scan: ScanLine,
  shield: ShieldCheck,
  flag: Flag,
  camera: Camera,
  target: Crosshair,
  face: ScanFace,
  shape: Shapes,
  monitor: Monitor,
  vector: Boxes,
  search: Search,
  brain: Brain,
  cloud: Cloud,
  form: ClipboardList,
  api: Braces,
  route: Route,
  activity: Activity,
};

/** Animated architecture diagram: steps light up as a data packet travels down the beam. */
export default function FlowModal({ project, onClose }) {
  const steps = project.architecture ?? [];
  return (
    <ModalShell
      eyebrow={`architecture · /${project.index}`}
      title={project.title}
      subtitle={`${project.tagline} · ${project.stack.join(' · ')}`}
      accent={project.accent}
      onClose={onClose}
    >
      <div className="relative mx-auto max-w-3xl">
        {/* beam + travelling packet */}
        <div
          className="absolute bottom-8 left-[27px] top-8 w-px"
          style={{ background: `linear-gradient(180deg, ${project.accent}, #A855F7 55%, #F59E0B)` }}
        />
        <span
          className="absolute left-[23px] h-2 w-2 animate-travel rounded-full"
          style={{ background: project.accent, boxShadow: `0 0 14px ${project.accent}` }}
        />
        <ol className="space-y-3">
          {steps.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Activity;
            return (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + i * 0.11, duration: 0.35 }}
                className="relative flex items-stretch gap-4"
              >
                <span
                  className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border bg-ink-900"
                  style={{ borderColor: `${project.accent}88`, color: project.accent, boxShadow: `0 0 24px -8px ${project.accent}` }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="flex flex-1 items-center justify-between gap-4 rounded-xl border border-white/8 bg-ink-900/70 px-4 py-3">
                  <div>
                    <h4 className="text-sm font-semibold text-white">{s.title}</h4>
                    <p className="text-xs text-mist">{s.sub}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-mist/70">
                    {String(i + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ol>
        {project.links?.live?.url && (
          <a
            href={project.links.live.url}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-6 inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-obsidian"
            style={{ background: project.accent }}
          >
            Open the live build ↗
          </a>
        )}
      </div>
    </ModalShell>
  );
}

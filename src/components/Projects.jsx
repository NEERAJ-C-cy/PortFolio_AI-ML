import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Info, Trophy, Workflow } from 'lucide-react';
import { projects } from '../data/portfolioData.js';
import { openModal } from '../lib/uiStore.js';
import SectionHeading from './ui/SectionHeading.jsx';
import TiltCard from './ui/TiltCard.jsx';
import { Corners, GitHubIcon, Tag } from './ui/atoms.jsx';

/* ───────────────────────────── Project glyphs ──────────────────────────── */
function Glyph({ kind, color }) {
  const common = { className: 'h-14 w-14 shrink-0', viewBox: '0 0 64 64', 'aria-hidden': true };
  switch (kind) {
    case 'hash':
      return (
        <svg {...common}>
          {[0, 1, 2, 3].flatMap((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={6 + c * 14}
                y={6 + r * 14}
                width="11"
                height="11"
                rx="2"
                fill={color}
                style={{ opacity: (r * 7 + c * 3) % 5 < 2 ? 0.9 : 0.18, animation: `blink ${(1.6 + ((r + c) % 4) * 0.4).toFixed(1)}s ease-in-out infinite`, animationDelay: `${(r * 0.2 + c * 0.1).toFixed(1)}s` }}
              />
            )),
          )}
        </svg>
      );
    case 'face':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="2">
          <circle cx="32" cy="32" r="14" strokeOpacity="0.8" />
          <circle cx="27" cy="29" r="1.6" fill={color} />
          <circle cx="37" cy="29" r="1.6" fill={color} />
          <path d="M27 37q5 4 10 0" />
          <g style={{ animation: 'lock 3.6s ease-in-out infinite' }}>
            <path d="M12 20V12h8M44 12h8v8M52 44v8h-8M20 52h-8v-8" strokeWidth="2.5" />
          </g>
        </svg>
      );
    case 'graph':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="1.5">
          <path id="rag-e1" d="M12 40 L32 16 L52 40 L32 52 Z" strokeOpacity="0.5" />
          <path d="M12 40 L52 40" strokeOpacity="0.4" />
          {[[12, 40], [32, 16], [52, 40], [32, 52]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill={color} />
          ))}
          <circle r="2.6" fill="#fff" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
            <animateMotion dur="3.2s" repeatCount="indefinite" path="M12 40 L32 16 L52 40 L32 52 Z" />
          </circle>
        </svg>
      );
    case 'film':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="20" width="48" height="34" rx="4" strokeOpacity="0.8" />
          <path d="M8 30h48M20 20l-6 10M34 20l-6 10M48 20l-6 10" />
          <path d="M30 36l10 6-10 6z" fill={color} stroke="none" style={{ animation: 'blink 1.8s ease-in-out infinite' }} />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 54s-20-12-20-27a11 11 0 0 1 20-6 11 11 0 0 1 20 6c0 15-20 27-20 27z" strokeOpacity="0.8" />
          <path d="M18 36h8l4-9 6 14 4-5h8" strokeDasharray="60" style={{ animation: 'flow 1.6s linear infinite' }} />
        </svg>
      );
    case 'pulse':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 34h12l5-14 8 26 7-20 4 8h20" strokeDasharray="120" style={{ animation: 'flow 1.6s linear infinite' }} />
        </svg>
      );
    case 'route':
      return (
        <svg {...common} fill="none" stroke={color} strokeWidth="1.5">
          <path d="M10 52 L32 30 L54 52 M32 30 L32 10" strokeOpacity="0.55" strokeDasharray="3 3" />
          <circle cx="10" cy="52" r="4" fill={color} />
          <circle cx="54" cy="52" r="4" fill={color} />
          <circle cx="32" cy="10" r="4" fill="#A855F7" />
          <circle cx="32" cy="30" r="3" fill="#06080F" stroke={color} />
          <circle r="2.6" fill="#fff" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
            <animateMotion dur="2.6s" repeatCount="indefinite" path="M32 10 L32 30 L10 52 M32 30 L54 52" />
          </circle>
        </svg>
      );
    default:
      return null;
  }
}

/* ───────────────────────────── Buttons ─────────────────────────────────── */
function Btn({ href, onClick, variant = 'ghost', icon, children, accent = '#00F0FF', pending, title }) {
  const base =
    'inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-all duration-200';
  const variants = {
    primary: 'text-obsidian hover:scale-[1.03] active:scale-[0.98]',
    ghost: 'border border-white/12 text-frost hover:border-white/35 hover:text-white hover:bg-white/5',
    violet: 'border border-neon-violet/50 bg-neon-violet/10 text-frost hover:bg-neon-violet/20',
    pending:
      'cursor-not-allowed border border-dashed border-white/15 text-mist/80 hover:border-white/25 hover:text-mist',
  };
  const style = variant === 'primary' ? { background: accent } : undefined;
  const cls = `${base} ${variants[variant]} ${pending ? 'cursor-not-allowed' : ''}`;
  if (href)
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={cls} style={style}>
        {icon}
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cls} style={style} title={title} aria-disabled={pending || undefined}>
      {icon}
      {children}
    </button>
  );
}

/* ───────────────────────────── Card ────────────────────────────────────── */
function ProjectCard({ project, featured }) {
  const { links } = project;
  return (
    <TiltCard
      className="glass h-full rounded-2xl p-5 sm:p-6"
      maxTilt={featured ? 5 : 7}
      glareColor={hexToRgb(project.accent)}
    >
      <Corners size={14} width={2} color={project.accent} />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-mist">
            <span style={{ color: project.accent }}>/{project.index}</span>
            {project.period && <span>{project.period}</span>}
            {project.live && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE
              </span>
            )}
          </div>
          <h3 className="mt-2 text-xl font-semibold leading-snug text-white">{project.title}</h3>
          <p className="mt-1 text-sm text-mist">{project.tagline}</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-ink-900/70 p-2">
          <Glyph kind={project.glyph} color={project.accent} />
        </div>
      </div>

      {project.award && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-md border border-neon-gold/40 bg-neon-gold/10 px-3 py-1.5 text-xs font-medium text-neon-gold">
          <Trophy className="h-3.5 w-3.5" />
          {project.award}
        </div>
      )}

      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-frost/85">
        {project.details.map((d) => (
          <li key={d} className="flex gap-2.5">
            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full" style={{ background: project.accent }} />
            <span>{d}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.stack.map((s) => (
          <Tag key={s} color={project.accent}>
            {s}
          </Tag>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {links.live &&
          (links.live.url ? (
            <Btn href={links.live.url} variant="primary" accent={project.accent} icon={<ExternalLink className="h-3.5 w-3.5" />}>
              {links.live.label}
            </Btn>
          ) : (
            <Btn variant="pending" pending icon={<Info className="h-3.5 w-3.5" />} title="Paste the deployed URL in src/data/portfolioData.js">
              {links.live.label} <span className="opacity-70">· link pending</span>
            </Btn>
          ))}
        {links.video &&
          (links.video.url ? (
            <Btn href={links.video.url} variant="primary" accent={project.accent} icon={<ExternalLink className="h-3.5 w-3.5" />}>
              {links.video.label} <ArrowUpRight className="h-3.5 w-3.5" />
            </Btn>
          ) : (
            <Btn variant="primary" accent={project.accent} icon={<ExternalLink className="h-3.5 w-3.5" />} onClick={() => openModal({ type: 'animatic', projectId: project.id })}>
              {links.video.label}
            </Btn>
          ))}
        {links.github?.url && (
          <Btn href={links.github.url} icon={<GitHubIcon className="h-3.5 w-3.5" />}>
            {links.github.label}
          </Btn>
        )}
        {links.architecture && (
          <Btn variant="violet" icon={<Workflow className="h-3.5 w-3.5" />} onClick={() => openModal({ type: 'architecture', projectId: project.id })}>
            Architecture
          </Btn>
        )}
      </div>
    </TiltCard>
  );
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

/* ───────────────────────────── Section ─────────────────────────────────── */
export default function Projects() {
  const reduce = useReducedMotion();
  const [first, ...rest] = projects;
  const reveal = (i) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-60px' },
          transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section id="projects" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="03"
          eyebrow="featured projects"
          title="Builds that see, retrieve and predict"
          description="Real-time computer vision, media forensics, retrieval-augmented generation, recommendation systems and four live deployments — each with its architecture one click away."
          accent="#A855F7"
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div className="lg:col-span-2" {...reveal(0)}>
            <ProjectCard project={first} featured />
          </motion.div>
          {rest.map((p, i) => (
            <motion.div key={p.id} {...reveal(i + 1)}>
              <ProjectCard project={p} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

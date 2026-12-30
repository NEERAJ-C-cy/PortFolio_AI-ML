import { lazy, Suspense, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Brain, Code, Database, Layers, RotateCcw } from 'lucide-react';
import { skillClusters } from '../data/portfolioData.js';
import { useInView } from '../hooks/index.js';
// WebGL orbit is code-split together with the rest of the three.js layer
const TechOrbit = lazy(() => import('../three/TechOrbit.jsx'));
import SectionHeading from './ui/SectionHeading.jsx';

const CLUSTER_ICONS = { languages: Code, 'ai-ml-cv': Brain, frameworks: Layers, 'api-cloud': Database };

export default function TechStack({ webgl = true }) {
  const orbitRef = useRef(null);
  const inView = useInView(orbitRef, { rootMargin: '120px' });
  const [active, setActive] = useState(null); // cluster index | null (all)
  const [hovered, setHovered] = useState(null); // { cluster, index } | null
  const [hoverCluster, setHoverCluster] = useState(null); // card hover → soft-highlight a ring
  const reduce = useReducedMotion();

  const hoveredSkill =
    hovered != null ? { name: skillClusters[hovered.cluster].skills[hovered.index], label: skillClusters[hovered.cluster].label } : null;
  const visible = active === null ? skillClusters : skillClusters.filter((_, i) => i === active);
  const total = skillClusters.reduce((n, c) => n + c.skills.length, 0);

  return (
    <section id="skills" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="02"
          eyebrow="tech stack"
          title="Interactive 3D Tech Stack Orbit"
          description={`Four rings, ${total} skills. Drag to rotate the orbit, hover a node to identify it, or pick a cluster to filter the cards.`}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Orbit */}
          <motion.div
            ref={orbitRef}
            className="relative h-[360px] overflow-hidden rounded-2xl border border-white/5 bg-ink-900/50 sm:h-[460px] lg:col-span-3 lg:h-[520px]"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7 }}
          >
            {webgl ? (
            <Suspense fallback={null}>
              <TechOrbit
                active={active ?? hoverCluster}
                hovered={hovered}
                onHover={setHovered}
                onSelect={(ci) => setActive(ci)}
                inView={inView}
              />
            </Suspense>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <div className="grid-bg absolute inset-0" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan">
                  <Brain className="h-6 w-6" />
                </span>
                <p className="relative text-sm text-mist">
                  3D orbit needs WebGL. The full skill list is right here in the cards →
                </p>
              </div>
            )}
            {/* HUD */}
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-mist">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-cyan" />
              {hoveredSkill ? (
                <span>
                  <span className="text-white">{hoveredSkill.name}</span>
                  <span className="mx-1.5 text-mist/60">·</span>
                  <span style={{ color: skillClusters[hovered.cluster].color }}>{hoveredSkill.label}</span>
                </span>
              ) : (
                <span>hover a node · drag to rotate</span>
              )}
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-wider text-mist/70">
              ny.skill_orbit · {total} nodes · {skillClusters.length} rings
            </div>
          </motion.div>

          {/* Cluster filter + cards */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter skills by cluster">
              <FilterChip on={active === null} color="#E6EAF2" onClick={() => setActive(null)}>
                All
              </FilterChip>
              {skillClusters.map((c, i) => (
                <FilterChip key={c.id} on={active === i} color={c.color} onClick={() => setActive(active === i ? null : i)}>
                  {c.label}
                </FilterChip>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((c, idx) => {
                  const Icon = CLUSTER_ICONS[c.id] ?? Code;
                  const ci = skillClusters.indexOf(c);
                  return (
                    <motion.div
                      key={c.id}
                      layout
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="rounded-2xl border bg-ink-900/60 p-4"
                      style={{ borderColor: `${c.color}33` }}
                      onMouseEnter={() => setHoverCluster(ci)}
                      onMouseLeave={() => setHoverCluster(null)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${c.color}1f`, color: c.color }}>
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-white">{c.label}</h3>
                          <p className="text-xs text-mist">{c.skills.length} skills</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActive(ci)}
                          className="rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-mist transition-colors hover:border-white/30 hover:text-white"
                        >
                          focus
                        </button>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-mist">{c.blurb}</p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {c.skills.map((s) => {
                          const isHovered = hovered && hovered.cluster === ci && c.skills[hovered.index] === s;
                          return (
                            <li
                              key={s}
                              className="rounded-md border px-2 py-1 text-xs transition-all duration-200"
                              style={{
                                borderColor: isHovered ? c.color : 'rgba(255,255,255,0.08)',
                                color: isHovered ? '#fff' : '#c9d1e0',
                                background: isHovered ? `${c.color}2a` : 'rgba(255,255,255,0.02)',
                                boxShadow: isHovered ? `0 0 18px -4px ${c.color}` : 'none',
                              }}
                            >
                              {s}
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {active !== null && (
              <button
                type="button"
                onClick={() => setActive(null)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-xs text-mist transition-colors hover:border-white/30 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Show all clusters
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FilterChip({ on, color, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200"
      style={{
        borderColor: on ? color : 'rgba(255,255,255,0.1)',
        color: on ? '#fff' : '#8b94a7',
        background: on ? `${color}26` : 'rgba(255,255,255,0.02)',
        boxShadow: on ? `0 0 0 1px ${color}66` : 'none',
      }}
    >
      {children}
    </button>
  );
}

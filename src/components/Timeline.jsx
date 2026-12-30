import { motion, useReducedMotion } from 'framer-motion';
import { Activity, BadgeCheck, Briefcase, GraduationCap, Trophy } from 'lucide-react';
import { timeline } from '../data/portfolioData.js';
import SectionHeading from './ui/SectionHeading.jsx';
import TiltCard from './ui/TiltCard.jsx';
import { Corners } from './ui/atoms.jsx';

const KIND = {
  status: { color: '#34D399', icon: Activity, label: 'status' },
  work: { color: '#A855F7', icon: Briefcase, label: 'experience' },
  education: { color: '#00F0FF', icon: GraduationCap, label: 'education' },
  cert: { color: '#00F0FF', icon: BadgeCheck, label: 'certification' },
  award: { color: '#F59E0B', icon: Trophy, label: 'achievement' },
};

export default function Timeline() {
  const reduce = useReducedMotion();
  return (
    <section id="journey" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="04"
          eyebrow="experience · education · achievements"
          title="The journey so far"
          description="An SDE internship at QuantNexa AI, a Python internship at QSkill, a B.Tech in CSE, a Tata Group certification and three competition results — plotted as glowing timeline nodes."
          accent="#F59E0B"
        />

        <div className="relative mx-auto max-w-4xl">
          {/* beam */}
          <div className="absolute bottom-6 left-[23px] top-6 w-px bg-gradient-to-b from-emerald-400/60 via-neon-cyan/40 to-neon-gold/60 md:left-1/2" />
          {/* travelling pulse */}
          <span className="absolute left-[20px] top-6 h-3 w-1.5 animate-travel rounded-full bg-neon-cyan shadow-[0_0_12px_#00F0FF] md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />

          <ol className="space-y-8 md:space-y-12">
            {timeline.map((t, i) => {
              const k = KIND[t.kind] ?? KIND.status;
              const Icon = k.icon;
              const left = i % 2 === 0;
              const isAward = t.kind === 'award';
              return (
                <motion.li
                  key={t.id}
                  className="relative md:grid md:grid-cols-2 md:gap-16"
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* node */}
                  <span
                    className={`absolute left-[23px] top-8 z-10 -translate-x-1/2 md:left-1/2 ${isAward ? '' : ''}`}
                    aria-hidden="true"
                  >
                    <span
                      className={`relative flex ${isAward ? 'h-12 w-12' : 'h-10 w-10'} items-center justify-center rounded-full border-2 bg-obsidian ${isAward ? 'animate-pulse-dot' : ''}`}
                      style={{ borderColor: k.color, color: k.color, boxShadow: `0 0 22px -4px ${k.color}` }}
                    >
                      <Icon className={isAward ? 'h-5 w-5' : 'h-4 w-4'} />
                    </span>
                  </span>

                  <div className={`ml-14 md:ml-0 ${left ? 'md:col-start-1 md:pr-4' : 'md:col-start-2 md:pl-4'}`}>
                    <TiltCard
                      className="glass rounded-2xl p-5 sm:p-6"
                      maxTilt={4}
                      glareColor={hexToRgb(k.color)}
                      style={{ transformPerspective: 900 }}
                    >
                      <Corners size={12} width={2} color={k.color} />
                      <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-wider ${left ? 'md:justify-end' : ''}`}>
                        <span style={{ color: k.color }}>{k.label}</span>
                        <span className="text-mist/60">·</span>
                        <span className="text-mist">{t.period}</span>
                      </div>
                      <h3 className={`mt-2 text-lg font-semibold leading-snug text-white ${left ? 'md:text-right' : ''}`}>{t.title}</h3>
                      <p className={`text-sm text-mist ${left ? 'md:text-right' : ''}`}>
                        {t.link ? (
                          <a href={t.link} target="_blank" rel="noreferrer noopener" className="text-neon-cyan underline-offset-4 hover:underline">
                            {t.org}
                          </a>
                        ) : (
                          t.org
                        )}
                      </p>
                      <ul className={`mt-3 space-y-2 text-sm leading-relaxed text-frost/85 ${left ? 'md:text-right' : ''}`}>
                        {t.bullets.map((b) => (
                          <li key={b} className={`flex gap-2.5 ${left ? 'md:flex-row-reverse' : ''}`}>
                            <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full" style={{ background: k.color }} />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </TiltCard>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

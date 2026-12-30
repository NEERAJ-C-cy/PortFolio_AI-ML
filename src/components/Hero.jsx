import { useEffect, useRef } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowRight, Download, Mail, Sparkles } from 'lucide-react';
import { profile, agent } from '../data/portfolioData.js';
import { agentActions } from '../lib/agentStore.js';
import { sceneState } from '../lib/sceneState.js';
import MoodWidget from './MoodWidget.jsx';
import Portrait from './ui/Portrait.jsx';
import { Corners, GitHubIcon, LinkedInIcon } from './ui/atoms.jsx';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.35 } },
};
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
};

function resolveUrl(url) {
  try {
    return new URL(url, document.baseURI).href;
  } catch {
    return url;
  }
}

/** Live CV-style HUD in the corner of the hero (fps read from the render loop). */
function HeroHud({ particles }) {
  const fpsRef = useRef(null);
  useEffect(() => {
    const id = setInterval(() => {
      if (fpsRef.current) fpsRef.current.textContent = String(sceneState.perf.fps);
    }, 500);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      className="pointer-events-none absolute bottom-6 left-4 hidden font-mono text-[11px] uppercase tracking-wider text-mist sm:block lg:left-8"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
        live render · <span ref={fpsRef} className="text-neon-cyan">--</span> fps
      </div>
      <div className="mt-1">
        nodes 33 · edges 84 · particles {particles} · detections 5
      </div>
    </div>
  );
}

export default function Hero({ tier, webgl = true }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // Feed scroll progress to the WebGL scene + shrink the agent after the hero
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    sceneState.scroll = v;
    agentActions.setCompact(v > 0.6);
  });
  useEffect(() => {
    sceneState.reduced = Boolean(reduce);
  }, [reduce]);

  return (
    <section id="home" ref={ref} className="relative flex min-h-[100svh] items-center pb-28 pt-28 md:pb-32">
      {/* readability scrim over the 3D backdrop (vertical on phones, from the left on desktop) */}
      <div className="hero-scrim pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Copy */}
        <motion.div
          className="lg:col-span-7"
          variants={reduce ? undefined : container}
          initial={reduce ? false : 'hidden'}
          animate="show"
        >
          {/* Portrait + identity: the vision system "detects" the owner of the page */}
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
            <motion.div variants={item} className="mt-3 sm:mt-0">
              <Portrait size={112} className="sm:hidden" />
              <Portrait size={156} className="hidden sm:block" />
            </motion.div>
            <div className="min-w-0">
          <motion.p variants={item} className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-neon-cyan sm:text-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-neon-cyan shadow-[0_0_12px_#00F0FF]" />
            vision.system online — profile detected
          </motion.p>

          <motion.div variants={item} className="relative mt-7 inline-block px-4 py-3 sm:px-5 sm:py-4">
            <Corners animate size={22} width={2} color="#00F0FF" />
            <span className="absolute -top-3 left-4 rounded-sm bg-obsidian/80 px-1.5 py-0.5 font-mono text-[11px] text-neon-cyan">
              name: 0.99
            </span>
            <h1 className="text-gradient text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              {profile.name}
            </h1>
          </motion.div>

          <motion.h2
            variants={item}
            className="glow-text-violet mt-5 text-lg font-medium tracking-wide text-neon-violet sm:text-2xl lg:text-[1.7rem]"
          >
            {profile.title}
          </motion.h2>
            </div>
          </div>

          <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-mist sm:text-lg">
            {profile.summary}
          </motion.p>

          <motion.div variants={item} className="mt-6">
            <span className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-medium leading-snug text-emerald-300 sm:rounded-full sm:text-sm">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
              <span className="min-w-0">{profile.status}</span>
            </span>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex h-11 items-center gap-2 rounded-md bg-neon-cyan px-5 text-sm font-semibold text-obsidian transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              View Projects
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <button
              type="button"
              onClick={() => agentActions.openDrawer()}
              className="inline-flex h-11 items-center gap-2 rounded-md border border-neon-violet/50 bg-neon-violet/10 px-5 text-sm font-semibold text-frost transition-colors hover:bg-neon-violet/20"
            >
              <Sparkles className="h-4 w-4 text-neon-violet" />
              Ask {agent.name}, my AI agent
            </button>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-2">
            <SocialLink href={profile.github} label="GitHub">
              <GitHubIcon className="h-4.5 w-4.5" />
            </SocialLink>
            <SocialLink href={profile.linkedin} label="LinkedIn">
              <LinkedInIcon className="h-4.5 w-4.5" />
            </SocialLink>
            <SocialLink href={`mailto:${profile.email}`} label="Email">
              <Mail className="h-4.5 w-4.5" />
            </SocialLink>
            <a
              href={resolveUrl(profile.resumeUrl)}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-white/10 px-3.5 text-sm text-frost transition-colors hover:border-neon-cyan/40 hover:text-white"
            >
              <Download className="h-4 w-4" />
              {profile.resumeLabel}
            </a>
            <a
              href={profile.phoneHref}
              className="inline-flex h-10 items-center rounded-md border border-white/10 px-3.5 font-mono text-sm text-frost transition-colors hover:border-neon-cyan/40 hover:text-white"
            >
              {profile.phone}
            </a>
          </motion.div>
        </motion.div>

        {/* Mood & Song Recommender HUD (in-flow on mobile, bottom-right of hero on desktop) */}
        <motion.div
          className="lg:col-span-5 lg:self-start lg:justify-self-end lg:mt-6"
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <MoodWidget />
        </motion.div>
      </div>

      {webgl && <HeroHud particles={tier.particles} />}

      {/* Scroll cue */}
      <motion.div
        className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-mist">scroll to explore</span>
        <span className="relative h-9 w-px overflow-hidden bg-white/10">
          <motion.span
            className="absolute left-0 top-0 h-3 w-px bg-neon-cyan"
            animate={reduce ? undefined : { y: [0, 24, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.div>
    </section>
  );
}

function SocialLink({ href, label, children }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-mist transition-colors hover:border-neon-cyan/40 hover:text-neon-cyan"
    >
      {children}
    </a>
  );
}

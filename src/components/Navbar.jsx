import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, MessageSquare, Sparkles, X } from 'lucide-react';
import { navLinks, profile } from '../data/portfolioData.js';
import { agentActions, useAgentStore } from '../lib/agentStore.js';
import { GitHubIcon, LinkedInIcon, Corners } from './ui/atoms.jsx';

function resolveUrl(url) {
  try {
    return new URL(url, document.baseURI).href;
  } catch {
    return url;
  }
}

export default function Navbar() {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerOpen = useAgentStore((s) => s.drawerOpen);

  // Active section highlighting
  useEffect(() => {
    const sections = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  // Glass background after scrolling + collapse the mobile menu
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { href: profile.github, label: 'GitHub', icon: <GitHubIcon className="h-4 w-4" /> },
    { href: profile.linkedin, label: 'LinkedIn', icon: <LinkedInIcon className="h-4 w-4" /> },
  ];

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-20 transition-colors duration-300 ${
          scrolled || open ? 'glass-strong' : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Primary">
          {/* Logo */}
          <a href="#home" className="group relative flex items-center gap-3" aria-label="Back to top">
            <span className="relative flex h-9 w-9 items-center justify-center font-mono text-sm font-bold text-neon-cyan">
              NY
              <Corners size={10} width={2} color="#00F0FF" />
            </span>
            <span className="hidden font-mono text-xs tracking-wider text-mist sm:inline">
              neeraj<span className="text-neon-cyan">.</span>yadav
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    className={`relative rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive ? 'text-white' : 'text-mist hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-md border border-neon-cyan/30 bg-neon-cyan/10"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 sm:flex">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={l.label}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-mist transition-colors hover:bg-white/5 hover:text-white"
                >
                  {l.icon}
                </a>
              ))}
            </div>
            <a
              href={resolveUrl(profile.resumeUrl)}
              target="_blank"
              rel="noreferrer noopener"
              className="hidden h-9 items-center gap-2 rounded-md border border-white/10 px-3 text-sm font-medium text-frost transition-colors hover:border-neon-cyan/40 hover:text-white md:inline-flex"
            >
              <Download className="h-4 w-4" />
              Resume
            </a>
            <button
              type="button"
              onClick={() => agentActions.openDrawer()}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-neon-cyan px-3 text-sm font-semibold text-obsidian transition-transform hover:scale-[1.03] active:scale-[0.98] sm:px-3.5"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Ask NAVI</span>
              <MessageSquare className="h-4 w-4 sm:hidden" />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-md text-frost hover:bg-white/5 md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass-strong fixed inset-x-0 top-16 z-20 border-t border-white/5 md:hidden"
          >
            <ul className="space-y-1 px-4 py-4">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className={`block rounded-md px-3 py-3 text-base font-medium ${active === l.id ? 'bg-neon-cyan/10 text-white' : 'text-mist'}`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="flex gap-2 px-3 pb-2 pt-3">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex flex-1 items-center justify-center gap-2 rounded-md border border-white/10 px-3 py-2.5 text-sm text-frost"
                  >
                    {l.icon} {l.label}
                  </a>
                ))}
                <a
                  href={resolveUrl(profile.resumeUrl)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex flex-1 items-center justify-center gap-2 rounded-md border border-neon-cyan/40 px-3 py-2.5 text-sm text-neon-cyan"
                >
                  <Download className="h-4 w-4" /> Resume
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

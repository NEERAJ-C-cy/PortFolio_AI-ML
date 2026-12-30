import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, Download, Mail, Phone, Send } from 'lucide-react';
import { profile } from '../data/portfolioData.js';
import { useCopy } from '../hooks/index.js';
import SectionHeading from './ui/SectionHeading.jsx';
import TiltCard from './ui/TiltCard.jsx';
import { Corners, GitHubIcon, LinkedInIcon } from './ui/atoms.jsx';
import Portrait from './ui/Portrait.jsx';

function resolveUrl(url) {
  try {
    return new URL(url, document.baseURI).href;
  } catch {
    return url;
  }
}

function ContactRow({ icon: Icon, label, value, href, copyText }) {
  const [copied, copy] = useCopy();
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-ink-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan">
          <Icon className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist">{label}</p>
          <a href={href} className="block truncate text-base font-medium text-white hover:text-neon-cyan">
            {value}
          </a>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => copy(copyText ?? value)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-all ${
            copied ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300' : 'border-white/12 text-frost hover:border-neon-cyan/50 hover:text-neon-cyan'
          }`}
          aria-live="polite"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <a
          href={href}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/12 px-3 text-xs font-medium text-frost transition-colors hover:border-neon-cyan/50 hover:text-neon-cyan"
        >
          {label === 'Email' ? 'Compose' : 'Call'}
        </a>
      </div>
    </div>
  );
}

export default function Contact() {
  const reduce = useReducedMotion();
  const [sent, setSent] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const message = String(fd.get('message') || '').trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-60px' },
        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          index="05"
          eyebrow="contact"
          title="Let's build something intelligent"
          description="Open to AI/ML internships. Reach out directly, or send a quick message — it opens in your email app with everything pre-filled."
        />

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Direct contact */}
          <motion.div {...reveal} className="space-y-4">
            {/* Profile card */}
            <div className="relative flex items-center gap-5 overflow-hidden rounded-2xl border border-neon-cyan/20 bg-ink-900/60 p-4 sm:p-5">
              <Corners size={14} width={2} color="#00F0FF" />
              <Portrait size={112} tags={false} scan={false} rounded="rounded-xl" />
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-neon-cyan">profile</p>
                <h3 className="mt-1 text-xl font-semibold text-white">{profile.name}</h3>
                <p className="text-sm text-neon-violet">{profile.title}</p>
                <p className="mt-2 flex items-start gap-2 text-xs text-emerald-300">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                  <span>{profile.status}</span>
                </p>
              </div>
            </div>
            <ContactRow icon={Mail} label="Email" value={profile.email} href={`mailto:${profile.email}`} />
            <ContactRow icon={Phone} label="Phone" value={profile.phone} href={profile.phoneHref} copyText={profile.phone} />
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/12 px-4 text-sm font-medium text-frost transition-colors hover:border-white/35 hover:text-white"
              >
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/12 px-4 text-sm font-medium text-frost transition-colors hover:border-white/35 hover:text-white"
              >
                <LinkedInIcon className="h-4 w-4" /> LinkedIn
              </a>
              <a
                href={resolveUrl(profile.resumeUrl)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-neon-gold/40 bg-neon-gold/10 px-4 text-sm font-medium text-neon-gold transition-colors hover:bg-neon-gold/20"
              >
                <Download className="h-4 w-4" /> {profile.resumeLabel}
              </a>
            </div>
            <div className="rounded-2xl border border-white/8 bg-ink-900/40 p-4 font-mono text-xs leading-relaxed text-mist">
              <p>
                <span className="text-neon-cyan">response_time:</span> usually within 24 hours ·{' '}
                <span className="text-neon-violet">looking_for:</span> AI/ML internships, computer-vision roles, research collaborations
              </p>
            </div>
          </motion.div>

          {/* Quick message form */}
          <motion.div {...reveal}>
            <TiltCard className="glass rounded-2xl p-6" maxTilt={4} glareColor="168,85,247">
              <Corners size={14} width={2} color="#A855F7" />
              <h3 className="text-lg font-semibold text-white">Quick message</h3>
              <p className="mt-1 text-sm text-mist">No backend, no spam — this composes an email to {profile.email}.</p>
              {sent ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-5 text-sm text-emerald-200"
                >
                  <p className="font-semibold text-emerald-300">Your email app should have opened with the message pre-filled.</p>
                  <p className="mt-1 text-emerald-200/80">
                    If nothing happened, copy the address above and send it manually — I&apos;ll get back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-3 rounded-md border border-emerald-400/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-400/10"
                  >
                    Write another
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={onSubmit} className="mt-5 space-y-4">
                  <Field label="Your name" name="name" placeholder="Jane Recruiter" required />
                  <Field label="Your email" name="email" type="email" placeholder="jane@company.com" required />
                  <div>
                    <label htmlFor="message" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      minLength={10}
                      placeholder="Hi Neeraj — we have an AI/ML internship opening…"
                      className="w-full resize-none rounded-lg border border-white/10 bg-ink-900/80 px-3.5 py-2.5 text-sm text-frost placeholder:text-mist/60 focus:border-neon-violet/60 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-md bg-neon-violet px-5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <Send className="h-4 w-4" /> Send message
                  </button>
                </form>
              )}
            </TiltCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, name, type = 'text', placeholder, required }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3.5 py-2.5 text-sm text-frost placeholder:text-mist/60 focus:border-neon-violet/60 focus:outline-none"
      />
    </div>
  );
}

import { agent } from '../data/portfolioData.js';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 lg:px-8">
        <p className="font-mono text-xs text-mist">
          © {year} Neeraj Yadav · AI / ML &amp; Computer Vision Engineer
        </p>
        <p className="font-mono text-xs text-mist">
          Built with React · Three.js · React Three Fiber · Framer Motion · guided by{' '}
          <span className="text-neon-cyan">{agent.name}</span>
        </p>
      </div>
    </footer>
  );
}

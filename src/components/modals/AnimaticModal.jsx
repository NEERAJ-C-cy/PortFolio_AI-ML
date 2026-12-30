import { motion } from 'framer-motion';
import ModalShell from './ModalShell.jsx';

const STAGES = [
  { label: 'Webcam frame', sub: 'VideoCapture → BGR frame' },
  { label: 'YOLO detect', sub: 'objects + confidence' },
  { label: 'Haar / DNN faces', sub: 'cascade + CNN detector' },
  { label: 'Contours', sub: 'Canny → findContours' },
  { label: 'Polygon approx', sub: 'approxPolyDP → vertices' },
  { label: 'Overlay', sub: 'boxes + labels, ~30 fps' },
];

/**
 * Built-in "3D animatic" — a stylised, animated walk-through of the live
 * detection pipeline. Used when no video URL has been pasted yet.
 */
export default function AnimaticModal({ project, onClose }) {
  return (
    <ModalShell
      eyebrow={`3d animatic · /${project.index}`}
      title={project.title}
      subtitle="Simulated pipeline preview — paste a video URL in portfolioData.js to replace this with a real demo."
      accent={project.accent}
      onClose={onClose}
    >
      <div className="grid gap-4 md:grid-cols-[1.45fr_1fr]">
        {/* Webcam viewport */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-neon-cyan/30 bg-black">
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(rgba(0,240,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.12) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="absolute inset-x-0 h-px bg-neon-cyan/80 animate-sweep" style={{ boxShadow: '0 0 12px #00F0FF' }} />

          <svg viewBox="0 0 320 240" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {/* face */}
            <ellipse cx="120" cy="112" rx="46" ry="58" fill="none" stroke="#9fd8ff" strokeOpacity="0.55" strokeWidth="1.5" />
            <ellipse cx="102" cy="100" rx="7" ry="4" fill="#9fd8ff" fillOpacity="0.7" />
            <ellipse cx="138" cy="100" rx="7" ry="4" fill="#9fd8ff" fillOpacity="0.7" />
            <path d="M104 136 Q120 148 136 136" fill="none" stroke="#9fd8ff" strokeOpacity="0.7" strokeWidth="1.5" />
            {/* triangle */}
            <path d="M232 150 L268 86 L300 150 Z" fill="none" stroke="#c4b5fd" strokeOpacity="0.7" strokeWidth="1.5" />
            {/* detection boxes (lock in, staggered) */}
            <g className="origin-center">
              <rect x="70" y="50" width="100" height="124" fill="none" stroke="#00F0FF" strokeWidth="1" strokeOpacity="0.35" />
              <g stroke="#00F0FF" strokeWidth="2.5" fill="none" style={{ animation: 'lock 3.6s ease-in-out infinite' }}>
                <path d="M70 66 V50 H86 M154 50 H170 V66 M170 158 V174 H154 M86 174 H70 V158" />
              </g>
              <rect x="70" y="36" width="92" height="14" fill="#00F0FF" fillOpacity="0.9" />
              <text x="74" y="46.5" fontFamily="ui-monospace, monospace" fontSize="10" fill="#06080F" fontWeight="700">face 0.97</text>
            </g>
            <g>
              <rect x="226" y="80" width="80" height="76" fill="none" stroke="#A855F7" strokeWidth="1" strokeOpacity="0.35" />
              <g stroke="#A855F7" strokeWidth="2.5" fill="none" style={{ animation: 'lock 3.6s ease-in-out infinite', animationDelay: '0.9s' }}>
                <path d="M226 96 V80 H242 M290 80 H306 V96 M306 140 V156 H290 M242 156 H226 V140" />
              </g>
              <rect x="226" y="66" width="116" height="14" fill="#A855F7" fillOpacity="0.95" />
              <text x="230" y="76.5" fontFamily="ui-monospace, monospace" fontSize="10" fill="#06080F" fontWeight="700">triangle 0.93</text>
            </g>
            {/* contour dots */}
            <g fill="#F59E0B">
              <circle cx="232" cy="150" r="2.5" style={{ animation: 'lock 3.6s ease-in-out infinite', animationDelay: '1.6s' }} />
              <circle cx="268" cy="86" r="2.5" style={{ animation: 'lock 3.6s ease-in-out infinite', animationDelay: '1.7s' }} />
              <circle cx="300" cy="150" r="2.5" style={{ animation: 'lock 3.6s ease-in-out infinite', animationDelay: '1.8s' }} />
            </g>
          </svg>

          <div className="absolute left-3 top-3 flex items-center gap-2 font-mono text-[11px] text-neon-cyan">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            REC · webcam_0 · 30 fps
          </div>
          <div className="absolute bottom-3 right-3 font-mono text-[11px] text-neon-cyan/80">yolo · haar · dnn · approxPolyDP</div>
        </div>

        {/* Pipeline stages */}
        <ol className="space-y-2">
          {STAGES.map((s, i) => (
            <motion.li
              key={s.label}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              className="animate-stage rounded-lg border border-white/8 bg-ink-900/70 px-3 py-2"
              style={{ animationDelay: `${i * 0.8}s`, '--stage-color': i < 2 ? '#00F0FF' : i < 4 ? '#A855F7' : '#F59E0B' }}
            >
              <p className="text-xs font-semibold text-white">
                <span className="mr-2 font-mono text-[10px] text-mist">{String(i + 1).padStart(2, '0')}</span>
                {s.label}
              </p>
              <p className="text-[11px] text-mist">{s.sub}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </ModalShell>
  );
}

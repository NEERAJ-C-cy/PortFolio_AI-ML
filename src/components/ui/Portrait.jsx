import { Corners } from './atoms.jsx';
import { profile } from '../../data/portfolioData.js';

/* ============================================================================
   PORTRAIT — the headshot presented as a "detected person" inside an
   OpenCV-style reticle: corner brackets, a sweeping scan line and confidence
   tags. Used beside the name in the hero and on the Contact profile card.
   ========================================================================== */

function resolveUrl(url) {
  try {
    return new URL(url, document.baseURI).href;
  } catch {
    return url;
  }
}

export default function Portrait({ size = 144, tags = true, scan = true, rounded = 'rounded-2xl', className = '' }) {
  const px = typeof size === 'number' ? `${size}px` : size;
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: px, height: px }}>
      <div className={`absolute inset-0 overflow-hidden ${rounded} border border-neon-cyan/30 bg-ink-900`}>
        <img
          src={resolveUrl(profile.photo)}
          alt={`Portrait of ${profile.name}`}
          width={typeof size === 'number' ? size : undefined}
          height={typeof size === 'number' ? size : undefined}
          className="h-full w-full object-cover"
          style={{ objectPosition: '50% 28%' }}
          decoding="async"
        />
        {/* camera-feed vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ boxShadow: 'inset 0 0 34px rgba(6,8,15,0.55)' }}
          aria-hidden="true"
        />
        {scan && (
          <span
            className="animate-portrait-scan absolute inset-x-0 z-10 h-px bg-neon-cyan/80"
            style={{ boxShadow: '0 0 10px #00F0FF' }}
            aria-hidden="true"
          />
        )}
      </div>
      <Corners size={22} width={2.5} color="#00F0FF" />
      {tags && (
        <>
          <span className="absolute -top-3 left-3 rounded-sm border border-neon-cyan/40 bg-obsidian/90 px-1.5 py-0.5 font-mono text-[10px] text-neon-cyan">
            person 0.99
          </span>
          <span className="absolute -bottom-3 right-3 whitespace-nowrap rounded-sm border border-neon-violet/40 bg-obsidian/90 px-1.5 py-0.5 font-mono text-[10px] text-neon-violet">
            id: neeraj.yadav
          </span>
        </>
      )}
    </div>
  );
}

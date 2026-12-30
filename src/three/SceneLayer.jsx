import { Canvas, useFrame } from '@react-three/fiber';
import NeuralMesh from './NeuralMesh.jsx';
import EmbeddingParticles from './EmbeddingParticles.jsx';
import { sceneState } from '../lib/sceneState.js';
import { uiStore } from '../lib/uiStore.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

/* ============================================================================
   HERO BACKGROUND — one fixed, full-viewport canvas behind the page content.
   Transparent clear colour so the CSS grid / gradient backdrop shows through.
   ========================================================================== */

function PerfMeter() {
  useFrame((_, dt) => {
    const p = sceneState.perf;
    p.frames += 1;
    p.acc = (p.acc || 0) + dt;
    if (p.acc >= 0.5) {
      p.fps = Math.round(p.frames / p.acc);
      p.frames = 0;
      p.acc = 0;
    }
  });
  return null;
}

/** Pure-CSS stand-in when WebGL is unavailable (also used by the boot screen). */
export function CssBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 grid-bg" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 72% 40%, rgba(0,240,255,0.14), transparent 60%), radial-gradient(45% 40% at 30% 70%, rgba(168,85,247,0.12), transparent 60%)',
        }}
      />
    </div>
  );
}

export default function SceneLayer({ tier, webgl = true }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <CssBackdrop />
      {webgl && (
      <ErrorBoundary fallback={null}>
        <Canvas
          className="absolute inset-0"
          dpr={[1, tier.dpr]}
          camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          flat
          performance={{ min: 0.7 }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            uiStore.set({ booted: true });
          }}
        >
          <NeuralMesh />
          <EmbeddingParticles count={tier.particles} />
          <PerfMeter />
        </Canvas>
      </ErrorBoundary>
      )}
    </div>
  );
}

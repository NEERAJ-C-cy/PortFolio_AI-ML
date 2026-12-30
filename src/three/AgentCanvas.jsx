import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { agentActions, agentStore } from '../lib/agentStore.js';
import { sceneState, lerp } from '../lib/sceneState.js';
import { agent } from '../data/portfolioData.js';
import { useInView } from '../hooks/index.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import HologramAgent from './HologramAgent.jsx';
import GLBAgent from './GLBAgent.jsx';

/* ============================================================================
   AI GUIDE AGENT — lives in its own small, always-on-top WebGL canvas in the
   bottom-right corner. Clicking it opens the "Ask Neeraj's AI Agent" drawer.
   ========================================================================== */

const INTERACTIVE = 'a,button,input,textarea,select,[role="button"],label';

function AgentGuide() {
  const group = useRef();
  const hover = useRef(false);
  const [useGlb, setUseGlb] = useState(Boolean(agent.modelUrl));

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const k = Math.min(1, dt * 8);
    const s = lerp(g.scale.x, hover.current ? 1.06 : 1, k);
    g.scale.setScalar(s);
    // gently turn toward the cursor
    g.rotation.y = lerp(g.rotation.y, sceneState.mouseSmooth.x * 0.22, k * 0.6);
  });

  const handleClick = (e) => {
    e.stopPropagation();
    const target = e.nativeEvent?.target;
    if (target?.closest?.(INTERACTIVE)) return;
    agentActions.openDrawer();
  };
  const handleOver = (e) => {
    e.stopPropagation();
    hover.current = true;
    document.body.style.cursor = 'pointer';
  };
  const handleOut = () => {
    hover.current = false;
    document.body.style.cursor = '';
  };

  return (
    <group ref={group}>
      {useGlb ? (
        <>
          <ModelLights />
          <GLBAgent url={agent.modelUrl} onFallback={() => setUseGlb(false)} />
        </>
      ) : (
        <HologramAgent />
      )}
      {/* generous invisible hit area so the whole agent is clickable */}
      <mesh
        position={[0, 1.05, 0]}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        visible={false}
      >
        <boxGeometry args={[1.5, 2.2, 1.4]} />
      </mesh>
    </group>
  );
}

function CameraAim() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(0, 1.25, 4.7);
    camera.lookAt(0, 1.05, 0);
  }, [camera]);
  return null;
}

/**
 * Lights for rigged GLB models (PBR materials). The environment map is generated
 * procedurally with RoomEnvironment, so nothing is downloaded.
 */
function ModelLights() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = texture;
    scene.environmentIntensity = 0.7;
    return () => {
      scene.environment = null;
      texture.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <directionalLight position={[-4, 3, -3]} intensity={0.8} color="#00F0FF" />
      <pointLight position={[0, 1.2, 2.5]} intensity={6} distance={6} color="#A855F7" />
    </>
  );
}

export default function AgentCanvas() {
  const wrapRef = useRef(null);
  const drawerOpen = agentStore.useStore((s) => s.drawerOpen);
  // Pause rendering while off-screen (e.g. mobile keyboard open) — the canvas is
  // fixed, so this mostly guards against hidden tabs / detached layout.
  const inView = useInView(wrapRef, { rootMargin: '0px', threshold: 0 });
  const compact = agentStore.useStore((s) => s.compact);

  return (
    <div
      ref={wrapRef}
      className={`agent-canvas ${compact ? 'agent-canvas--compact' : ''} ${drawerOpen ? 'agent-canvas--hidden' : ''}`}
      aria-label="Ask Neeraj's AI agent"
    >
      <ErrorBoundary fallback={null}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.25, 4.7], fov: 34, near: 0.1, far: 20 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', stencil: false }}
          flat
          frameloop={inView ? 'always' : 'never'}
        >
          <CameraAim />
          <AgentGuide />
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}

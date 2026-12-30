import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { skillClusters } from '../data/portfolioData.js';
import { makeGlowTexture, makeTextSprite, disposeSprite } from './textSprite.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

/* ============================================================================
   TECH STACK ORBIT — four tilted rings, one per skill cluster, each turning
   at its own speed around a glowing core. Nodes are instanced spheres; labels
   are canvas sprites (no DOM overlays, no font downloads).
   ========================================================================== */

const RING_TILT = [
  [0.32, 0, 0.1],
  [-0.38, 0, -0.18],
  [0.16, 0, 0.24],
  [-0.22, 0, -0.1],
];
const RING_RADIUS = [2.0, 2.75, 3.5, 4.25];
const RING_SPEED = [0.22, -0.16, 0.12, -0.09];

function circlePoints(r, n = 120) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
  }
  return pts;
}

function Ring({ cluster, ci, active, hovered, onHover, onSelect, labelsReady, labelsOn }) {
  const ringRef = useRef();
  const meshRef = useRef();
  const labelsRef = useRef();
  const spritesRef = useRef([]);
  const width = useThree((s) => s.size.width);
  const labelHeight = width < 520 ? 0.42 : width < 900 ? 0.36 : 0.3;
  const narrow = width < 520;
  const positions = useMemo(() => {
    const n = cluster.skills.length;
    return cluster.skills.map((_, si) => {
      const a = (si / n) * Math.PI * 2 + ci * 0.55;
      return [Math.cos(a) * RING_RADIUS[ci], 0, Math.sin(a) * RING_RADIUS[ci]];
    });
  }, [cluster, ci]);
  const circle = useMemo(() => circlePoints(RING_RADIUS[ci]), [ci]);
  const isActive = active === null || active === ci;

  // Labels once fonts are ready (so sprites use the loaded monospace face)
  useLayoutEffect(() => {
    const g = labelsRef.current;
    if (!g || !labelsReady) return undefined;
    const sprites = positions.map((p, i) => {
      const s = makeTextSprite(cluster.skills[i], { color: cluster.color, height: labelHeight, border: false, bg: 'rgba(0,0,0,0)' });
      // push labels radially outward so near/far rings collide less
      const len = Math.hypot(p[0], p[2]) || 1;
      const k = (len + 0.28) / len;
      s.position.set(p[0] * k, 0.16, p[2] * k);
      return s;
    });
    sprites.forEach((s) => {
      s.material.opacity = 0;
      g.add(s);
    });
    spritesRef.current = sprites;
    return () => {
      sprites.forEach((s) => {
        g.remove(s);
        disposeSprite(s);
      });
      spritesRef.current = [];
    };
  }, [cluster, positions, labelsReady, labelHeight]);

  useLayoutEffect(() => {
    const m = meshRef.current;
    if (!m) return;
    const tmp = new THREE.Object3D();
    const c = new THREE.Color(cluster.color);
    positions.forEach((p, i) => {
      const h = hovered && hovered.cluster === ci && hovered.index === i;
      tmp.position.set(p[0], p[1], p[2]);
      tmp.scale.setScalar(h ? 1.7 : 1);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      m.setColorAt(i, c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    // Dim rings that are filtered out
    m.material.opacity = isActive ? 1 : 0.28;
  }, [positions, hovered, ci, cluster, isActive, labelsReady]);

  useFrame((_, dt) => {
    if (ringRef.current) ringRef.current.rotation.y += dt * RING_SPEED[ci];
    // Labels fade in for the showcased / hovered / focused cluster only
    const target = labelsOn ? (isActive ? 1 : 0.45) : 0;
    spritesRef.current.forEach((s) => {
      s.material.opacity += (target - s.material.opacity) * Math.min(1, dt * 6);
    });
  });

  return (
    <group rotation={RING_TILT[ci]}>
      <group ref={ringRef}>
        <Line points={circle} color={cluster.color} lineWidth={1} transparent opacity={isActive ? 0.35 : 0.1} toneMapped={false} />
        <instancedMesh
          ref={meshRef}
          args={[undefined, undefined, positions.length]}
          onPointerMove={(e) => {
            e.stopPropagation();
            if (typeof e.instanceId === 'number') onHover({ cluster: ci, index: e.instanceId });
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (typeof e.instanceId === 'number') onSelect(ci);
          }}
        >
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshBasicMaterial toneMapped={false} transparent opacity={1} />
        </instancedMesh>
        <group ref={labelsRef} />
      </group>
    </group>
  );
}

function Core({ labelsReady }) {
  const ref = useRef();
  const glowTex = useMemo(() => makeGlowTexture(), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!ref.current) return;
    ref.current.rotation.y = t * 0.3;
    ref.current.rotation.x = Math.sin(t * 0.4) * 0.25;
  });
  return (
    <Float speed={1.4} floatIntensity={0.45} rotationIntensity={0.3}>
      <group ref={ref}>
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshBasicMaterial color="#0B1020" toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.76, 1]} />
          <meshBasicMaterial color="#00F0FF" wireframe transparent opacity={0.8} toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color="#A855F7" wireframe transparent opacity={0.16} toneMapped={false} />
        </mesh>
        <sprite scale={[2.6, 2.6, 1]}>
          <spriteMaterial map={glowTex} color="#00F0FF" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>
    </Float>
  );
}

function CameraRiggle() {
  const { camera, size } = useThree();
  useEffect(() => {
    const z = size.width < 520 ? 13.5 : size.width < 900 ? 10.6 : 8.3;
    camera.position.set(0, 5.2, z);
    camera.lookAt(0, 0, 0);
  }, [camera, size.width]);
  return null;
}

function Orbit({ active, onHover, hovered, onSelect }) {
  const [labelsReady, setLabelsReady] = useState(false);
  const width = useThree((s) => s.size.width);
  const narrow = width < 520;
  // Idle "scan" cycle: each cluster's labels surface in turn so the orbit stays readable
  const [showcase, setShowcase] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setShowcase((s) => (s + 1) % skillClusters.length), 3200);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    let alive = true;
    const ready = document.fonts?.ready ?? Promise.resolve();
    Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(() => alive && setLabelsReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return (
    <>
      <CameraRiggle />
      <Core labelsReady={labelsReady} />
      {skillClusters.map((c, ci) => (
        <Ring
          key={c.id}
          cluster={c}
          ci={ci}
          active={active}
          hovered={hovered}
          onHover={onHover}
          onSelect={onSelect}
          labelsReady={labelsReady}
          labelsOn={active === ci || hovered?.cluster === ci || (showcase === ci && !narrow)}
        />
      ))}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.9}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function TechOrbit({ active, hovered, onHover, onSelect, inView }) {
  return (
    <ErrorBoundary fallback={null}>
      <Canvas
        className="absolute inset-0"
        dpr={[1, 1.5]}
        camera={{ position: [0, 5.2, 8.3], fov: 42, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, stencil: false }}
        flat
        frameloop={inView ? 'always' : 'never'}
        style={{ touchAction: 'pan-y' }}
      >
        <Orbit active={active} hovered={hovered} onHover={onHover} onSelect={onSelect} />
      </Canvas>
    </ErrorBoundary>
  );
}

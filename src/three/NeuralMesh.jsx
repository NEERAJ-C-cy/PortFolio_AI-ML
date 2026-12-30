import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, Float } from '@react-three/drei';
import * as THREE from 'three';
import { mulberry32, sceneState, lerp, smoothstep, LATTICE } from '../lib/sceneState.js';
import { makeGlowTexture, makeTextSprite, disposeSprite } from './textSprite.js';

/* ============================================================================
   NEURAL & COMPUTER-VISION MESH
   A 5-layer neural lattice (33 nodes, ~84 edges) wrapped in OpenCV-style
   wireframe bounding boxes with detection tags. Cyan = vision nodes,
   violet = LLM "attention" beams. One draw call per element type.
   Everything fades as the hero scrolls away so later sections stay readable.
   ========================================================================== */

const LAYERS = [5, 7, 9, 7, 5];
const CYAN = new THREE.Color('#00F0FF');
const VIOLET = new THREE.Color('#A855F7');

const BOXES = [
  { pos: [-1.5, 0.95, 0.35], size: [1.25, 0.9, 0.8], label: 'neuron 0.98', rot: [0.08, 0.25, 0.04] },
  { pos: [1.55, -0.75, 0.6], size: [1.1, 1.0, 0.7], label: 'attention 0.95', rot: [-0.05, -0.2, 0.08] },
  { pos: [2.45, 1.15, -0.45], size: [1.0, 0.8, 0.9], label: 'embedding 0.92', rot: [0.12, 0.4, -0.05] },
  { pos: [0.0, -1.45, -0.6], size: [1.3, 0.7, 0.8], label: 'synapse 0.89', rot: [0, 0.15, 0.06] },
  { pos: [-2.5, -0.55, -0.25], size: [1.0, 0.9, 0.8], label: 'latent 0.87', rot: [-0.1, -0.35, 0] },
];

function buildNetwork() {
  const rand = mulberry32(7);
  const nodes = [];
  LAYERS.forEach((n, li) => {
    const x = (li - (LAYERS.length - 1) / 2) * 1.5;
    const gap = Math.min(0.74, 4.6 / Math.max(1, n - 1));
    for (let i = 0; i < n; i++) {
      nodes.push({
        x,
        y: (i - (n - 1) / 2) * gap + (rand() - 0.5) * 0.18,
        z: (rand() - 0.5) * 0.9 + Math.sin(i * 1.9 + li) * 0.22,
        layer: li,
        mix: li % 2,
        phase: rand() * Math.PI * 2,
      });
    }
  });

  const edges = [];
  for (let li = 0; li < LAYERS.length - 1; li++) {
    const a = nodes.filter((n) => n.layer === li);
    const b = nodes.filter((n) => n.layer === li + 1);
    a.forEach((src) => {
      const sorted = [...b].sort((p, q) => Math.abs(p.y - src.y) - Math.abs(q.y - src.y));
      const targets = new Set([sorted[0], sorted[1], sorted[Math.floor(rand() * b.length)]]);
      targets.forEach((t) => edges.push([src, t, rand()]));
    });
  }

  // Long-range "attention" beams spanning the whole lattice
  const beams = [];
  for (let i = 0; i < 9; i++) {
    const src = nodes[Math.floor(rand() * LAYERS[0])];
    const dst = nodes[nodes.length - 1 - Math.floor(rand() * LAYERS[LAYERS.length - 1])];
    beams.push([src, dst, rand()]);
  }
  return { nodes, edges, beams };
}

const edgeVert = /* glsl */ `
  attribute float aT;
  attribute float aOffset;
  varying float vT;
  varying float vOffset;
  void main() {
    vT = aT;
    vOffset = aOffset;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const edgeFrag = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uBurst;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vT;
  varying float vOffset;
  void main() {
    float pulse = fract(vT - uTime * 0.32 + vOffset);
    float head = smoothstep(0.0, 0.1, pulse) * (1.0 - smoothstep(0.1, 0.32, pulse));
    vec3 col = mix(uColorA, uColorB, head);
    float alpha = (0.16 + head * 0.95) * uOpacity * (1.0 + uBurst * 0.8);
    gl_FragColor = vec4(col, alpha);
  }
`;

function buildLineGeometry(pairs) {
  const pos = new Float32Array(pairs.length * 6);
  const t = new Float32Array(pairs.length * 2);
  const off = new Float32Array(pairs.length * 2);
  pairs.forEach(([a, b, r], i) => {
    pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    t[i * 2] = 0;
    t[i * 2 + 1] = 1;
    off[i * 2] = r;
    off[i * 2 + 1] = r;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
  g.setAttribute('aOffset', new THREE.BufferAttribute(off, 1));
  return g;
}

function bracketSegments(size) {
  const [w, h, d] = size;
  const L = Math.min(w, h, d) * 0.32;
  const segs = [];
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1]) {
        const c = [(sx * w) / 2, (sy * h) / 2, (sz * d) / 2];
        segs.push([c, [c[0] - sx * L, c[1], c[2]]]);
        segs.push([c, [c[0], c[1] - sy * L, c[2]]]);
        segs.push([c, [c[0], c[1], c[2] - sz * L]]);
      }
  return segs;
}

/** Global fade shared by every lattice element for a given frame. */
const fadeState = { value: 1, labels: 1 };

function DetectionBox({ box, index }) {
  const innerRef = useRef();
  const edgesRef = useRef();
  const bracketsRef = useRef();
  const labelRef = useRef();
  const segs = useMemo(() => bracketSegments(box.size), [box]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...box.size)), [box]);

  useLayoutEffect(() => {
    const sprite = makeTextSprite(box.label, { color: '#00F0FF', height: 0.26 });
    sprite.position.set(-box.size[0] / 2 + 0.02, box.size[1] / 2 + 0.2, box.size[2] / 2);
    labelRef.current?.add(sprite);
    return () => {
      labelRef.current?.remove(sprite);
      disposeSprite(sprite);
    };
  }, [box]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Each box "re-locks" in a staggered rhythm, like a tracker refreshing
    const phase = (t * 0.28 + index * 0.37) % 1;
    const pop = phase < 0.12 ? 1.12 - phase : 1;
    innerRef.current?.scale.setScalar(pop * (1 + sceneState.moodBurst * 0.08));
    // fade with scroll
    if (edgesRef.current) edgesRef.current.material.opacity = 0.22 * fadeState.value;
    if (bracketsRef.current) bracketsRef.current.material.opacity = 0.95 * fadeState.value;
    if (labelRef.current) {
      labelRef.current.visible = fadeState.labels > 0.02;
      labelRef.current.children.forEach((s) => {
        s.material.opacity = fadeState.labels;
      });
    }
  });

  return (
    <group position={box.pos} rotation={box.rot}>
      <Float speed={1.1 + index * 0.1} rotationIntensity={0.12} floatIntensity={0.35}>
        <group ref={innerRef}>
          <lineSegments ref={edgesRef} geometry={edges}>
            <lineBasicMaterial color="#00F0FF" transparent opacity={0.22} toneMapped={false} />
          </lineSegments>
          <Line
            ref={bracketsRef}
            segments={segs}
            points={segs.flat()}
            color="#00F0FF"
            lineWidth={1.6}
            transparent
            opacity={0.95}
            toneMapped={false}
            depthWrite={false}
          />
          <group ref={labelRef} />
        </group>
      </Float>
    </group>
  );
}

export default function NeuralMesh() {
  const group = useRef();
  const nodesRef = useRef();
  const glowRef = useRef();
  const scanRef = useRef();
  const tmp = useMemo(() => new THREE.Object3D(), []);

  const { nodes, edges, beams, edgeGeom, beamGeom, glowGeom } = useMemo(() => {
    const net = buildNetwork();
    const edgeGeom = buildLineGeometry(net.edges);
    const beamGeom = buildLineGeometry(net.beams);

    const gp = new Float32Array(net.nodes.length * 3);
    const gc = new Float32Array(net.nodes.length * 3);
    const c = new THREE.Color();
    net.nodes.forEach((n, i) => {
      gp.set([n.x, n.y, n.z], i * 3);
      c.copy(n.mix ? VIOLET : CYAN);
      gc.set([c.r, c.g, c.b], i * 3);
    });
    const glowGeom = new THREE.BufferGeometry();
    glowGeom.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    glowGeom.setAttribute('color', new THREE.BufferAttribute(gc, 3));
    return { ...net, edgeGeom, beamGeom, glowGeom };
  }, []);

  const edgeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uBurst: { value: 0 },
      uColorA: { value: new THREE.Color('#00F0FF') },
      uColorB: { value: new THREE.Color('#A855F7') },
    }),
    [],
  );
  const beamUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uBurst: { value: 0 },
      uColorA: { value: new THREE.Color('#A855F7') },
      uColorB: { value: new THREE.Color('#F5E9FF') },
    }),
    [],
  );
  const glowTex = useMemo(() => makeGlowTexture(), []);

  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const c = new THREE.Color();
    nodes.forEach((n, i) => {
      c.copy(n.mix ? VIOLET : CYAN);
      mesh.setColorAt(i, c);
    });
    mesh.instanceColor.needsUpdate = true;
  }, [nodes]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    sceneState.mouseSmooth.x = lerp(sceneState.mouseSmooth.x, sceneState.mouse.x, 0.05);
    sceneState.mouseSmooth.y = lerp(sceneState.mouseSmooth.y, sceneState.mouse.y, 0.05);

    const s = sceneState.scroll;
    const g = group.current;
    if (!g) return;
    const narrow = state.viewport.width < 10;
    const L = narrow ? LATTICE.mobile : LATTICE.desktop;
    g.position.x = L.x;
    g.position.y = L.y + s * 3.4 * (narrow ? 0.5 : 1) + Math.sin(t * 0.5) * 0.08;
    g.scale.setScalar(L.scale);
    g.rotation.y = -0.55 + sceneState.mouseSmooth.x * 0.22;
    g.rotation.x = sceneState.mouseSmooth.y * 0.14;

    // Fade: base (dimmer on small screens) → almost gone once the hero scrolls out
    const fade = (narrow ? 0.5 : 1) * (1 - smoothstep(0, 0.85, s) * 0.93);
    fadeState.value = fade;
    fadeState.labels = narrow ? 0 : fade;

    edgeUniforms.uTime.value = t;
    edgeUniforms.uOpacity.value = fade;
    edgeUniforms.uBurst.value = sceneState.moodBurst;
    beamUniforms.uTime.value = t;
    beamUniforms.uOpacity.value = fade * 0.9;
    beamUniforms.uBurst.value = sceneState.moodBurst;
    if (glowRef.current) glowRef.current.material.opacity = 0.55 * fade * (1 + sceneState.moodBurst * 0.9);
    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 0.45) * 2.3;
      scanRef.current.material.opacity = 0.45 * fade;
    }

    const mesh = nodesRef.current;
    if (mesh) {
      mesh.material.opacity = Math.min(1, fade * 1.4);
      const shrink = 0.45 + 0.55 * Math.min(1, fade * 1.4);
      nodes.forEach((n, i) => {
        tmp.position.set(n.x, n.y, n.z);
        tmp.scale.setScalar((0.85 + 0.3 * Math.sin(t * 2 + n.phase) + sceneState.moodBurst * 0.25) * shrink);
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={group} rotation={[0, -0.55, 0]}>
      {/* neuron halos */}
      <points ref={glowRef} geometry={glowGeom}>
        <pointsMaterial
          map={glowTex}
          size={0.8}
          vertexColors
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      {/* edges with travelling pulses */}
      <lineSegments geometry={edgeGeom}>
        <shaderMaterial
          uniforms={edgeUniforms}
          vertexShader={edgeVert}
          fragmentShader={edgeFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* long-range attention beams */}
      <lineSegments geometry={beamGeom}>
        <shaderMaterial
          uniforms={beamUniforms}
          vertexShader={edgeVert}
          fragmentShader={edgeFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* neuron cores */}
      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]} frustumCulled={false}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshBasicMaterial toneMapped={false} transparent depthWrite={false} />
      </instancedMesh>

      {/* OpenCV-style detection boxes */}
      {BOXES.map((box, i) => (
        <DetectionBox key={box.label} box={box} index={i} />
      ))}

      {/* vision scan line sweeping the lattice (thin bar → never a filled wedge) */}
      <mesh ref={scanRef} position={[0, 0, 0]}>
        <boxGeometry args={[8.5, 0.012, 0.03]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.45} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState, mulberry32, smoothstep, lerp, LATTICE } from '../lib/sceneState.js';

/* ============================================================================
   EMBEDDING PARTICLES — "latent space" cloud
   GPU shader points that drift between the network layers, glow softly and
   get repelled by the cursor. Colour blends cyan ↔ violet and follows the
   selected mood.
   ========================================================================== */

const vert = /* glsl */ `
  attribute float aMix;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aDim;
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uPixelRatio;
  uniform float uBurst;
  varying float vMix;
  varying float vBoost;
  varying float vDim;
  void main() {
    vDim = aDim;
    vec3 p = position;
    p.x += sin(uTime * 0.16 * aSpeed + aPhase) * 0.42;
    p.y += cos(uTime * 0.12 * aSpeed + aPhase * 1.7) * 0.26;
    p.z += sin(uTime * 0.1 * aSpeed + aPhase * 0.6) * 0.22;

    vec4 wp = modelMatrix * vec4(p, 1.0);
    vec2 d = wp.xy - uMouse.xy;
    float dist = length(d);
    float force = smoothstep(1.7, 0.0, dist) * 0.9;
    wp.xy += (d / max(dist, 0.0001)) * force;

    vec4 mv = viewMatrix * wp;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * (1.0 + uBurst * 0.9 + force * 0.6) * mix(1.0, 0.7, aDim) * uPixelRatio * (9.0 / max(0.1, -mv.z));
    vMix = aMix;
    vBoost = 1.0 + force * 1.2;
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uMood;
  uniform float uOpacity;
  uniform float uBurst;
  varying float vMix;
  varying float vBoost;
  varying float vDim;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    float glow = smoothstep(0.5, 0.0, d) * 0.5;
    vec3 base = mix(uColorA, uColorB, vMix);
    vec3 col = mix(base, uMood, 0.35);
    float a = (core + glow) * uOpacity * vBoost * (1.0 + uBurst * 0.5) * mix(1.0, 0.4, vDim);
    gl_FragColor = vec4(col, a);
  }
`;

function buildParticles(count) {
  const rand = mulberry32(21);
  const pos = new Float32Array(count * 3);
  const mix = new Float32Array(count);
  const size = new Float32Array(count);
  const speed = new Float32Array(count);
  const phase = new Float32Array(count);
  const dim = new Float32Array(count);
  const centers = [-3, -1.5, 0, 1.5, 3];
  const gauss = () => {
    const u = 1 - rand();
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  for (let i = 0; i < count; i++) {
    const clustered = rand() < 0.72;
    if (clustered) {
      const cx = centers[Math.floor(rand() * centers.length)];
      pos[i * 3] = cx + gauss() * 0.35;
      pos[i * 3 + 1] = gauss() * 1.5;
      pos[i * 3 + 2] = gauss() * 0.8;
      mix[i] = (cx + 3) / 6;
      dim[i] = 0;
    } else {
      pos[i * 3] = (rand() - 0.5) * 11;
      pos[i * 3 + 1] = (rand() - 0.5) * 6;
      pos[i * 3 + 2] = (rand() - 0.5) * 5;
      mix[i] = rand();
      dim[i] = 1;
    }
    size[i] = 2 + rand() * 4.5;
    speed[i] = 0.6 + rand() * 0.9;
    phase[i] = rand() * Math.PI * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aMix', new THREE.BufferAttribute(mix, 1));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  g.setAttribute('aDim', new THREE.BufferAttribute(dim, 1));
  return g;
}

export default function EmbeddingParticles({ count = 1400 }) {
  const geom = useMemo(() => buildParticles(count), [count]);
  const groupRef = useRef();
  const matRef = useRef();
  const mouseWorld = useMemo(() => new THREE.Vector3(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uPixelRatio: { value: 1 },
      uBurst: { value: 0 },
      uColorA: { value: new THREE.Color('#00F0FF') },
      uColorB: { value: new THREE.Color('#A855F7') },
      uMood: { value: new THREE.Color('#00F0FF') },
      uOpacity: { value: 0.85 },
    }),
    [],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const u = uniforms;
    u.uTime.value = t;
    u.uPixelRatio.value = Math.min(2, state.gl.getPixelRatio());
    const s = sceneState.scroll;
    u.uOpacity.value = (state.viewport.width < 10 ? 0.55 : 0.85) - smoothstep(0, 0.9, s) * 0.6;
    u.uBurst.value = sceneState.moodBurst;
    // mood colour eases toward the selected vibe
    sceneState.moodColor.lerp(sceneState.moodColorTarget, Math.min(1, dt * 2.5));
    sceneState.moodBurst = Math.max(0, sceneState.moodBurst - dt * 0.9);
    u.uMood.value.copy(sceneState.moodColor);

    const { viewport } = state;
    const narrow = viewport.width < 10;
    // Anchor the cloud to the lattice group so both share the same parallax
    if (groupRef.current) {
      const L = narrow ? LATTICE.mobile : LATTICE.desktop;
      groupRef.current.position.set(L.x, L.y + s * 3.4 * (narrow ? 0.5 : 1), 0);
      groupRef.current.scale.setScalar(L.scale * 1.15);
    }
    mouseWorld.set(
      sceneState.mouseSmooth.x * viewport.width * 0.5,
      sceneState.mouseSmooth.y * viewport.height * 0.5,
      0,
    );
    u.uMouse.value.lerp(mouseWorld, 0.12);
  });

  return (
    <group ref={groupRef}>
      <points geometry={geom} frustumCulled={false}>
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          vertexShader={vert}
          fragmentShader={frag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

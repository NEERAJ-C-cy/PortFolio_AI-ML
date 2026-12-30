import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { agentStore } from '../lib/agentStore.js';
import { sceneState, lerp } from '../lib/sceneState.js';
import { makeConeTexture } from './textSprite.js';

/* ============================================================================
   PROCEDURAL HOLOGRAPHIC AI CORE (fallback agent)
   A floating hologram drone built from primitives with a fresnel/scanline
   shader. Supports the same three states as a rigged GLB: idle, wave, talk.
   ========================================================================== */

const holoVert = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const holoFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uScanStrength;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;
  void main() {
    float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
    float scan = 1.0 - uScanStrength * (0.5 + 0.5 * sin(vWorld.y * 90.0 - uTime * 7.0));
    float a = (0.2 + fres * 1.0) * scan * uOpacity;
    vec3 col = uColor * (0.55 + fres * 1.6);
    gl_FragColor = vec4(col, a);
  }
`;

function useHoloMaterials() {
  return useMemo(() => {
    const make = (opacity, scanStrength) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#00F0FF') },
          uTime: { value: 0 },
          uOpacity: { value: opacity },
          uScanStrength: { value: scanStrength },
        },
        vertexShader: holoVert,
        fragmentShader: holoFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    return { body: make(1, 0.35), soft: make(0.5, 0.2) };
  }, []);
}

export default function HologramAgent() {
  const root = useRef();
  const head = useRef();
  const eyes = useRef();
  const eyeL = useRef();
  const eyeR = useRef();
  const mouth = useRef();
  const armL = useRef();
  const armR = useRef();
  const antenna = useRef();
  const ring = useRef();

  const mats = useHoloMaterials();
  const eyeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#00F0FF', toneMapped: false }), []);
  const coneTex = useMemo(() => makeConeTexture(), []);
  const blink = useRef({ t: 1.8, next: 3.4 });

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    const anim = agentStore.get().animation;

    // shared uniforms
    const u = mats.body.uniforms;
    u.uTime.value = t;
    mats.soft.uniforms.uTime.value = t;
    u.uColor.value.lerp(sceneState.moodColor, 0.06);
    mats.soft.uniforms.uColor.value.copy(u.uColor.value);
    eyeMat.color.lerp(sceneState.moodColor, 0.08);

    // hover bob + sway
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.6) * 0.06;
      root.current.rotation.z = Math.sin(t * 0.7) * 0.025;
    }

    // blinking
    blink.current.t += d;
    if (blink.current.t > blink.current.next) {
      blink.current.t = 0;
      blink.current.next = 2.6 + Math.random() * 2.4;
    }
    const openness = blink.current.t < 0.13 ? 0.12 : 1;
    if (eyeL.current) eyeL.current.scale.y = lerp(eyeL.current.scale.y, openness, 0.5);
    if (eyeR.current) eyeR.current.scale.y = lerp(eyeR.current.scale.y, openness, 0.5);

    // head follows the pointer; nods while talking
    if (head.current) {
      const mx = sceneState.mouseSmooth.x;
      const my = sceneState.mouseSmooth.y;
      head.current.rotation.y = lerp(head.current.rotation.y, mx * 0.5, 0.08);
      head.current.rotation.x = lerp(
        head.current.rotation.x,
        -my * 0.28 + (anim === 'talk' ? Math.sin(t * 6) * 0.04 : 0),
        0.08,
      );
      head.current.rotation.z = lerp(head.current.rotation.z, Math.sin(t * 0.9) * 0.05, 0.05);
    }
    if (eyes.current) eyes.current.position.x = lerp(eyes.current.position.x, sceneState.mouseSmooth.x * 0.04, 0.1);

    // arms: idle sway vs. an enthusiastic wave
    if (armR.current) {
      const target = anim === 'wave' ? -2.45 + Math.sin(t * 11) * 0.35 : Math.sin(t * 1.5) * 0.08;
      armR.current.rotation.z = lerp(armR.current.rotation.z, target, anim === 'wave' ? 0.18 : 0.08);
    }
    if (armL.current) armL.current.rotation.z = lerp(armL.current.rotation.z, Math.sin(t * 1.5 + 1) * 0.08, 0.08);

    // mouth bar "speaks"
    if (mouth.current) {
      const target = anim === 'talk' ? 0.6 + Math.abs(Math.sin(t * 13)) * 1.6 + Math.sin(t * 31) * 0.2 : 0.35;
      mouth.current.scale.y = lerp(mouth.current.scale.y, target, 0.35);
    }

    // antenna + orbit ring
    if (antenna.current) {
      const k = 1 + Math.sin(t * 3) * 0.2 + sceneState.moodBurst * 0.9;
      antenna.current.scale.setScalar(k);
    }
    if (ring.current) ring.current.rotation.y += d * 0.9;
  });

  return (
    <group ref={root}>
      {/* light cone rising from the projector */}
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.5, 1.4, 32, 1, true]} />
        <meshBasicMaterial
          map={coneTex}
          color="#00F0FF"
          transparent
          opacity={0.09}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* projector base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[0.42, 0.62, 56]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.55} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.2, 0.3, 48]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.5} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* orbiting data ring */}
      <group position={[0, 1.02, 0]}>
        <group ref={ring}>
          <mesh rotation={[Math.PI / 2 + 0.28, 0, 0]} material={mats.soft}>
            <torusGeometry args={[0.66, 0.012, 8, 72]} />
          </mesh>
          <mesh rotation={[Math.PI / 2 + 0.28, 0, 0]} position={[0.66, 0, 0]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshBasicMaterial color="#A855F7" toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* head */}
      <group ref={head} position={[0, 1.56, 0]}>
        <mesh material={mats.body}>
          <sphereGeometry args={[0.34, 28, 28]} />
        </mesh>
        <mesh position={[0, 0.02, 0.23]}>
          <boxGeometry args={[0.48, 0.21, 0.16]} />
          <meshBasicMaterial color="#0B1020" toneMapped={false} />
        </mesh>
        <group ref={eyes} position={[0, 0.03, 0.315]}>
          <mesh ref={eyeL} position={[-0.1, 0, 0]} material={eyeMat}>
            <sphereGeometry args={[0.052, 12, 12]} />
          </mesh>
          <mesh ref={eyeR} position={[0.1, 0, 0]} material={eyeMat}>
            <sphereGeometry args={[0.052, 12, 12]} />
          </mesh>
        </group>
        <mesh ref={mouth} position={[0, -0.11, 0.3]}>
          <boxGeometry args={[0.14, 0.035, 0.03]} />
          <meshBasicMaterial color="#00F0FF" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.2, 8]} />
          <meshBasicMaterial color="#00F0FF" transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <mesh ref={antenna} position={[0, 0.54, 0]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color="#00F0FF" toneMapped={false} />
        </mesh>
      </group>

      {/* torso */}
      <mesh position={[0, 0.98, 0]} material={mats.body}>
        <capsuleGeometry args={[0.27, 0.42, 8, 24]} />
      </mesh>
      {/* hologram taper below the torso */}
      <mesh position={[0, 0.42, 0]} material={mats.soft}>
        <coneGeometry args={[0.26, 0.6, 24, 1, true]} />
      </mesh>

      {/* arms */}
      <group ref={armL} position={[-0.37, 1.18, 0]}>
        <mesh position={[0, -0.17, 0]} material={mats.body}>
          <capsuleGeometry args={[0.07, 0.26, 4, 12]} />
        </mesh>
        <mesh position={[0, -0.4, 0]} material={mats.body}>
          <sphereGeometry args={[0.1, 14, 14]} />
        </mesh>
      </group>
      <group ref={armR} position={[0.37, 1.18, 0]}>
        <mesh position={[0, -0.17, 0]} material={mats.body}>
          <capsuleGeometry args={[0.07, 0.26, 4, 12]} />
        </mesh>
        <mesh position={[0, -0.4, 0]} material={mats.body}>
          <sphereGeometry args={[0.1, 14, 14]} />
        </mesh>
      </group>
    </group>
  );
}

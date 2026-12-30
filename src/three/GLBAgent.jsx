import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { agentStore } from '../lib/agentStore.js';
import { agent } from '../data/portfolioData.js';

/* ============================================================================
   RIGGED 3D AGENT (public/models/agent.glb)
   Loads a Mixamo / VRoid GLB, normalises its size (≈1.9 units tall, feet on
   y=0) and cross-fades between the Idle / Wave / Talk clips. If the file is
   missing or broken the parent falls back to the procedural hologram.
   ========================================================================== */

const TARGET_HEIGHT = 1.9;

function disposeTree(root) {
  root.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        Object.keys(m || {}).forEach((k) => {
          if (m[k]?.isTexture) m[k].dispose();
        });
        m?.dispose();
      });
    }
  });
}

export default function GLBAgent({ url, onFallback }) {
  const group = useRef();
  const mixer = useRef(null);
  const actions = useRef({});
  const [loaded, setLoaded] = useState(null); // { root, clips }
  const animation = agentStore.useStore((s) => s.animation);

  // Load once
  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const abs = new URL(url, document.baseURI).href;
    loader.load(
      abs,
      (gltf) => {
        if (cancelled) {
          disposeTree(gltf.scene);
          return;
        }
        const root = gltf.scene;
        root.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = false;
            o.frustumCulled = false;
          }
        });
        setLoaded({ root, clips: gltf.animations || [] });
      },
      undefined,
      (err) => {
        console.warn('[agent] GLB could not be loaded, using hologram fallback.', err?.message ?? err);
        if (!cancelled) onFallback?.();
      },
    );
    return () => {
      cancelled = true;
    };
  }, [url, onFallback]);

  // Normalise scale + build the animation mixer once the scene is in the graph
  useEffect(() => {
    const g = group.current;
    if (!g || !loaded) return;
    const { root, clips } = loaded;

    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const s = size.y > 0 ? TARGET_HEIGHT / size.y : 1;
    root.scale.setScalar(s);
    root.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    g.add(root);

    const find = (re) => clips.find((c) => re.test(c.name)) || null;
    const idle = find(agent.clips.idle) || clips[0] || null;
    const wave = find(agent.clips.wave) || idle;
    const talk = find(agent.clips.talk) || wave || idle;
    const m = new THREE.AnimationMixer(root);
    const make = (clip) => (clip ? m.clipAction(clip) : null);
    actions.current = { idle: make(idle), wave: make(wave), talk: make(talk) };
    mixer.current = m;

    return () => {
      m.stopAllAction();
      g.remove(root);
      disposeTree(root);
      mixer.current = null;
      actions.current = {};
    };
  }, [loaded]);

  // Cross-fade whenever the animation state changes
  useEffect(() => {
    const a = actions.current;
    const target = a[animation] || a.idle;
    if (!target) return;
    Object.values(a).forEach((k) => {
      if (k && k !== target) k.fadeOut(0.3);
    });
    target.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(0.3).play();
  }, [loaded, animation]);

  useFrame((_, dt) => {
    mixer.current?.update(Math.min(dt, 0.1));
  });

  return <group ref={group} />;
}

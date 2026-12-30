import { useEffect, useMemo, useState } from 'react';
import { sceneState } from '../lib/sceneState.js';

/** Global pointer tracking → sceneState (NDC -1..1). No React re-renders. */
export function usePointerTracking() {
  useEffect(() => {
    const onMove = (e) => {
      sceneState.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

/** Boolean "in viewport" flag via IntersectionObserver. */
export function useInView(ref, { rootMargin = '0px', threshold = 0, once = false } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) obs.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, rootMargin, threshold, once]);
  return inView;
}

/** Coarse hardware detection used to scale particle counts and pixel ratio. */
export function usePerformanceTier() {
  return useMemo(() => {
    if (typeof window === 'undefined') return { tier: 'high', particles: 1400, dpr: 1.5, mobile: false };
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    const low = mobile || cores <= 4 || mem <= 4;
    return low
      ? { tier: 'low', particles: 520, dpr: 1.25, mobile }
      : { tier: 'high', particles: 1400, dpr: 1.5, mobile };
  }, []);
}

/** True when WebGL is available (used to decide whether to mount a Canvas). */
export function useWebGLSupport() {
  return useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return false;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    } catch {
      return false;
    }
  }, []);
}

/** Copy-to-clipboard with a 1.6s "copied" flag and a legacy fallback. */
export function useCopy(timeout = 1600) {
  const [copied, setCopied] = useState(false);
  const copy = async (text) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), timeout);
      return true;
    } catch {
      return false;
    }
  };
  return [copied, copy];
}

import { useEffect, useRef } from 'react';

/** Soft cyan glow that follows the cursor (mouse devices only). */
export default function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return undefined;
    let raf = 0;
    let x = -200;
    let y = -200;
    const apply = () => {
      raf = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[5] h-[420px] w-[420px] rounded-full opacity-60 mix-blend-screen"
      style={{
        background: 'radial-gradient(circle, rgba(0,240,255,0.10) 0%, rgba(168,85,247,0.05) 35%, transparent 70%)',
        transform: 'translate3d(-200px,-200px,0)',
        willChange: 'transform',
      }}
    />
  );
}

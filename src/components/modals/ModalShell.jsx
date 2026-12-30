import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Corners } from '../ui/atoms.jsx';

/** Shared chrome for the architecture / animatic dialogs. */
export default function ModalShell({ eyebrow, title, subtitle, accent = '#00F0FF', onClose, children }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <motion.div
        initial={{ y: 30, scale: 0.98, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 20, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="glass-strong relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl sm:rounded-2xl"
      >
        <Corners size={16} width={2} color={accent} />
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/5 bg-ink-900/95 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em]" style={{ color: accent }}>
              {eyebrow}
            </p>
            <h3 id="modal-title" className="mt-1 text-lg font-semibold text-white sm:text-xl">
              {title}
            </h3>
            {subtitle && <p className="mt-1 text-sm text-mist">{subtitle}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-mist transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </motion.div>
    </motion.div>
  );
}

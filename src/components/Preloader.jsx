import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onComplete }) {
  const [frame, setFrame] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 950; // snappy ~1s studio intro

    let rafId;
    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(elapsed / duration, 1);
      setFrame(Math.floor(pct * 24));
      if (pct < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6"
          aria-hidden="true"
        >
          {/* Subtle cinema frame lines */}
          <div className="pointer-events-none absolute inset-6 border border-white/[0.06] sm:inset-10" />

          <div className="relative flex flex-col items-center gap-5 text-center">
            <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.3em] text-zinc-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#2979FF]" />
              <span>00:00:00:{String(frame).padStart(2, '0')}</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="font-display text-2xl font-extrabold tracking-[0.22em] text-white sm:text-4xl"
            >
              SURYA BADRI
            </motion.div>

            <div className="h-[2px] w-44 overflow-hidden bg-zinc-900">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left bg-[#2979FF]"
              />
            </div>

            <span className="font-mono text-[10px] tracking-[0.32em] text-zinc-500 uppercase">
              Crafting Stories Through Motion
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

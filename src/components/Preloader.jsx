import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { PROFILE_INFO } from '../data/portfolioData';
import { EASE_IN_OUT, EASE_OUT } from '../utils/motion';
import { lockScroll, unlockScroll } from '../utils/smoothScroll';

// The curtain's trailing edge sags while it lifts, then settles flat
const CURTAIN_CURVED = 'M0 0 L100 0 Q50 100 0 0 Z';
const CURTAIN_FLAT = 'M0 0 L100 0 Q50 0 0 0 Z';
const CURTAIN_EXIT = { duration: 1, ease: EASE_IN_OUT };

export default function Preloader({ onFinish }) {
  const reduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const duration = reduceMotion ? 400 : 1300;
    const start = performance.now();
    let frameId = 0;
    let timeoutId = 0;

    const tick = (now) => {
      const pct = Math.min((now - start) / duration, 1);
      setProgress(pct);
      if (pct < 1) frameId = requestAnimationFrame(tick);
      else timeoutId = window.setTimeout(() => setVisible(false), 180);
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
    };
  }, [reduceMotion]);

  // Hold the page still while the intro plays
  useEffect(() => {
    if (!visible) return undefined;
    lockScroll();
    return unlockScroll;
  }, [visible]);

  useEffect(() => {
    if (!visible) onFinish?.();
  }, [visible, onFinish]);

  const frame = Math.floor(progress * 24);
  const percent = Math.round(progress * 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          exit={{ y: '-100%', transition: CURTAIN_EXIT }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6"
          aria-hidden="true"
        >
          {/* Cinema frame lines */}
          <div className="pointer-events-none absolute inset-6 border border-white/[0.06] sm:inset-10" />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: '-25%' }}
            animate={{ opacity: 1, y: '0%' }}
            transition={{
              opacity: { duration: 0.3 },
              y: { type: 'spring', stiffness: 80, damping: 11, mass: 0.8 },
            }}
            className="pointer-events-none absolute -top-4 right-[4%] w-16 sm:w-24 lg:w-36 xl:w-40"
          >
            <motion.img
              src="/images/hanging-character.png"
              alt=""
              draggable="false"
              initial={reduceMotion ? false : { rotate: -2.5 }}
              animate={{ rotate: reduceMotion ? 0 : 2.5 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }}
              className="block h-auto w-full origin-[47%_0%]"
            />
          </motion.div>

          {/* Slate metadata */}
          <div className="absolute top-10 left-10 hidden font-mono text-[10px] tracking-[0.3em] text-zinc-600 uppercase sm:block">
            Scene 01 // Take 01
          </div>
          <div className="absolute top-10 right-10 hidden items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-zinc-500 uppercase sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            REC
          </div>
          <div className="absolute right-8 bottom-8 font-display text-6xl font-extrabold text-[#F5EBD0]/[0.06] tabular-nums sm:right-14 sm:bottom-12 sm:text-9xl">
            {String(percent).padStart(3, '0')}
          </div>

          <motion.div
            exit={{ opacity: 0, y: -60, transition: { duration: 0.5, ease: EASE_IN_OUT } }}
            className="relative flex flex-col items-center gap-5 text-center"
          >
            <div className="flex items-center gap-2.5 font-mono text-xs tracking-[0.3em] text-zinc-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#7F011F]" />
              <span>00:00:00:{String(frame).padStart(2, '0')}</span>
            </div>

            <div
              className="font-sans text-2xl font-semibold tracking-tight text-[#F5EBD0] sm:text-4xl"
              style={{ perspective: '600px' }}
            >
              {[...PROFILE_INFO.brandName].map((char, index) => (
                <motion.span
                  key={index}
                  initial={{ opacity: 0, y: '0.6em', rotateX: -90 }}
                  animate={{ opacity: 1, y: '0em', rotateX: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 + index * 0.04, ease: EASE_OUT }}
                  className="inline-block origin-[50%_100%]"
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </div>

            <div className="h-[2px] w-44 overflow-hidden bg-zinc-900">
              <div
                className="h-full origin-left bg-[#7F011F] shadow-[0_0_12px_rgba(127,1,31,0.8)]"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>

            <span className="font-mono text-[10px] tracking-[0.32em] text-zinc-500 uppercase">
              Crafting Stories Through Motion
            </span>
          </motion.div>

          {/* Curved trailing edge of the lifting curtain */}
          <svg
            className="pointer-events-none absolute top-full left-0 h-[22vh] w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <motion.path
              initial={{ d: CURTAIN_CURVED }}
              exit={{ d: CURTAIN_FLAT, transition: CURTAIN_EXIT }}
              fill="#080808"
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

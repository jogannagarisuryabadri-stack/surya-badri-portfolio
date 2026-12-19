import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import useFinePointer from '../../hooks/useFinePointer';

const RING_SPRING = { stiffness: 420, damping: 34, mass: 0.55 };
const INTERACTIVE = 'a, button, [role="button"], [role="tab"], summary, label';

const RING_STATES = {
  default: { width: 34, height: 34, backgroundColor: 'rgba(41, 121, 255, 0)', borderColor: 'rgba(245, 245, 247, 0.5)' },
  link: { width: 58, height: 58, backgroundColor: 'rgba(41, 121, 255, 0.14)', borderColor: 'rgba(83, 147, 255, 0.95)' },
  label: { width: 84, height: 84, backgroundColor: 'rgba(41, 121, 255, 0.94)', borderColor: 'rgba(83, 147, 255, 0)' },
};

const RING_TRANSITION = {
  default: { type: 'spring', stiffness: 320, damping: 26, mass: 0.6 },
  backgroundColor: { duration: 0.25 },
  borderColor: { duration: 0.25 },
  opacity: { duration: 0.2 },
};

/**
 * Studio cursor: an instant dot plus a trailing ring that grows over links and turns
 * into a labelled disc over `[data-cursor]` targets. The native cursor returns inside
 * `[data-native-cursor]` regions (e.g. embedded players). Mouse-only, motion-safe.
 */
export default function CustomCursor() {
  const finePointer = useFinePointer();
  const reduceMotion = useReducedMotion();
  const enabled = finePointer && !reduceMotion;

  const [mode, setMode] = useState('default');
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const suppressed = useRef(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, RING_SPRING);
  const ringY = useSpring(y, RING_SPRING);

  useEffect(() => {
    if (!enabled) return undefined;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const handleMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(!suppressed.current);
    };

    const handleOver = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      suppressed.current = !target || Boolean(target.closest('[data-native-cursor]'));
      if (suppressed.current) {
        setVisible(false);
        return;
      }
      const labelled = target.closest('[data-cursor]');
      if (labelled) {
        setMode('label');
        setLabel(labelled.getAttribute('data-cursor'));
        return;
      }
      setMode(target.closest(INTERACTIVE) ? 'link' : 'default');
    };

    // Leaving the window (or entering an iframe) reports no related target
    const handleOut = (event) => {
      if (!event.relatedTarget) setVisible(false);
    };
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleOver);
    document.addEventListener('pointerout', handleOut);
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleOver);
      document.removeEventListener('pointerout', handleOut);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      <motion.div style={{ x: ringX, y: ringY }} className="absolute top-0 left-0">
        <motion.div
          initial={false}
          animate={{ ...RING_STATES[mode], opacity: visible ? 1 : 0, scale: pressed ? 0.82 : 1 }}
          transition={RING_TRANSITION}
          className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border"
        >
          <AnimatePresence>
            {mode === 'label' && (
              <motion.span
                key={label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="absolute font-mono text-[10px] font-semibold tracking-[0.22em] text-white uppercase"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      <motion.div style={{ x, y }} className="absolute top-0 left-0">
        <motion.div
          initial={false}
          animate={{
            opacity: visible && mode !== 'label' ? 1 : 0,
            scale: mode === 'link' ? 0.5 : 1,
          }}
          transition={{ duration: 0.18 }}
          className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
        />
      </motion.div>
    </div>
  );
}

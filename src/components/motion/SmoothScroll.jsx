import { useEffect } from 'react';
import Lenis from 'lenis';
import { cancelFrame, frame } from 'framer-motion';
import { registerLenis } from '../../utils/smoothScroll';

/**
 * Inertial wheel scrolling. Lenis is ticked from framer-motion's frame loop so scroll
 * position and every scroll-linked animation update in the same frame. Touch keeps
 * native momentum, and Lenis falls back to instant scrolling under reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    registerLenis(lenis);

    const update = ({ timestamp }) => lenis.raf(timestamp);
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}

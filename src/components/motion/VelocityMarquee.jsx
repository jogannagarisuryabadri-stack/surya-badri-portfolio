import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { wrap } from '../../utils/motion';

const COPIES = 4;

/**
 * Endless ticker whose speed and direction follow scroll velocity: scrolling
 * down accelerates it, scrolling up flips it. Idles while offscreen.
 */
export default function VelocityMarquee({ baseVelocity = -2, className = '', children }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { margin: '20% 0px' });
  const baseX = useMotionValue(0);
  const direction = useRef(1);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });

  // Each copy is 1/COPIES of the track, so wrapping by one copy is seamless
  const x = useTransform(baseX, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !inView) return;
    const factor = velocityFactor.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;

    let moveBy = direction.current * baseVelocity * (delta / 1000);
    moveBy += direction.current * moveBy * factor;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div ref={ref} className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div style={{ x }} className="flex shrink-0 flex-nowrap whitespace-nowrap">
        {Array.from({ length: COPIES }).map((_, copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0 || undefined}>
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

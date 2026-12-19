import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-linked 3D entrance: the block starts tipped back in perspective and
 * rises flat as it travels up the viewport (scrubbed by scroll, not time-based).
 */
export default function ScrollTilt({
  rotate = 18,
  scaleFrom = 0.92,
  origin = '50% 100%',
  perspective = 1400,
  offset = ['start end', 'start 0.35'],
  className,
  children,
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const rotateX = useTransform(scrollYProgress, [0, 1], [rotate, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [scaleFrom, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={
        reduceMotion
          ? undefined
          : { rotateX, scale, transformPerspective: perspective, transformOrigin: origin }
      }
    >
      {children}
    </motion.div>
  );
}

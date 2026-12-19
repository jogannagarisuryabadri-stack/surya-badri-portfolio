import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../../utils/motion';

export default function BlurReveal({
  as = 'div',
  x = 0,
  y = 32,
  delay = 0,
  duration = 0.9,
  amount = 0.2,
  className,
  children,
}) {
  const reduceMotion = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      initial={reduceMotion ? false : { opacity: 0, x, y, filter: 'blur(12px)' }}
      // Dropping the filter once settled keeps text crisp and stops it flattening nested 3D layers
      whileInView={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </Component>
  );
}

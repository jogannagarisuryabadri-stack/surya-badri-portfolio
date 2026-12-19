import { useRef } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';
import useFinePointer from '../../hooks/useFinePointer';

const SPRING = { stiffness: 220, damping: 15, mass: 0.45 };

// Pulls its child toward the cursor and springs back on leave. The outer box stays put for stable measuring.
export default function Magnetic({ strength = 0.3, className = 'inline-flex', children }) {
  const ref = useRef(null);
  const finePointer = useFinePointer();
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const handlePointerMove = (event) => {
    if (!finePointer || reduceMotion || event.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * strength);
    y.set((event.clientY - rect.top - rect.height / 2) * strength);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      <motion.div style={{ x, y }} className="inline-flex">
        {children}
      </motion.div>
    </div>
  );
}

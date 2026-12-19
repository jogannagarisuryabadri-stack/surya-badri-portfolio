import { useRef } from 'react';
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { clamp } from '../../utils/motion';

const SPRING = { stiffness: 240, damping: 18, mass: 0.6 };

export default function BubbleTile({ as = 'div', className, children, ...props }) {
  const Component = motion[as];
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const leanX = useSpring(0, SPRING);
  const leanY = useSpring(0, SPRING);
  const hover = useSpring(0, SPRING);

  const x = useTransform(leanX, (v) => v * 6);
  const y = useTransform(leanY, (v) => v * 4);
  const scaleX = useTransform([leanX, hover], ([dx, on]) => 1 + Math.abs(dx) * 0.05 + on * 0.02);
  const scaleY = useTransform(
    [leanX, leanY, hover],
    ([dx, dy, on]) => 1 + Math.abs(dy) * 0.08 - Math.abs(dx) * 0.02 + on * 0.015
  );

  const handlePointerMove = (event) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    leanX.set(clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1));
    leanY.set(clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1));
    hover.set(1);
  };

  const handlePointerLeave = () => {
    leanX.set(0);
    leanY.set(0);
    hover.set(0);
  };

  return (
    <Component
      {...props}
      ref={ref}
      className={className}
      style={{ x, y, scaleX, scaleY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </Component>
  );
}

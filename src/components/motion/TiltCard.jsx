import { createContext, useContext, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

const SPRING = { stiffness: 180, damping: 18, mass: 0.5 };
const PerspectiveContext = createContext(1000);

/**
 * A layer floating `depth` px above its TiltCard. The counter-scale cancels the
 * perspective magnification, so the layer sits pixel-perfect at rest and only
 * reveals its depth (parallax) while the card tilts.
 */
export function TiltLayer({ depth = 40, className = '', children }) {
  const perspective = useContext(PerspectiveContext);
  const scale = (perspective - depth) / perspective;

  return (
    <span
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ transform: `translateZ(${depth}px) scale(${scale})` }}
    >
      {children}
    </span>
  );
}

/**
 * Pointer-driven 3D tilt. Exposes --glare-x / --glare-y / --glare-opacity to
 * descendants (see `.tilt-glare` and `.tilt-spotlight` in index.css).
 */
export default function TiltCard({
  as = 'div',
  max = 8,
  hoverScale = 1.02,
  perspective = 1000,
  className,
  style,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...props
}) {
  const Component = motion[as];
  const ref = useRef(null);
  const bounds = useRef(null);
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const hover = useMotionValue(0);
  const x = useSpring(pointerX, SPRING);
  const y = useSpring(pointerY, SPRING);
  const active = useSpring(hover, SPRING);

  const rotateY = useTransform(x, [0, 1], [-max, max]);
  const rotateX = useTransform(y, [0, 1], [max, -max]);
  const scale = useTransform(active, [0, 1], [1, hoverScale]);
  const glareX = useTransform(x, (v) => `${(v * 100).toFixed(2)}%`);
  const glareY = useTransform(y, (v) => `${(v * 100).toFixed(2)}%`);

  // Measured on enter, before the tilt deforms the box, then corrected for scrolling
  const measure = () => {
    const rect = ref.current.getBoundingClientRect();
    bounds.current = { left: rect.left, top: rect.top + window.scrollY, width: rect.width, height: rect.height };
  };

  const handlePointerEnter = (event) => {
    onPointerEnter?.(event);
    if (!reduceMotion && event.pointerType === 'mouse') measure();
  };

  const handlePointerMove = (event) => {
    onPointerMove?.(event);
    if (reduceMotion || event.pointerType !== 'mouse') return;
    if (!bounds.current) measure();
    const { left, top, width, height } = bounds.current;
    pointerX.set(Math.min(1, Math.max(0, (event.clientX - left) / width)));
    pointerY.set(Math.min(1, Math.max(0, (event.clientY - (top - window.scrollY)) / height)));
    hover.set(1);
  };

  const handlePointerLeave = (event) => {
    onPointerLeave?.(event);
    bounds.current = null;
    pointerX.set(0.5);
    pointerY.set(0.5);
    hover.set(0);
  };

  return (
    <PerspectiveContext.Provider value={perspective}>
      <Component
        ref={ref}
        {...props}
        className={className}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          ...style,
          rotateX,
          rotateY,
          scale,
          transformPerspective: perspective,
          transformStyle: 'preserve-3d',
          '--glare-x': glareX,
          '--glare-y': glareY,
          '--glare-opacity': active,
        }}
      >
        {children}
      </Component>
    </PerspectiveContext.Provider>
  );
}

import { Fragment, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT, clamp, lerp, smoothstep } from '../../utils/motion';

const letterVariants = {
  hidden: { opacity: 0, y: '0.55em', rotateX: -92 },
  shown: (delay) => ({
    opacity: 1,
    y: '0em',
    rotateX: 0,
    transition: { duration: 1.1, delay, ease: EASE_OUT },
  }),
};

/**
 * Letters thicken under the pointer. Pass `reveal` (boolean) to also flip the
 * letters up in 3D, staggered, when it turns true.
 */
export default function WeightText({
  as: Tag = 'span',
  text,
  className,
  reach = 120,
  stroke = 1.4,
  reveal,
  revealDelay = 0,
  stagger = 0.045,
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const animated = reveal !== undefined;

  useEffect(() => {
    const root = ref.current;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!root || reduceMotion || !canHover) return undefined;

    const letters = [...root.querySelectorAll('[data-letter]')];
    const weights = letters.map(() => 0);
    let pointer = null;
    let frame = 0;

    const animate = () => {
      frame = 0;
      // Measure every letter before writing any style, so the browser lays out once per frame
      const centers = letters.map((letter) => {
        const rect = letter.getBoundingClientRect();
        return [rect.left + rect.width / 2, rect.top + rect.height / 2];
      });
      let moving = false;
      letters.forEach((letter, i) => {
        let target = 0;
        if (pointer) {
          const distance = Math.hypot(pointer.x - centers[i][0], pointer.y - centers[i][1]);
          target = smoothstep(clamp(1 - distance / reach, 0, 1));
        }
        weights[i] = lerp(weights[i], target, 0.25);
        if (Math.abs(weights[i] - target) < 0.005) weights[i] = target;
        else moving = true;
        letter.style.webkitTextStroke = weights[i]
          ? `${(stroke * weights[i]).toFixed(3)}px currentColor`
          : '';
      });
      if (moving) frame = requestAnimationFrame(animate);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const handleMove = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    const handleLeave = () => {
      pointer = null;
      schedule();
    };

    root.addEventListener('pointermove', handleMove);
    root.addEventListener('pointerleave', handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('pointermove', handleMove);
      root.removeEventListener('pointerleave', handleLeave);
    };
  }, [text, reach, stroke, reduceMotion]);

  let letterIndex = 0;

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          {wordIndex > 0 ? ' ' : null}
          {/* Words never break apart, even when their letters are animated inline-blocks */}
          <span
            aria-hidden="true"
            className="inline-block whitespace-nowrap"
            style={animated ? { perspective: '640px' } : undefined}
          >
            {[...word].map((char) => {
              const index = letterIndex++;
              return animated ? (
                <motion.span
                  key={index}
                  data-letter
                  custom={revealDelay + index * stagger}
                  variants={letterVariants}
                  initial="hidden"
                  animate={reveal ? 'shown' : 'hidden'}
                  className="inline-block origin-[50%_100%]"
                >
                  {char}
                </motion.span>
              ) : (
                <span key={index} data-letter>
                  {char}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}

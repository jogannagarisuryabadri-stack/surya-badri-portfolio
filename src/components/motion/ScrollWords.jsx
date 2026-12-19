import { Fragment, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const DIM_OPACITY = 0.14;
const OVERLAP = 5;

function Word({ children, index, count, progress }) {
  const from = index / (count + OVERLAP);
  const to = (index + OVERLAP) / (count + OVERLAP);
  const opacity = useTransform(progress, [from, to], [DIM_OPACITY, 1]);

  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

export default function ScrollWords({ as: Tag = 'p', text, className }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  // Words light up as the text rises up the screen, from its top at 88% of the viewport height to its bottom at 58%
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.88', 'end 0.58'],
  });
  const words = text.split(' ');

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, index) => (
        <Fragment key={index}>
          {reduceMotion ? (
            word
          ) : (
            <Word index={index} count={words.length} progress={scrollYProgress}>
              {word}
            </Word>
          )}
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}

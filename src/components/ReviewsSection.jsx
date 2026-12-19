import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { REVIEWS_DATA } from '../data/portfolioData';
import BlurReveal from './motion/BlurReveal';
import ScrollWords from './motion/ScrollWords';

const PIXELS = Array.from({ length: 128 }, (_, index) => ({
  id: index,
  delay: `${(index % 16) * 35 + (Math.floor(index / 16) * 37) % 100}ms`,
}));

export default function ReviewsSection() {
  const railRef = useRef(null);
  const pointerRef = useRef(null);
  const draggedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [position, setPosition] = useState({ current: 1, canPrevious: false, canNext: false });
  const [revealed, setRevealed] = useState(() => new Set());
  const reduceMotion = useReducedMotion();

  const updatePosition = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const step = rail.firstElementChild?.offsetWidth || rail.clientWidth;
    const next = {
      current: Math.min(REVIEWS_DATA.images.length, Math.round(rail.scrollLeft / step) * 2 + 1),
      canPrevious: rail.scrollLeft > 1,
      canNext: rail.scrollLeft < rail.scrollWidth - rail.clientWidth - 1,
    };
    setPosition((previous) =>
      previous.current === next.current && previous.canPrevious === next.canPrevious && previous.canNext === next.canNext
        ? previous
        : next
    );
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(rail);
    updatePosition();
    return () => observer.disconnect();
  }, [updatePosition]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || reduceMotion) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setRevealed((previous) => {
          const next = new Set(previous);
          entries.forEach((entry) => {
            const index = Number(entry.target.getAttribute('data-review-index'));
            if (entry.intersectionRatio >= 0.5) next.add(index);
            else next.delete(index);
          });
          return next;
        });
      },
      { root: rail, threshold: 0.5 }
    );
    Array.from(rail.children).forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [reduceMotion]);

  const moveReview = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    const step = rail.firstElementChild?.offsetWidth || rail.clientWidth;
    rail.scrollTo({
      left: (Math.round(rail.scrollLeft / step) + direction) * step,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  const handlePointerDown = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    draggedRef.current = false;
    pointerRef.current = { id: event.pointerId, x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const distance = event.clientX - pointer.x;
    if (!draggedRef.current && Math.abs(distance) > 6) {
      draggedRef.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (draggedRef.current) {
      event.preventDefault();
      event.currentTarget.scrollLeft = pointer.scrollLeft - distance;
    }
  };

  const finishDrag = () => {
    pointerRef.current = null;
    setDragging(false);
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-80 w-80 rounded-full bg-[#7F011F]/[0.07] blur-[120px]"
      />
      <div className="studio-container relative">
        <BlurReveal
          y={24}
          duration={0.9}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{REVIEWS_DATA.eyebrow}</span>
            </div>
            <div id="reviews-heading">
              <ScrollWords
                as="h2"
                text={REVIEWS_DATA.heading}
                className="font-display text-3xl font-extrabold tracking-tight text-[#F5EBD0] sm:text-5xl"
              />
            </div>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-400 sm:text-base">
            {REVIEWS_DATA.subheading}
          </p>
        </BlurReveal>

        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase sm:text-xs">
            Drag or swipe to explore
          </p>
          <div className="flex items-center gap-3">
            <span aria-live="polite" aria-atomic="true" className="font-mono text-xs text-zinc-400 tabular-nums">
              {String(position.current).padStart(2, '0')} / {REVIEWS_DATA.images.length}
            </span>
            <button
              type="button"
              onClick={() => moveReview(-1)}
              disabled={!position.canPrevious}
              aria-label="Previous reviews"
              aria-controls="reviews-carousel"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 text-[#F5EBD0] transition-colors hover:border-[#7F011F] hover:bg-[#7F011F]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD0] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => moveReview(1)}
              disabled={!position.canNext}
              aria-label="Next reviews"
              aria-controls="reviews-carousel"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 text-[#F5EBD0] transition-colors hover:border-[#7F011F] hover:bg-[#7F011F]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBD0] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            id="reviews-carousel"
            ref={railRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Community reviews"
            tabIndex={0}
            data-lenis-prevent-horizontal
            onScroll={updatePosition}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={() => {
              finishDrag();
              draggedRef.current = false;
            }}
            onLostPointerCapture={finishDrag}
            onDragStart={(event) => event.preventDefault()}
            onClickCapture={(event) => {
              if (draggedRef.current) {
                event.preventDefault();
                event.stopPropagation();
                draggedRef.current = false;
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                moveReview(event.key === 'ArrowLeft' ? -1 : 1);
              }
            }}
            style={dragging ? { scrollSnapType: 'none' } : undefined}
            className="reviews-scrollbar grid snap-x snap-mandatory grid-flow-col grid-rows-2 auto-cols-[100%] gap-y-4 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-3 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EBD0] md:auto-cols-[50%] md:gap-y-5"
          >
            {REVIEWS_DATA.images.map((review, index) => (
              <div
                key={review.imageUrl}
                data-review-index={index}
                className={`snap-start pr-4 last:pr-0 md:pr-5 md:last:pr-0 ${revealed.has(index) ? 'review-visible' : ''}`}
              >
                <BlurReveal
                  y={20}
                  duration={0.7}
                  delay={(index % 2) * 0.08}
                  amount={0.15}
                  className="h-full"
                >
                  <a
                    href={review.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open full-size ${review.alt} (opens in a new tab)`}
                    className="group relative block h-full overflow-hidden rounded-sm border border-[#7F011F]/40 bg-[#18090D] p-3 transition-[transform,border-color,box-shadow] duration-300 hover:border-[#7F011F] hover:shadow-[0_16px_40px_rgba(127,1,31,0.12)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EBD0] motion-safe:hover:-translate-y-1 sm:p-4"
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-500 uppercase">
                      <span>Community Note // {String(index + 1).padStart(2, '0')}</span>
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#F5EBD0]" />
                    </div>
                    <img
                      src={review.imageUrl}
                      alt={review.alt}
                      width={review.width}
                      height={review.height}
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                      className="block h-auto w-full rounded-[2px]"
                    />
                    {!reduceMotion && (
                      <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-16 grid-rows-8 gap-px overflow-hidden rounded-sm">
                        {PIXELS.map((pixel) => (
                          <span key={pixel.id} className="review-pixel" style={{ transitionDelay: pixel.delay }} />
                        ))}
                      </span>
                    )}
                  </a>
                </BlurReveal>
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="review-pixel-edge review-pixel-edge-left" />
          <div aria-hidden="true" className="review-pixel-edge review-pixel-edge-right" />
        </div>
      </div>
    </section>
  );
}

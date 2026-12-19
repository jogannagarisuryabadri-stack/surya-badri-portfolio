import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Play,
  ArrowDownRight,
  ArrowUpRight,
  Mail,
  Sparkles,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  Film,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import useMediaQuery from '../hooks/useMediaQuery';
import { EASE_OUT } from '../utils/motion';
import { scrollToTarget } from '../utils/smoothScroll';
import Magnetic from './motion/Magnetic';
import WeightText from './motion/WeightText';
import ParticleField from './webgl/ParticleField';

const STAGE_PERSPECTIVE = 1200;
const LAYER_DEPTH = 54;
// Floats the reel UI above the card; the counter-scale cancels perspective magnification at rest
const LAYER_TRANSFORM = `translateZ(${LAYER_DEPTH}px) scale(${
  (STAGE_PERSPECTIVE - LAYER_DEPTH) / STAGE_PERSPECTIVE
})`;

const POINTER_SPRING = { stiffness: 80, damping: 20, mass: 0.7 };
const CARD_TRANSITION = {
  type: 'spring',
  stiffness: 120,
  damping: 20,
  mass: 0.9,
  opacity: { duration: 0.45, ease: EASE_OUT },
};

// Coverflow slot by distance from the active reel; reels two steps away wait invisibly in depth
const SLOTS = [
  { x: 0, z: 0, rotateY: 0, scale: 1, opacity: 1 },
  { x: 60, z: -210, rotateY: -38, scale: 0.84, opacity: 1 },
  { x: 100, z: -400, rotateY: -52, scale: 0.7, opacity: 0 },
];

function getSlot(offset) {
  const slot = SLOTS[Math.min(Math.abs(offset), 2)];
  const side = offset < 0 ? -1 : 1;
  return {
    x: `${side * slot.x}%`,
    z: slot.z,
    rotateY: side * slot.rotateY,
    scale: slot.scale,
    opacity: slot.opacity,
  };
}

function getCircularOffset(index, activeIndex, total) {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

const introVariants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(12px)' },
  shown: (order = 0) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.95, delay: 0.3 + order * 0.09, ease: EASE_OUT },
    transitionEnd: { filter: 'none' },
  }),
};

const counterVariants = {
  enter: (direction) => ({ y: direction > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { y: '0%', opacity: 1 },
  exit: (direction) => ({ y: direction > 0 ? '-100%' : '100%', opacity: 0 }),
};

export default function HeroSection({
  reels = [],
  onSelectReel,
  onExploreShortForm,
  introReady = true,
}) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const pannedRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  // Pointer position across the hero, -1..1 on each axis
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const presence = useMotionValue(0);
  const pointerX = useSpring(rawX, POINTER_SPRING);
  const pointerY = useSpring(rawY, POINTER_SPRING);
  const glareOpacity = useSpring(presence, POINTER_SPRING);

  const stageRotateY = useTransform(pointerX, [-1, 1], [-10, 10]);
  const stageRotateX = useTransform(pointerY, [-1, 1], [7, -7]);
  const copyX = useTransform(pointerX, [-1, 1], [12, -12]);
  const copyY = useTransform(pointerY, [-1, 1], [8, -8]);
  const glareX = useTransform(pointerX, (v) => `${50 + v * 45}%`);
  const glareY = useTransform(pointerY, (v) => `${50 + v * 45}%`);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const gridY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const totalReels = reels.length;
  const introState = introReady ? 'shown' : 'hidden';
  const depthMotion = isDesktop && !reduceMotion;

  // Keep keyboard focus on the front reel as the carousel turns
  useEffect(() => {
    const stage = stageRef.current;
    if (stage?.contains(document.activeElement)) {
      stage.querySelector('[data-active="true"]')?.focus({ preventScroll: true });
    }
  }, [activeIndex]);

  const handlePointerMove = (event) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const rect = sectionRef.current.getBoundingClientRect();
    rawX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    rawY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
    presence.set(1);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    presence.set(0);
  };

  const handleStep = (step) => {
    if (totalReels <= 1) return;
    setDirection(step);
    setActiveIndex((prev) => (prev + step + totalReels) % totalReels);
  };

  const handleJumpTo = (idx) => {
    if (idx === activeIndex || totalReels === 0) return;
    setDirection(idx > activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const handleCardClick = (event, offset, reel) => {
    // A drag that ends on a card must not also count as a click; keyboard activations (detail 0) never are
    const fromPan = pannedRef.current && event.detail !== 0;
    pannedRef.current = false;
    if (fromPan) return;
    if (offset === 0) onSelectReel(reel);
    else handleStep(offset < 0 ? -1 : 1);
  };

  const handlePanEnd = (_, info) => {
    const { x, y } = info.offset;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y)) handleStep(x < 0 ? 1 : -1);
    // Any click produced by this drag fires before the timer; swipes that produce no click must not leave the flag set
    window.setTimeout(() => {
      pannedRef.current = false;
    }, 0);
  };

  const handleStageKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    handleStep(event.key === 'ArrowRight' ? 1 : -1);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#080808] pt-24 pb-12 sm:pt-28 lg:pt-24 lg:pb-10"
    >
      {/* Real-time WebGL particle terrain */}
      <ParticleField className="hero-field-mask pointer-events-none absolute inset-x-0 top-0 h-[100svh] lg:h-full" />

      {/* Architectural grid & ambient studio aura */}
      <motion.div
        style={{ y: gridY }}
        className="studio-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[#7F011F]/[0.08] blur-[140px]"
      />

      <motion.div
        style={depthMotion ? { y: contentY, scale: contentScale, opacity: contentOpacity } : undefined}
        className="studio-container relative z-10"
      >
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Editorial Column */}
          <motion.div
            style={depthMotion ? { x: copyX, y: copyY } : undefined}
            className="relative lg:col-span-6"
          >
            {/* Shade that travels with the copy, keeping it legible over the terrain at every breakpoint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10 bg-[radial-gradient(closest-side,rgba(8,8,8,0.78),rgba(8,8,8,0.5)_55%,transparent)] sm:-inset-x-16"
            />
            {/* Eyebrow Tagline */}
            <motion.div
              variants={introVariants}
              custom={0}
              initial="hidden"
              animate={introState}
              className="mb-5 inline-flex items-center gap-2.5 rounded-sm border border-white/10 bg-white/[0.03] px-3 py-1.5 backdrop-blur-sm"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7F011F] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#7F011F]" />
              </span>
              <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-300 uppercase">
                {PROFILE_INFO.tagline}
              </span>
            </motion.div>

            {/* Oversized Hero Heading — letters flip up in 3D, then thicken under the pointer */}
            <h1 className="font-sans text-[clamp(1.5rem,8.5vw,4.5rem)] leading-[1.05] font-bold tracking-tight whitespace-nowrap text-left text-[#F5EBD0] lg:text-[clamp(2rem,4.5vw,4.5rem)]">
              <WeightText
                text={PROFILE_INFO.heroTitle}
                reach={180}
                stroke={1.8}
                reveal={introReady}
                revealDelay={0.15}
                stagger={0.05}
              />
            </h1>

            {/* Subtitle */}
            <motion.p
              variants={introVariants}
              custom={3}
              initial="hidden"
              animate={introState}
              className="mt-4 font-mono text-xs tracking-[0.24em] text-[#F5EBD0] uppercase [text-shadow:0_0_14px_#080808,0_0_4px_#080808] sm:text-sm"
            >
              {PROFILE_INFO.heroSubtitle}
            </motion.p>

            {/* Supporting Copy */}
            <motion.p
              variants={introVariants}
              custom={4}
              initial="hidden"
              animate={introState}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 [text-shadow:0_0_16px_#080808,0_0_4px_#080808] sm:text-lg"
            >
              {PROFILE_INFO.heroSupportingText}
            </motion.p>

            {/* Experience & Software Spec Strip */}
            <motion.div
              variants={introVariants}
              custom={5}
              initial="hidden"
              animate={introState}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200 backdrop-blur-sm transition-colors duration-300 hover:border-[#7F011F]/50">
                <Clock className="h-3.5 w-3.5 text-[#F5EBD0]" />
                {PROFILE_INFO.experience}
              </span>
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200 backdrop-blur-sm transition-colors duration-300 hover:border-[#7F011F]/50">
                <Sparkles className="h-3.5 w-3.5 text-[#F5EBD0]" />
                Adobe After Effects
              </span>
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200 backdrop-blur-sm transition-colors duration-300 hover:border-[#7F011F]/50">
                <Layers className="h-3.5 w-3.5 text-[#F5EBD0]" />
                Adobe Premiere Pro
              </span>
            </motion.div>

            {/* Primary Action Buttons */}
            <motion.div
              variants={introVariants}
              custom={6}
              initial="hidden"
              animate={introState}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#work')}
                  className="btn-shine group inline-flex cursor-pointer items-center gap-2.5 rounded-sm bg-[#7F011F] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#F5EBD0] uppercase transition-all duration-300 hover:shadow-[0_0_32px_rgba(127,1,31,0.45)]"
                >
                  <span>EXPLORE MY WORK</span>
                  <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>
              </Magnetic>

              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={() => scrollToTarget('#contact')}
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm border border-white/20 bg-white/[0.02] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.18em] text-[#F5EBD0] uppercase backdrop-blur-sm transition-all duration-300 hover:border-[#7F011F] hover:bg-white/[0.06]"
                >
                  <Mail className="h-4 w-4 text-[#F5EBD0]" />
                  <span>LET&apos;S CONNECT</span>
                </button>
              </Magnetic>
            </motion.div>
          </motion.div>

          {/* Right Column: 3D Coverflow of Featured 9:16 Reels */}
          <motion.div
            initial={{ opacity: 0, x: 80, rotateY: -32, scale: 0.88 }}
            animate={introReady ? { opacity: 1, x: 0, rotateY: 0, scale: 1 } : undefined}
            transition={{ duration: 1.4, delay: 0.35, ease: EASE_OUT }}
            style={{ transformPerspective: 1400 }}
            className="flex flex-col items-center lg:col-span-6"
          >
            {totalReels > 0 && (
              <div className="flex w-full max-w-[315px] flex-col items-center sm:max-w-[350px] lg:max-w-[min(360px,38vh)] xl:max-w-[min(395px,40vh)]">
                {/* Top Label + Counter */}
                <div className="mb-3.5 flex w-full min-w-[260px] items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2">
                    <Film className="h-3.5 w-3.5 shrink-0 text-[#F5EBD0]" />
                    <span className="font-mono text-xs font-semibold tracking-[0.22em] whitespace-nowrap text-[#F5EBD0] uppercase">
                      FEATURED REELS
                    </span>
                  </div>
                  <span className="sr-only" aria-live="polite">
                    Reel {activeIndex + 1} of {totalReels}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#7F011F]/35 bg-[#7F011F]/10 px-2.5 py-1 font-mono text-xs font-medium tracking-[0.14em] whitespace-nowrap text-[#F5EBD0]"
                  >
                    <span className="relative inline-flex overflow-hidden">
                      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                        <motion.span
                          key={activeIndex}
                          custom={direction}
                          variants={counterVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{ duration: 0.4, ease: EASE_OUT }}
                          className="inline-block"
                        >
                          {String(activeIndex + 1).padStart(2, '0')}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <span>/ {String(totalReels).padStart(2, '0')}</span>
                  </span>
                </div>

                {/* 3D Stage: tilts toward the pointer; swipe, drag, or arrow keys turn the carousel */}
                <div className="relative w-full px-3 py-2" style={{ perspective: STAGE_PERSPECTIVE }}>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-2xl bg-[#7F011F]/15 blur-2xl"
                  />

                  <motion.div
                    ref={stageRef}
                    onKeyDown={handleStageKeyDown}
                    onPointerDownCapture={() => {
                      pannedRef.current = false;
                    }}
                    onPanStart={() => {
                      pannedRef.current = true;
                    }}
                    onPanEnd={handlePanEnd}
                    style={{
                      rotateX: stageRotateX,
                      rotateY: stageRotateY,
                      transformStyle: 'preserve-3d',
                      touchAction: 'pan-y',
                      '--glare-x': glareX,
                      '--glare-y': glareY,
                      '--glare-opacity': glareOpacity,
                    }}
                    className="relative aspect-[9/16] w-full"
                  >
                    {reels.map((reel, index) => {
                      const offset = getCircularOffset(index, activeIndex, totalReels);
                      if (Math.abs(offset) > 2) return null;
                      const isActive = offset === 0;

                      return (
                        <motion.button
                          key={reel.id}
                          type="button"
                          data-active={isActive}
                          data-cursor={isActive ? 'Play' : offset < 0 ? 'Prev' : 'Next'}
                          tabIndex={isActive ? 0 : -1}
                          aria-hidden={isActive ? undefined : true}
                          aria-label={`Play ${reel.title}`}
                          onClick={(event) => handleCardClick(event, offset, reel)}
                          initial={false}
                          animate={getSlot(offset)}
                          transition={CARD_TRANSITION}
                          style={{ transformStyle: 'preserve-3d' }}
                          className="group/card absolute inset-0 block cursor-pointer rounded-md text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD0]"
                        >
                          {/* Thumbnail plane */}
                          <span
                            className={`absolute inset-0 overflow-hidden rounded-md border bg-[#08080A] transition-[border-color,box-shadow] duration-500 ${
                              isActive
                                ? 'border-white/20 shadow-[0_40px_100px_rgba(0,0,0,0.9),0_0_40px_rgba(127,1,31,0.18)]'
                                : 'border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.75)]'
                            }`}
                          >
                            <img
                              src={reel.thumbnail}
                              alt=""
                              draggable="false"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
                            />
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-[#080808]/45" />
                            {isActive && <span className="tilt-glare pointer-events-none absolute inset-0" />}
                            <span
                              className={`pointer-events-none absolute inset-0 bg-[#05060A] transition-opacity duration-500 ${
                                isActive ? 'opacity-0' : 'opacity-60'
                              }`}
                            />
                          </span>

                          {/* Floating UI layer, lifted off the thumbnail in 3D */}
                          <span
                            className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                            style={{ transform: LAYER_TRANSFORM }}
                          >
                            {/* Motion-Graphics Viewfinder Brackets */}
                            <span className="absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t border-l border-[#7F011F]/70" />
                            <span className="absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t border-r border-[#7F011F]/70" />
                            <span className="absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-[#7F011F]/70" />
                            <span className="absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r border-b border-[#7F011F]/70" />

                            {/* Top Metadata Strip */}
                            <span className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-zinc-200 uppercase backdrop-blur-md">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#7F011F]" />
                                9:16 REEL
                              </span>
                              <span className="rounded-sm border border-white/15 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-zinc-300 backdrop-blur-md">
                                {reel.duration}
                              </span>
                            </span>

                            {/* Center Play Trigger */}
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-[#080808]/75 text-[#F5EBD0] shadow-[0_0_36px_rgba(127,1,31,0.4)] backdrop-blur-md transition-all duration-300 group-hover/card:scale-110 group-hover/card:border-[#7F011F] group-hover/card:bg-[#7F011F] sm:h-20 sm:w-20">
                                <Play className="ml-0.5 h-7 w-7 fill-current" />
                              </span>
                            </span>

                            {/* Bottom Title Overlay */}
                            <span className="absolute right-4 bottom-4 left-4 block">
                              <span className="block font-mono text-[10px] tracking-[0.2em] text-[#F5EBD0] uppercase">
                                Click To Play
                              </span>
                              <span className="mt-0.5 block font-display text-base leading-snug font-bold text-[#F5EBD0] sm:text-lg">
                                {reel.title}
                              </span>
                            </span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                </div>

                {/* Touch-Friendly Prev / Dots / Next Control Bar */}
                <div className="relative z-10 mt-5 flex w-full items-center justify-between gap-2.5 rounded-sm border border-white/12 bg-[#0B0B0E]/90 px-2.5 py-2 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous reel"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-200 transition-colors hover:border-[#7F011F] hover:bg-[#7F011F]/20 hover:text-[#F5EBD0]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  {/* Reel Progress Indicator Ticks */}
                  <div
                    className="flex flex-1 items-center justify-center gap-1"
                    role="tablist"
                    aria-label="Select featured reel"
                  >
                    {reels.map((reel, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={reel.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Show reel ${idx + 1}: ${reel.title}`}
                          onClick={() => handleJumpTo(idx)}
                          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                            isActive
                              ? 'w-5 bg-[#7F011F] shadow-[0_0_10px_rgba(127,1,31,0.6)]'
                              : 'w-1.5 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next reel"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-200 transition-colors hover:border-[#7F011F] hover:bg-[#7F011F]/20 hover:text-[#F5EBD0]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Explore All Short-Form Videos Link */}
                <button
                  type="button"
                  onClick={onExploreShortForm}
                  className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-[#F5EBD0] uppercase transition-colors hover:text-[#F5EBD0]"
                >
                  <span>EXPLORE ALL SHORT-FORM VIDEOS</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Bottom Scroll Cue */}
        <motion.div
          variants={introVariants}
          custom={8}
          initial="hidden"
          animate={introState}
          className="mt-12 hidden items-center justify-between border-t border-white/[0.07] pt-5 sm:flex"
        >
          <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-500 uppercase">
            00 // SELECTED CREATIVE STUDIO PORTFOLIO
          </span>
          <button
            type="button"
            onClick={() => scrollToTarget('#work')}
            className="group inline-flex cursor-pointer items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-zinc-400 uppercase transition-colors hover:text-[#F5EBD0]"
          >
            <span>Scroll to Selected Work</span>
            <span aria-hidden="true" className="scroll-cue relative h-6 w-px overflow-hidden bg-white/15" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}

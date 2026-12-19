import { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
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

const reelSlideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 36 : -36,
    scale: 0.97,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -36 : 36,
    scale: 0.97,
    transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
  }),
};

export default function HeroSection({
  reels = [],
  onSelectReel,
  onExploreShortForm,
}) {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgParallax = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  const totalReels = reels.length;
  const currentReel = totalReels > 0 ? reels[activeIndex % totalReels] : null;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#080808] pt-24 pb-12 sm:pt-28 lg:pt-24 lg:pb-10"
    >
      {/* Subtle architectural grid & ambient electric-blue studio aura */}
      <motion.div
        style={{ y: bgParallax }}
        className="studio-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[#2979FF]/[0.08] blur-[140px]"
      />

      <div className="studio-container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6">
            {/* Eyebrow Tagline */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-sm border border-white/10 bg-white/[0.03] px-3 py-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#2979FF]" />
              <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-300 uppercase">
                {PROFILE_INFO.tagline}
              </span>
            </motion.div>

            {/* Oversized Hero Heading */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-5xl leading-[0.94] font-extrabold tracking-tight text-white sm:text-7xl xl:text-[5.5rem]"
              >
                {PROFILE_INFO.name}
              </motion.h1>
            </div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-4 font-mono text-xs tracking-[0.24em] text-[#5393FF] uppercase sm:text-sm"
            >
              {PROFILE_INFO.heroSubtitle}
            </motion.p>

            {/* Supporting Copy */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.52 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg"
            >
              {PROFILE_INFO.heroSupportingText}
            </motion.p>

            {/* Experience & Software Spec Strip */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.62 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200">
                <Clock className="h-3.5 w-3.5 text-[#2979FF]" />
                {PROFILE_INFO.experience}
              </span>
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200">
                <Sparkles className="h-3.5 w-3.5 text-[#2979FF]" />
                Adobe After Effects
              </span>
              <span className="inline-flex items-center gap-2 rounded-sm border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-zinc-200">
                <Layers className="h-3.5 w-3.5 text-[#2979FF]" />
                Adobe Premiere Pro
              </span>
            </motion.div>

            {/* Primary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.72 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-sm bg-[#2979FF] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase transition-all duration-300 hover:bg-[#3B86FF] hover:shadow-[0_0_32px_rgba(41,121,255,0.45)]"
              >
                <span>EXPLORE MY WORK</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm border border-white/20 bg-transparent px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.18em] text-white uppercase transition-all duration-300 hover:border-[#2979FF] hover:bg-white/[0.04]"
              >
                <Mail className="h-4 w-4 text-[#5393FF]" />
                <span>LET&apos;S CONNECT</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Single Cinematic Layered 9:16 Reel Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center lg:col-span-6"
          >
            {currentReel && (
              <div className="flex w-full max-w-[315px] flex-col items-center sm:max-w-[350px] lg:max-w-[min(360px,38vh)] xl:max-w-[min(395px,40vh)]">
                {/* Top Label + Counter */}
                <div className="mb-3.5 flex w-full items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Film className="h-3.5 w-3.5 text-[#2979FF]" />
                    <span className="font-mono text-xs font-semibold tracking-[0.22em] text-white uppercase">
                      FEATURED REELS
                    </span>
                  </div>
                  <span
                    aria-live="polite"
                    className="rounded-sm border border-[#2979FF]/35 bg-[#2979FF]/10 px-2.5 py-1 font-mono text-xs font-medium tracking-[0.14em] text-[#7FB0FF]"
                  >
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(totalReels).padStart(2, '0')}
                  </span>
                </div>

                {/* Layered Tilted Backdrop Stack + Main 9:16 Frame */}
                <div className="relative w-full px-3 py-2">
                  {/* Ambient electric-blue glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 rounded-2xl bg-[#2979FF]/15 blur-2xl"
                  />

                  {/* Back Layer 1: Tilted left motion frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 -rotate-6 rounded-md border border-[#2979FF]/30 bg-[#0D101A]/90 shadow-2xl transition-transform duration-500"
                  />

                  {/* Back Layer 2: Tilted right slate frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rotate-3 rounded-md border border-white/12 bg-[#0E0E13]/95 shadow-2xl"
                  />

                  {/* Main Foreground 9:16 Cinema Frame */}
                  <div className="group/frame relative overflow-hidden rounded-md border border-white/20 bg-[#08080A] shadow-[0_32px_90px_rgba(0,0,0,0.9)] transition-transform duration-500 sm:-rotate-1 sm:hover:rotate-0">
                    <AnimatePresence mode="wait" custom={direction}>
                      <motion.button
                        key={currentReel.id}
                        custom={direction}
                        variants={reelSlideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        type="button"
                        onClick={() => onSelectReel(currentReel)}
                        aria-label={`Play ${currentReel.title}`}
                        className="relative block aspect-[9/16] w-full cursor-pointer overflow-hidden bg-[#08080A] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2979FF]"
                      >
                        <img
                          src={currentReel.thumbnail}
                          alt={currentReel.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/frame:scale-[1.04]"
                        />

                        {/* Vignette gradient */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-[#080808]/45" />

                        {/* Motion-Graphics Viewfinder Brackets */}
                        <span className="pointer-events-none absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t border-l border-[#5393FF]/70" />
                        <span className="pointer-events-none absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t border-r border-[#5393FF]/70" />
                        <span className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-[#5393FF]/70" />
                        <span className="pointer-events-none absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r border-b border-[#5393FF]/70" />

                        {/* Top Metadata Strip */}
                        <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-zinc-200 uppercase backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#2979FF]" />
                            9:16 REEL
                          </span>
                          <span className="rounded-sm border border-white/15 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-zinc-300 backdrop-blur-md">
                            {currentReel.duration}
                          </span>
                        </div>

                        {/* Center Play Trigger */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-[#080808]/75 text-white shadow-[0_0_36px_rgba(41,121,255,0.4)] backdrop-blur-md transition-all duration-300 group-hover/frame:scale-110 group-hover/frame:border-[#2979FF] group-hover/frame:bg-[#2979FF] sm:h-20 sm:w-20">
                            <Play className="ml-0.5 h-7 w-7 fill-current" />
                          </span>
                        </div>

                        {/* Bottom Title Overlay */}
                        <div className="absolute right-4 bottom-4 left-4">
                          <p className="font-mono text-[10px] tracking-[0.2em] text-[#7FB0FF] uppercase">
                            Click To Play
                          </p>
                          <p className="mt-0.5 font-display text-base leading-snug font-bold text-white sm:text-lg">
                            {currentReel.title}
                          </p>
                        </div>
                      </motion.button>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Touch-Friendly Prev / Dots / Next Control Bar */}
                <div className="mt-4 flex w-full items-center justify-between gap-2.5 rounded-sm border border-white/12 bg-[#0B0B0E]/90 px-2.5 py-2 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous reel"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-200 transition-colors hover:border-[#2979FF] hover:bg-[#2979FF]/20 hover:text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  {/* 10 Reel Progress Indicator Ticks */}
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
                              ? 'w-5 bg-[#2979FF] shadow-[0_0_10px_rgba(41,121,255,0.6)]'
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
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-200 transition-colors hover:border-[#2979FF] hover:bg-[#2979FF]/20 hover:text-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Explore All Short-Form Videos Link */}
                <button
                  type="button"
                  onClick={onExploreShortForm}
                  className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-[#5393FF] uppercase transition-colors hover:text-white"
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.7 }}
          className="mt-12 hidden items-center justify-between border-t border-white/[0.07] pt-5 sm:flex"
        >
          <span className="font-mono text-[11px] tracking-[0.22em] text-zinc-500 uppercase">
            00 // SELECTED CREATIVE STUDIO PORTFOLIO
          </span>
          <button
            type="button"
            onClick={() => scrollToSection('work')}
            className="cursor-pointer font-mono text-[11px] tracking-[0.22em] text-zinc-400 uppercase transition-colors hover:text-[#2979FF]"
          >
            Scroll to Selected Work ↓
          </button>
        </motion.div>
      </div>
    </section>
  );
}

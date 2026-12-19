import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Aperture, CheckCircle2, Mail } from 'lucide-react';
import { ABOUT_DATA, PROFILE_INFO } from '../data/portfolioData';
import BlurReveal from './motion/BlurReveal';
import ScrollWords from './motion/ScrollWords';
import TiltCard, { TiltLayer } from './motion/TiltCard';

export default function AboutSection() {
  const photoRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ['start end', 'end start'],
  });
  // The portrait drifts inside its frame like a window onto a deeper scene
  const photoY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] py-24 sm:py-32"
    >
      <div className="studio-container">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left Personal Photograph Column */}
          <BlurReveal
            x={-32}
            duration={1}
            amount={0.25}
            className="mx-auto w-full max-w-md lg:col-span-5 lg:mx-0 lg:max-w-lg"
          >
            <TiltCard
              max={7}
              hoverScale={1.015}
              className="relative rounded-md border border-white/15 bg-[#0E0E11] shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
            >
              <div
                ref={photoRef}
                className="relative aspect-[4/5]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="absolute inset-0 overflow-hidden rounded-t-md bg-[#0A0A0D]">
                  <motion.img
                    src={ABOUT_DATA.imageUrl}
                    alt="Surya Badri — Freelance Video Editor"
                    loading="lazy"
                    decoding="async"
                    style={reduceMotion ? undefined : { y: photoY }}
                    className="h-full w-full scale-[1.12] object-cover object-[50%_82%]"
                  />
                  {/* Subtle dark studio edge integration without altering face */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/20 opacity-80" />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
                  <div className="tilt-glare pointer-events-none absolute inset-0" />
                </div>

                {/* Identity nameplate floats in front of the portrait */}
                <TiltLayer depth={46}>
                  <span className="absolute right-4 bottom-4 left-4 flex items-end justify-between">
                    <span>
                      <span className="block font-display text-lg font-bold tracking-wide text-[#F5EBD0]">
                        {PROFILE_INFO.name}
                      </span>
                      <span className="block font-mono text-[11px] tracking-[0.18em] text-[#F5EBD0] uppercase">
                        {PROFILE_INFO.profession}
                      </span>
                    </span>
                    <span className="rounded-sm border border-[#7F011F]/40 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-md">
                      {PROFILE_INFO.experienceShort}
                    </span>
                  </span>
                </TiltLayer>
              </div>

              {/* Studio Timeline Ruler Footer — bars pulse like a live audio meter */}
              <div className="rounded-b-md border-t border-white/10 bg-[#0B0B0E] px-5 py-4">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                  <span>EDITOR PROFILE // SURYA BADRI</span>
                  <span className="text-[#F5EBD0]">AE · PR</span>
                </div>
                <div className="flex h-3.5 items-end gap-1.5" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <span
                      key={i}
                      style={{ animationDelay: `${-((i * 0.37) % 1.4).toFixed(2)}s` }}
                      className={`meter-bar block w-full rounded-t-xs ${
                        i % 7 === 0
                          ? 'h-3.5 bg-[#7F011F]'
                          : i % 3 === 0
                            ? 'h-2.5 bg-zinc-600'
                            : 'h-1.5 bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </TiltCard>

            {/* Key Studio Metrics */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {ABOUT_DATA.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-sm border border-white/10 bg-[#0C0C0F] px-3.5 py-3.5 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#7F011F]/40 hover:shadow-[0_14px_30px_rgba(127,1,31,0.12)]"
                >
                  <p className="font-display text-base font-bold text-[#F5EBD0] sm:text-lg">
                    {item.value}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </BlurReveal>

          {/* Right Editorial Copy Column */}
          <BlurReveal
            x={32}
            duration={1}
            amount={0.25}
            className="lg:col-span-7"
          >
            <div className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
              <Aperture className="h-3.5 w-3.5" />
              <span>{ABOUT_DATA.eyebrow}</span>
            </div>

            <ScrollWords
              as="h2"
              text={ABOUT_DATA.heading}
              className="font-display text-3xl font-extrabold tracking-tight text-[#F5EBD0] sm:text-5xl"
            />

            <div className="mt-7 max-w-2xl space-y-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
              {ABOUT_DATA.paragraphs.map((text, idx) => (
                <BlurReveal key={idx} as="p" y={20} delay={idx * 0.1}>
                  {text}
                </BlurReveal>
              ))}
            </div>

            {/* Editing Specialties */}
            <div className="mt-10 border-t border-white/10 pt-8">
              <h3 className="mb-4 font-mono text-xs tracking-[0.2em] text-zinc-400 uppercase">
                Editing Specialties
              </h3>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ABOUT_DATA.specialties.map((item, idx) => (
                  <BlurReveal
                    key={item}
                    as="li"
                    y={12}
                    delay={idx * 0.05}
                    className="flex items-center gap-2.5 text-sm text-zinc-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5EBD0]" />
                    <span>{item}</span>
                  </BlurReveal>
                ))}
              </ul>
            </div>

            {/* Direct Email Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-white/10 bg-[#0B0B0E] px-5 py-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                  Freelance Inquiries
                </p>
                <p className="mt-0.5 font-mono text-xs text-zinc-200 sm:text-sm">
                  {PROFILE_INFO.email}
                </p>
              </div>
              <a
                href={`mailto:${PROFILE_INFO.email}?subject=Project%20Inquiry%20%E2%80%94%20Surya%20Badri`}
                className="inline-flex items-center gap-2 rounded-sm border border-[#7F011F]/50 bg-[#7F011F]/15 px-4 py-2 font-mono text-xs tracking-[0.14em] text-[#F5EBD0] uppercase transition-colors hover:bg-[#7F011F]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Get In Touch</span>
              </a>
            </div>
          </BlurReveal>
        </div>
      </div>
    </section>
  );
}

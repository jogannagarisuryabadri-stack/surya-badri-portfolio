import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Aperture, CheckCircle2, Instagram, Mail } from 'lucide-react';
import { ABOUT_DATA } from '../data/portfolioData';
import BlurReveal from './motion/BlurReveal';
import ScrollWords from './motion/ScrollWords';
import TiltCard, { TiltLayer } from './motion/TiltCard';

function PersonProfile({ profile }) {
  const photoRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ['start end', 'end start'],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const isInstagram = profile.inquiry.type === 'instagram';
  const InquiryIcon = isInstagram ? Instagram : Mail;

  return (
    <article
      aria-labelledby={`${profile.id}-name`}
      className="grid items-center gap-10 border-t border-white/10 pt-12 lg:grid-cols-12 lg:gap-16 xl:gap-20"
    >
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
          <div ref={photoRef} className="relative aspect-[4/5]" style={{ transformStyle: 'preserve-3d' }}>
            <div className="absolute inset-0 overflow-hidden rounded-t-md bg-[#0A0A0D]">
              <motion.img
                src={profile.imageUrl}
                alt={`${profile.name} — portrait`}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: profile.imagePosition, ...(reduceMotion ? {} : { y: photoY }) }}
                className="h-full w-full scale-[1.12] object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/20 opacity-80" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
              <div className="tilt-glare pointer-events-none absolute inset-0" />
            </div>
            <TiltLayer depth={46}>
              <span className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2">
                <span className="font-display text-lg font-bold tracking-wide text-[#F5EBD0]">
                  {profile.name}
                </span>
                <span className="rounded-sm border border-[#7F011F]/40 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-md">
                  {profile.experience}
                </span>
              </span>
            </TiltLayer>
          </div>

          <div className="rounded-b-md border-t border-white/10 bg-[#0B0B0E] px-5 py-4">
            <div className="mb-2.5 font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
              PROFILE // {profile.name}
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

        {profile.highlights && (
          <div className="mt-4 grid grid-cols-3 gap-3">
            {profile.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-sm border border-white/10 bg-[#0C0C0F] px-3.5 py-3.5 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#7F011F]/40 hover:shadow-[0_14px_30px_rgba(127,1,31,0.12)]"
              >
                <p className="font-display text-base font-bold text-[#F5EBD0] sm:text-lg">{item.value}</p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase">{item.label}</p>
              </div>
            ))}
          </div>
        )}
      </BlurReveal>

      <BlurReveal x={32} duration={1} amount={0.25} className="min-w-0 lg:col-span-7">
        <h3 id={`${profile.id}-name`} className="font-display text-2xl font-bold tracking-tight text-[#F5EBD0] sm:text-4xl">
          {profile.name}
        </h3>
        <p className="mt-3 font-mono text-xs tracking-[0.18em] text-[#F5EBD0] uppercase">
          {profile.experience} Experience
        </p>
        <div className="mt-6 max-w-2xl space-y-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
          {profile.paragraphs.map((text, index) => (
            <BlurReveal key={text} as="p" y={20} delay={index * 0.1}>
              {text}
            </BlurReveal>
          ))}
        </div>

        {profile.specialties && (
          <div className="mt-10 border-t border-white/10 pt-8">
            <h4 className="mb-4 font-mono text-xs tracking-[0.2em] text-zinc-400 uppercase">
              Editing Specialties
            </h4>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {profile.specialties.map((item, index) => (
                <BlurReveal key={item} as="li" y={12} delay={index * 0.05} className="flex items-center gap-2.5 text-sm text-zinc-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5EBD0]" />
                  <span>{item}</span>
                </BlurReveal>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-white/10 bg-[#0B0B0E] px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
              Freelance Inquiries
            </p>
            <p className="mt-0.5 break-all font-mono text-xs text-zinc-200 sm:text-sm">
              {profile.inquiry.value}
            </p>
          </div>
          <a
            href={profile.inquiry.url}
            target={isInstagram ? '_blank' : undefined}
            rel={isInstagram ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-2 rounded-sm border border-[#7F011F]/50 bg-[#7F011F]/15 px-4 py-2 font-mono text-xs tracking-[0.14em] text-[#F5EBD0] uppercase transition-colors hover:bg-[#7F011F]"
          >
            <InquiryIcon className="h-3.5 w-3.5" />
            <span>{profile.inquiry.action}</span>
          </a>
        </div>
      </BlurReveal>
    </article>
  );
}

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] py-24 sm:py-32"
    >
      <div className="studio-container">
        <BlurReveal y={20} className="mb-12">
          <div className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
            <Aperture className="h-3.5 w-3.5" />
            <span>{ABOUT_DATA.eyebrow}</span>
          </div>
          <ScrollWords
            as="h2"
            text={ABOUT_DATA.heading}
            className="font-display text-3xl font-extrabold tracking-tight text-[#F5EBD0] sm:text-5xl"
          />
        </BlurReveal>

        <div className="space-y-16 sm:space-y-24">
          {ABOUT_DATA.profiles.map((profile) => (
            <PersonProfile key={profile.id} profile={profile} />
          ))}
        </div>
      </div>
    </section>
  );
}

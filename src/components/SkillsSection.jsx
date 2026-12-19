import { motion, useReducedMotion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { SKILLS_DATA } from '../data/portfolioData';
import BlurReveal from './motion/BlurReveal';
import ScrollWords from './motion/ScrollWords';
import TiltCard from './motion/TiltCard';

function SoftwareVisual({ id }) {
  const reduceMotion = useReducedMotion();

  if (id === 'after-effects') {
    return (
      <div
        aria-hidden="true"
        className="mt-6 rounded-sm border border-white/8 bg-[#070709] p-4"
      >
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-500">
          <span>GRAPH EDITOR // SPEED CURVE</span>
          <span className="text-[#5393FF]">EASY EASE 75%</span>
        </div>
        <svg viewBox="0 0 320 72" className="h-16 w-full overflow-visible">
          {/* Subtle grid */}
          <line x1="0" y1="56" x2="320" y2="56" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <line x1="0" y1="16" x2="320" y2="16" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          {/* Motion Bezier curve */}
          <motion.path
            id="ae-speed-curve"
            d="M 12 56 C 95 56, 110 16, 160 16 C 210 16, 225 56, 308 56"
            fill="none"
            stroke="#2979FF"
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          {/* Tangent handles */}
          <line x1="12" y1="56" x2="95" y2="56" stroke="rgba(83,147,255,0.5)" strokeWidth="1" />
          <line x1="110" y1="16" x2="210" y2="16" stroke="rgba(83,147,255,0.5)" strokeWidth="1" />
          {/* Keyframe diamonds */}
          <rect x="8" y="52" width="8" height="8" transform="rotate(45 12 56)" fill="#F5F5F7" />
          <rect x="156" y="12" width="8" height="8" transform="rotate(45 160 16)" fill="#2979FF" />
          <rect x="304" y="52" width="8" height="8" transform="rotate(45 308 56)" fill="#F5F5F7" />
          {/* A glowing value rides the curve with a real easy-ease timing */}
          {!reduceMotion && (
            <g>
              <circle r="9" fill="#2979FF" opacity="0.28" />
              <circle r="3.5" fill="#E8F0FF" />
              <animateMotion
                dur="2.6s"
                repeatCount="indefinite"
                calcMode="spline"
                keyPoints="0;1"
                keyTimes="0;1"
                keySplines="0.42 0 0.58 1"
              >
                <mpath href="#ae-speed-curve" />
              </animateMotion>
            </g>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-6 rounded-sm border border-white/8 bg-[#070709] p-4"
    >
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-500">
        <span>MULTI-TRACK SEQUENCE</span>
        <span className="text-[#5393FF]">V1–V3 · A1–A2</span>
      </div>
      <div className="relative space-y-2 overflow-hidden">
        {/* Video tracks */}
        <div className="flex items-center gap-2">
          <span className="w-6 font-mono text-[10px] text-zinc-500">V2</span>
          <div className="h-3.5 w-16 rounded-[2px] border border-[#2979FF]/50 bg-[#2979FF]/25" />
          <div className="ml-8 h-3.5 w-24 rounded-[2px] border border-[#2979FF]/50 bg-[#2979FF]/30" />
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 font-mono text-[10px] text-zinc-500">V1</span>
          <div className="h-4 w-28 rounded-[2px] border border-white/15 bg-white/10" />
          <div className="h-4 w-20 rounded-[2px] border border-[#2979FF]/40 bg-[#2979FF]/20" />
          <div className="h-4 flex-1 rounded-[2px] border border-white/15 bg-white/10" />
        </div>
        {/* Audio track */}
        <div className="flex items-center gap-2">
          <span className="w-6 font-mono text-[10px] text-zinc-500">A1</span>
          <div className="h-3.5 flex-1 rounded-[2px] border border-emerald-500/30 bg-emerald-500/15" />
        </div>

        {/* Playhead scrubbing across the sequence */}
        <div className="pointer-events-none absolute inset-y-0 right-0 left-8">
          <div className="playhead absolute inset-y-0 left-0 w-full">
            <span className="absolute -top-0.5 -left-[3px] h-1.5 w-[7px] rounded-[1px] bg-[#5393FF]" />
            <span className="absolute inset-y-0 left-0 w-px bg-[#5393FF] shadow-[0_0_8px_rgba(83,147,255,0.9)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative border-t border-white/[0.07] bg-[#080808] py-24 sm:py-32"
    >
      <div className="studio-container">
        {/* Header */}
        <BlurReveal
          y={24}
          duration={0.9}
          amount={0.25}
          className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#5393FF] uppercase">
              <Cpu className="h-3.5 w-3.5" />
              <span>{SKILLS_DATA.eyebrow}</span>
            </div>
            <ScrollWords
              as="h2"
              text={SKILLS_DATA.heading}
              className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            />
          </div>

          <p className="max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
            {SKILLS_DATA.subheading}
          </p>
        </BlurReveal>

        {/* Software Modules Grid */}
        <div className="grid gap-8 lg:grid-cols-2">
          {SKILLS_DATA.tools.map((tool, index) => (
            <BlurReveal
              key={tool.id}
              y={24}
              amount={0.2}
              duration={0.9}
              delay={index * 0.12}
              className="h-full"
            >
              <TiltCard
                max={5}
                hoverScale={1.01}
                perspective={1400}
                className="group relative h-full rounded-sm border border-white/12 bg-[#0C0C0F] p-7 transition-[border-color,box-shadow] duration-300 hover:border-[#2979FF]/50 hover:shadow-[0_30px_80px_rgba(41,121,255,0.12)] sm:p-9"
              >
                {/* Corner glow + pointer-tracking spotlight */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm">
                  <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#2979FF]/[0.08] blur-3xl" />
                  <div className="tilt-spotlight absolute inset-0" />
                </div>

                <div className="relative">
                  <div className="flex items-start justify-between gap-5">
                    <div className="flex items-center gap-4">
                      {/* Adobe-inspired Software Monogram */}
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border border-[#2979FF]/50 bg-[#08080C] font-display text-2xl font-extrabold tracking-tight text-[#5393FF] shadow-[0_0_24px_rgba(41,121,255,0.2)] transition-shadow duration-500 group-hover:shadow-[0_0_36px_rgba(41,121,255,0.45)]">
                        {tool.monogram}
                      </div>
                      <div>
                        <span className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                          {tool.role}
                        </span>
                        <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                          {tool.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {tool.description}
                  </p>

                  {/* Capabilities List */}
                  <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {tool.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-center gap-2 font-mono text-xs text-zinc-400"
                      >
                        <span className="h-1 w-1 rounded-full bg-[#2979FF]" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Software-inspired Visual Accent */}
                  <SoftwareVisual id={tool.id} />
                </div>
              </TiltCard>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

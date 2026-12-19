import { motion } from 'framer-motion';
import { Aperture, CheckCircle2, Mail } from 'lucide-react';
import { ABOUT_DATA, PROFILE_INFO } from '../data/portfolioData';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] py-24 sm:py-32"
    >
      <div className="studio-container">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* Left Personal Photograph Column */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-md lg:col-span-5 lg:mx-0 lg:max-w-lg"
          >
            <div className="relative overflow-hidden rounded-md border border-white/15 bg-[#0E0E11] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#0A0A0D]">
                <img
                  src={ABOUT_DATA.imageUrl}
                  alt="Surya Badri — Freelance Video Editor"
                  className="h-full w-full object-cover object-[50%_82%]"
                />
                {/* Subtle dark studio edge integration without altering face */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/20 opacity-80" />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />

                {/* Subtle identity nameplate */}
                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between">
                  <div>
                    <p className="font-display text-lg font-bold tracking-wide text-white">
                      {PROFILE_INFO.name}
                    </p>
                    <p className="font-mono text-[11px] tracking-[0.18em] text-[#7FB0FF] uppercase">
                      {PROFILE_INFO.profession}
                    </p>
                  </div>
                  <span className="rounded-sm border border-[#2979FF]/40 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-zinc-200 uppercase backdrop-blur-md">
                    {PROFILE_INFO.experienceShort}
                  </span>
                </div>
              </div>

              {/* Studio Timeline Ruler Footer */}
              <div className="border-t border-white/10 bg-[#0B0B0E] px-5 py-4">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                  <span>EDITOR PROFILE // SURYA BADRI</span>
                  <span className="text-[#5393FF]">AE · PR</span>
                </div>
                <div className="flex items-end gap-1.5" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, i) => (
                    <span
                      key={i}
                      className={`block w-full rounded-t-xs ${
                        i % 7 === 0
                          ? 'h-3.5 bg-[#2979FF]'
                          : i % 3 === 0
                            ? 'h-2.5 bg-zinc-600'
                            : 'h-1.5 bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Key Studio Metrics */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {ABOUT_DATA.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-sm border border-white/10 bg-[#0C0C0F] px-3.5 py-3.5"
                >
                  <p className="font-display text-base font-bold text-white sm:text-lg">
                    {item.value}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#5393FF] uppercase">
              <Aperture className="h-3.5 w-3.5" />
              <span>{ABOUT_DATA.eyebrow}</span>
            </div>

            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {ABOUT_DATA.heading}
            </h2>

            <div className="mt-7 max-w-2xl space-y-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
              {ABOUT_DATA.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            {/* Editing Specialties */}
            <div className="mt-10 border-t border-white/10 pt-8">
              <h3 className="mb-4 font-mono text-xs tracking-[0.2em] text-zinc-400 uppercase">
                Editing Specialties
              </h3>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ABOUT_DATA.specialties.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm text-zinc-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2979FF]" />
                    <span>{item}</span>
                  </li>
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
                className="inline-flex items-center gap-2 rounded-sm border border-[#2979FF]/50 bg-[#2979FF]/15 px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#2979FF]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Get In Touch</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

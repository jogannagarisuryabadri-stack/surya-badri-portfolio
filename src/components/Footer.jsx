import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, Instagram, Mail, Phone } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import { scrollToTarget } from '../utils/smoothScroll';
import BlurReveal from './motion/BlurReveal';
import Magnetic from './motion/Magnetic';

function CreditLetter({ char, index, count, progress }) {
  const start = (index / count) * 0.45;
  const y = useTransform(progress, [start, start + 0.55], ['105%', '0%']);
  const rotateX = useTransform(progress, [start, start + 0.55], [-70, 0]);

  return (
    <motion.span style={{ y, rotateX }} className="inline-block origin-[50%_100%]">
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

export default function Footer() {
  const creditsRef = useRef(null);
  const reduceMotion = useReducedMotion();
  // Scrubbed from the moment the wordmark enters until the page bottoms out
  const { scrollYProgress } = useScroll({
    target: creditsRef,
    offset: ['start end', 'end end'],
  });

  const letters = [...PROFILE_INFO.brandName];
  const instagramSocial = PROFILE_INFO.socials.find((s) => s.id === 'instagram');

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#080808] pt-10">
      <BlurReveal y={16} className="studio-container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <p className="font-sans text-base font-semibold tracking-tight text-[#F5EBD0]">
            {PROFILE_INFO.brandName}
          </p>
          <p className="mt-1 font-mono text-xs text-zinc-500">
            {PROFILE_INFO.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#F5EBD0]"
          >
            <Mail className="h-3.5 w-3.5 text-[#F5EBD0]" />
            <span>{PROFILE_INFO.email}</span>
          </a>

          <a
            href={`tel:${PROFILE_INFO.phone}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#F5EBD0]"
          >
            <Phone className="h-3.5 w-3.5 text-[#F5EBD0]" />
            <span>{PROFILE_INFO.phone}</span>
          </a>

          {instagramSocial?.url && (
            <a
              href={instagramSocial.url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Instagram"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#F5EBD0]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#F5EBD0]" />
              <span>Instagram</span>
            </a>
          )}

          <span className="font-mono text-xs text-zinc-600">
            &copy; {new Date().getFullYear()} Surya Badri
          </span>

          <Magnetic strength={0.45}>
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              aria-label="Back to top"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#7F011F] hover:text-[#F5EBD0]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </Magnetic>
        </div>
      </BlurReveal>

      {/* End-credits wordmark rises letter by letter as the page bottoms out */}
      <div ref={creditsRef} aria-hidden="true" className="studio-container mt-12 select-none sm:mt-16">
        <div
          className="footer-wordmark flex justify-center overflow-hidden pb-[0.04em] font-sans leading-[0.86] font-semibold tracking-tight whitespace-nowrap"
          style={{ perspective: '900px' }}
        >
          {letters.map((char, index) =>
            reduceMotion ? (
              <span key={index} className="inline-block">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ) : (
              <CreditLetter
                key={index}
                char={char}
                index={index}
                count={letters.length}
                progress={scrollYProgress}
              />
            )
          )}
        </div>
      </div>
    </footer>
  );
}

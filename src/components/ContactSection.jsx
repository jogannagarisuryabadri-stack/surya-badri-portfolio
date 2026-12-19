import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Mail,
  Phone,
  Copy,
  Check,
  ArrowUpRight,
  Instagram,
  Linkedin,
  Twitter,
  Send,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import { EASE_OUT } from '../utils/motion';
import BlurReveal from './motion/BlurReveal';
import BubbleTile from './motion/BubbleTile';
import Magnetic from './motion/Magnetic';
import ScrollTilt from './motion/ScrollTilt';
import ScrollWords from './motion/ScrollWords';
import WeightText from './motion/WeightText';

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
  twitter: Twitter,
};

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] py-24 sm:py-36"
    >
      {/* Subtle studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-[#7F011F]/[0.07] blur-[140px]"
      />

      {/* The panel tips up out of perspective as it scrolls into view */}
      <ScrollTilt rotate={20} scaleFrom={0.9} className="studio-container relative z-10">
        <BlurReveal
          y={40}
          duration={1}
          amount={0.25}
          className="beam-border relative rounded-sm border border-white/12 bg-[#0B0B0E] p-7 sm:p-12 lg:p-16"
        >
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            {/* Left Heading, Email & Phone Actions */}
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
                <Send className="h-3.5 w-3.5" />
                <span>04 // LET&apos;S COLLABORATE</span>
              </div>

              <WeightText
                as="h2"
                text="HAVE A PROJECT IN MIND?"
                reach={160}
                stroke={1.6}
                className="font-display text-4xl leading-[0.98] font-extrabold tracking-tight text-[#F5EBD0] sm:text-6xl"
              />

              <ScrollWords
                as="p"
                text="Let's turn your ideas into something worth watching."
                className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-xl"
              />

              {/* Direct Email & Phone */}
              <div className="mt-9 space-y-5">
                <div>
                  <p className="mb-3 font-mono text-xs tracking-[0.2em] text-zinc-500 uppercase">
                    Direct Contact
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <Magnetic strength={0.2}>
                      <a
                        href={`mailto:${PROFILE_INFO.email}`}
                        className="btn-shine inline-flex items-center gap-3 rounded-sm bg-[#7F011F] px-6 py-4 font-mono text-xs font-semibold tracking-[0.16em] text-[#F5EBD0] uppercase transition-all duration-300 hover:shadow-[0_0_32px_rgba(127,1,31,0.45)] sm:px-8"
                      >
                        <Mail className="h-4 w-4" />
                        <span>Email Surya Badri</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </Magnetic>

                    <a
                      href={`tel:${PROFILE_INFO.phone}`}
                      className="group inline-flex items-center gap-2.5 rounded-sm border border-white/15 bg-white/[0.03] px-5 py-4 font-mono text-xs tracking-[0.14em] text-zinc-100 transition-all duration-200 hover:border-[#7F011F] hover:bg-[#7F011F]/10 hover:text-[#F5EBD0]"
                    >
                      <Phone className="h-4 w-4 text-[#F5EBD0] transition-transform duration-200 group-hover:scale-110" />
                      <span>{PROFILE_INFO.phone}</span>
                    </a>
                  </div>
                </div>

                {/* Clickable Mailto Email Link + Copy Action */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={`mailto:${PROFILE_INFO.email}`}
                    className="font-mono text-xs tracking-[0.06em] text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#F5EBD0] hover:decoration-[#7F011F] sm:text-sm"
                  >
                    {PROFILE_INFO.email}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-white/12 bg-white/[0.02] px-2.5 py-1.5 font-mono text-[11px] tracking-[0.08em] text-zinc-300 transition-colors hover:border-[#7F011F] hover:text-[#F5EBD0]"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={copied ? 'copied' : 'copy'}
                        initial={{ opacity: 0, y: 6, filter: 'blur(6px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="inline-flex items-center gap-1.5"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#F5EBD0]" />
                            <span>Copy</span>
                          </>
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Social Links Column */}
            <div className="border-t border-white/10 pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-xs tracking-[0.2em] text-zinc-400 uppercase">
                  Social Channels
                </span>
              </div>

              <div className="space-y-3">
                {PROFILE_INFO.socials.map((social, index) => {
                  const Icon = SOCIAL_ICONS[social.id] || Instagram;
                  const isComingSoon = social.status === 'coming_soon' || !social.url;

                  return (
                    <BlurReveal
                      key={social.id}
                      y={16}
                      duration={0.8}
                      delay={index * 0.08}
                    >
                      {isComingSoon ? (
                        <div
                          aria-disabled="true"
                          className="flex cursor-default items-center justify-between rounded-sm border border-white/8 bg-[#08080A]/75 px-4 py-3.5 opacity-75"
                        >
                          <div className="flex items-center gap-3.5">
                            <Icon className="h-4 w-4 text-zinc-500" />
                            <div>
                              <p className="font-display text-sm font-bold text-zinc-300">
                                {social.label}
                              </p>
                              <p className="font-mono text-[11px] text-zinc-500">
                                Coming Soon
                              </p>
                            </div>
                          </div>

                          <span className="rounded-sm border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase">
                            Coming Soon
                          </span>
                        </div>
                      ) : (
                        <BubbleTile
                          as="a"
                          href={social.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="group flex items-center justify-between rounded-sm border border-white/12 bg-[#08080A] px-4 py-3.5 transition-colors duration-200 hover:border-[#7F011F]/70 hover:bg-[#7F011F]/[0.08] hover:shadow-[0_10px_28px_rgba(127,1,31,0.14)]"
                        >
                          <div className="flex items-center gap-3.5">
                            <Icon className="h-4 w-4 text-[#F5EBD0] transition-transform duration-200 group-hover:scale-110" />
                            <div>
                              <p className="font-display text-sm font-bold text-[#F5EBD0]">
                                {social.label}
                              </p>
                              <p className="font-mono text-[11px] text-zinc-400">
                                {social.handle}
                              </p>
                            </div>
                          </div>

                          <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5EBD0]" />
                        </BubbleTile>
                      )}
                    </BlurReveal>
                  );
                })}
              </div>
            </div>
          </div>
        </BlurReveal>
      </ScrollTilt>
    </section>
  );
}

import { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion';
import { Menu, X, ArrowUpRight, Film } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';
import useMediaQuery from '../hooks/useMediaQuery';
import { EASE_IN_OUT, EASE_OUT } from '../utils/motion';
import { lockScroll, scrollToTarget, unlockScroll } from '../utils/smoothScroll';
import Magnetic from './motion/Magnetic';

const NAV_LINKS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Reviews', href: '#reviews', id: 'reviews' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

// The mobile menu grows out of its toggle button
const MENU_CLOSED = 'circle(0% at calc(100% - 2.75rem) 2.4rem)';
const MENU_OPEN = 'circle(150% at calc(100% - 2.75rem) 2.4rem)';

export default function Navbar({ introReady = true }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const desktopNav = useMediaQuery('(min-width: 768px)');

  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Tuck the bar away while reading down the page; any upward scroll brings it back
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(latest > previous && latest > 520);
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);

      const offsets = ['hero', ...NAV_LINKS.map((l) => l.id)].map((id) => {
        const el = document.getElementById(id);
        if (!el) return { id, top: Infinity };
        return { id, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) setActiveSection(offsets[0].id);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    lockScroll();
    return unlockScroll;
  }, [mobileOpen]);

  // The drawer is CSS-hidden from md up; close it (releasing its scroll lock) if the viewport grows, e.g. on rotation
  useEffect(() => {
    if (desktopNav) setMobileOpen(false);
  }, [desktopNav]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    // Wait a frame so the menu's scroll lock is released before scrolling
    requestAnimationFrame(() => scrollToTarget(href));
  };

  const headerHidden = !introReady || (hidden && !mobileOpen);

  return (
    <>
      {/* Top scroll progress indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-[#7F011F] shadow-[0_0_10px_rgba(127,1,31,0.7)]"
      />

      <motion.header
        initial={false}
        animate={{ y: headerHidden ? '-110%' : '0%' }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
        onFocusCapture={() => setHidden(false)}
        className={`fixed top-0 right-0 left-0 z-50 transition-[background-color,border-color] duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#080808]/75 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#080808]/90 to-transparent'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="studio-container flex items-center justify-between py-4"
        >
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, '#hero')}
            className="group flex items-center gap-3 focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-[#F5EBD0] transition-colors [perspective:300px] group-hover:border-[#7F011F]/60 group-hover:bg-[#7F011F]/10">
              <span
                aria-hidden="true"
                className="relative block h-5 w-5 transition-transform duration-700 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)] motion-reduce:transition-none"
              >
                <span className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]">
                  <Film className="h-4 w-4" />
                </span>
                <span className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <img src="/images/spider-emblem.png" alt="" className="h-full w-full object-contain" />
                </span>
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-sans text-sm font-semibold tracking-tight text-[#F5EBD0] sm:text-base">
                {PROFILE_INFO.brandName}
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-500">
                EDITOR // MOTION
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <ul
            className="hidden items-center gap-5 md:flex lg:gap-8"
            onPointerLeave={() => setHoveredId(null)}
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    onPointerEnter={() => setHoveredId(item.id)}
                    className={`relative -mx-2.5 px-2.5 py-1 font-mono text-xs tracking-[0.16em] uppercase transition-colors ${
                      isActive ? 'text-[#F5EBD0]' : 'text-zinc-400 hover:text-[#F5EBD0]'
                    }`}
                  >
                    {hoveredId === item.id && (
                      <motion.span
                        layoutId="nav-hover-pill"
                        className="absolute inset-0 rounded-sm bg-white/[0.07]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute right-2.5 -bottom-1 left-2.5 h-[1.5px] bg-[#7F011F] shadow-[0_0_8px_rgba(127,1,31,0.8)]"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Desktop CTA & Mobile Toggle */}
          <div className="flex items-center gap-3">
            <Magnetic strength={0.3} className="hidden sm:inline-flex">
              <a
                href={`mailto:${PROFILE_INFO.email}?subject=Video%20Editing%20Project%20Inquiry`}
                className="btn-shine inline-flex items-center gap-1.5 rounded-sm border border-[#7F011F]/60 bg-[#7F011F]/10 px-4 py-2 font-mono text-xs tracking-[0.14em] text-[#F5EBD0] uppercase transition-all hover:bg-[#7F011F] hover:shadow-[0_0_24px_rgba(127,1,31,0.45)]"
              >
                <span>Book an Edit</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-[#F5EBD0] transition-colors hover:border-[#7F011F] md:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileOpen ? 'close' : 'open'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: MENU_CLOSED }}
            animate={{ clipPath: MENU_OPEN }}
            exit={{ clipPath: MENU_CLOSED }}
            transition={{ duration: 0.7, ease: EASE_IN_OUT }}
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#080808]/98 px-6 pt-28 pb-10 backdrop-blur-2xl md:hidden"
          >
            <ul className="flex flex-col gap-5" style={{ perspective: '800px' }}>
              {NAV_LINKS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 40, rotateX: -60 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: 0.2 + idx * 0.07, duration: 0.7, ease: EASE_OUT }}
                  style={{ transformOrigin: '50% 100%' }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className="flex items-baseline justify-between border-b border-white/10 pb-4 font-display text-3xl font-bold tracking-tight text-[#F5EBD0] hover:text-[#F5EBD0]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-zinc-500">0{idx + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: EASE_OUT }}
              className="space-y-4"
            >
              <p className="font-mono text-xs tracking-[0.2em] text-zinc-500 uppercase">
                Direct Inquiries
              </p>
              <a
                href={`mailto:${PROFILE_INFO.email}?subject=Video%20Editing%20Project%20Inquiry`}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#7F011F] px-5 py-3.5 font-mono text-xs font-medium tracking-[0.16em] text-[#F5EBD0] uppercase"
              >
                <span>Email Surya Badri</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

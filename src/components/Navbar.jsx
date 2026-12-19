import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, ArrowUpRight, Film } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

const NAV_LINKS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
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

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#080808]/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#080808]/90 to-transparent'
        }`}
      >
        {/* Top scroll progress indicator */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-[#2979FF]"
        />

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
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-[#2979FF] transition-colors group-hover:border-[#2979FF]/60 group-hover:bg-[#2979FF]/10">
              <Film className="h-4 w-4" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-sm font-bold tracking-[0.18em] text-white sm:text-base">
                {PROFILE_INFO.name}
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-500">
                EDITOR // MOTION
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className={`relative py-1 font-mono text-xs tracking-[0.16em] uppercase transition-colors ${
                      isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute right-0 -bottom-1 left-0 h-[1.5px] bg-[#2979FF]"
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
            <a
              href={`mailto:${PROFILE_INFO.email}?subject=Video%20Editing%20Project%20Inquiry`}
              className="hidden items-center gap-1.5 rounded-sm border border-[#2979FF]/60 bg-[#2979FF]/10 px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition-all hover:bg-[#2979FF] hover:shadow-[0_0_24px_rgba(41,121,255,0.45)] sm:inline-flex"
            >
              <span>Book an Edit</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-white transition-colors hover:border-[#2979FF] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#080808]/98 px-6 pt-28 pb-10 backdrop-blur-2xl md:hidden"
          >
            <ul className="flex flex-col gap-5">
              {NAV_LINKS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className="flex items-baseline justify-between border-b border-white/10 pb-4 font-display text-3xl font-bold tracking-tight text-white hover:text-[#2979FF]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-zinc-500">0{idx + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>

            <div className="space-y-4">
              <p className="font-mono text-xs tracking-[0.2em] text-zinc-500 uppercase">
                Direct Inquiries
              </p>
              <a
                href={`mailto:${PROFILE_INFO.email}?subject=Video%20Editing%20Project%20Inquiry`}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#2979FF] px-5 py-3.5 font-mono text-xs font-medium tracking-[0.16em] text-white uppercase"
              >
                <span>Email Surya Badri</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

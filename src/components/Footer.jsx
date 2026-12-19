import { ArrowUp, Instagram, Mail, Phone } from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const instagramSocial = PROFILE_INFO.socials.find((s) => s.id === 'instagram');

  return (
    <footer className="border-t border-white/[0.08] bg-[#080808] py-10">
      <div className="studio-container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <p className="font-display text-base font-bold tracking-[0.14em] text-white">
            {PROFILE_INFO.name}
          </p>
          <p className="mt-1 font-mono text-xs text-zinc-500">
            {PROFILE_INFO.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#5393FF]"
          >
            <Mail className="h-3.5 w-3.5 text-[#5393FF]" />
            <span>{PROFILE_INFO.email}</span>
          </a>

          <a
            href={`tel:${PROFILE_INFO.phone}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#5393FF]"
          >
            <Phone className="h-3.5 w-3.5 text-[#5393FF]" />
            <span>{PROFILE_INFO.phone}</span>
          </a>

          {instagramSocial?.url && (
            <a
              href={instagramSocial.url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Instagram"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-[#5393FF]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#5393FF]" />
              <span>Instagram</span>
            </a>
          )}

          <span className="font-mono text-xs text-zinc-600">
            &copy; {new Date().getFullYear()} Surya Badri
          </span>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#2979FF] hover:text-white"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}

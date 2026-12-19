import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Layers, Clock } from 'lucide-react';
import { EASE_OUT } from '../utils/motion';
import { lockScroll, unlockScroll } from '../utils/smoothScroll';
import CustomVideoPlayer from './CustomVideoPlayer';

export default function VideoModal({ project, onClose, onNavigate, hasPrev, hasNext }) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(project);

  // Lock the page and move focus into the dialog, so keys can't drive content behind it;
  // focus returns to whatever opened the player when it closes
  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement;
    lockScroll();
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      unlockScroll();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!project) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate('prev');
      if (e.key === 'ArrowRight' && hasNext) onNavigate('next');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNavigate, hasPrev, hasNext]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          data-native-cursor
          data-lenis-prevent
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 outline-none sm:p-4 sm:backdrop-blur-xl lg:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 40, rotateX: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24, rotateX: 8 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            style={{ transformPerspective: 1600, transformOrigin: '50% 100%' }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0A0A0D] sm:h-[92vh] sm:max-w-[95vw] sm:rounded-sm sm:border sm:border-white/15 sm:shadow-2xl"
          >
            {/* Top Modal Header with Project Number & Title */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0B0B0F] px-4 py-3 sm:px-6 sm:py-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {project.number && (
                    <span className="rounded-xs border border-[#7F011F]/40 bg-[#7F011F]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5EBD0]">
                      NO. {project.number}
                    </span>
                  )}
                  <span className="truncate font-mono text-[10px] tracking-[0.22em] text-[#F5EBD0] uppercase sm:text-[11px]">
                    {project.category}
                  </span>
                </div>
                <h3 className="mt-1 truncate font-display text-base font-bold text-[#F5EBD0] sm:text-xl">
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.04] px-3 font-mono text-xs text-zinc-300 transition-colors hover:border-[#7F011F] hover:text-[#F5EBD0]"
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>

            {/* Immersive Centered Video Stage */}
            <div
              className="flex min-h-0 flex-1 items-center justify-center bg-[#040406] p-2 sm:p-5"
              style={{ containerType: 'size' }}
            >
              <CustomVideoPlayer
                videoUrl={project.videoUrl}
                posterUrl={project.thumbnail}
                title={project.title}
                aspectRatio={project.aspectRatio}
                autoPlay
                immersive
              />
            </div>

            {/* Bottom Metadata & Prev / Next Navigation */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0F] px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 sm:text-xs">
                <span className="rounded-sm border border-white/12 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300 uppercase">
                  {project.aspectRatio}
                </span>
                {project.duration && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Clock className="h-3.5 w-3.5 text-[#F5EBD0]" />
                    {project.duration}
                  </span>
                )}
                {project.software?.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Layers className="h-3.5 w-3.5 text-[#F5EBD0]" />
                    {project.software.join(' · ')}
                  </span>
                )}
              </div>

              {(hasPrev || hasNext) && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => onNavigate('prev')}
                    aria-label="Previous project"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-white/15 px-3 py-2 font-mono text-xs text-zinc-200 transition-colors hover:border-[#7F011F] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => onNavigate('next')}
                    aria-label="Next project"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-white/15 px-3 py-2 font-mono text-xs text-zinc-200 transition-colors hover:border-[#7F011F] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

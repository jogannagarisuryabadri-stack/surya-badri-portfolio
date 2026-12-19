import { motion } from 'framer-motion';
import { Play, Clock } from 'lucide-react';

export default function ProjectCard({
  project,
  index,
  onSelect,
  aspect = 'landscape',
}) {
  const isPortrait = project.aspectRatio
    ? project.aspectRatio === '9:16'
    : aspect === 'portrait';

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index, 5) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col"
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Watch ${project.title}`}
        className="relative w-full cursor-pointer overflow-hidden rounded-sm border border-white/10 bg-[#0E0E11] text-left transition-all duration-300 group-hover:border-[#2979FF]/60 group-hover:shadow-[0_16px_48px_rgba(41,121,255,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2979FF]"
      >
        {/* Lazy-loaded Thumbnail Frame matching exact video aspect ratio */}
        <div
          className={`relative w-full overflow-hidden bg-[#0A0A0D] ${
            isPortrait ? 'aspect-[9/16]' : 'aspect-video'
          }`}
        >
          <img
            src={project.thumbnail}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Cinematic Vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-[#080808]/25 opacity-75 transition-opacity duration-300 group-hover:opacity-90" />

          {/* Corner Viewfinder Marks on Hover */}
          <span className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t border-l border-white/0 transition-all duration-300 group-hover:border-[#5393FF]" />
          <span className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-t border-r border-white/0 transition-all duration-300 group-hover:border-[#5393FF]" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-white/0 transition-all duration-300 group-hover:border-[#5393FF]" />
          <span className="pointer-events-none absolute right-3 bottom-3 h-2.5 w-2.5 border-r border-b border-white/0 transition-all duration-300 group-hover:border-[#5393FF]" />

          {/* Top Metadata */}
          <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
            <span className="rounded-sm border border-white/15 bg-[#080808]/75 px-2 py-0.5 font-mono text-[10px] tracking-[0.15em] text-zinc-200 uppercase backdrop-blur-md">
              {project.aspectRatio}
            </span>
            {project.duration && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-white/15 bg-[#080808]/75 px-2 py-0.5 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
                <Clock className="h-2.5 w-2.5 text-[#5393FF]" />
                {project.duration}
              </span>
            )}
          </div>

          {/* Center Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-13 w-13 scale-90 items-center justify-center rounded-full border border-white/25 bg-[#080808]/75 text-white opacity-85 backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-[#2979FF] group-hover:bg-[#2979FF] group-hover:opacity-100">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </div>
        </div>
      </button>

      {/* Clean Minimal Title & Concise Software Metadata */}
      <div className="mt-3.5 flex items-center justify-between gap-3 px-0.5">
        <h4
          onClick={() => onSelect(project)}
          className="cursor-pointer font-display text-base font-bold tracking-wide text-white transition-colors group-hover:text-[#5393FF] sm:text-lg"
        >
          {project.title}
        </h4>

        {project.software?.length > 0 && (
          <div className="flex flex-wrap justify-end gap-1.5">
            {project.software.map((tool) => (
              <span
                key={tool}
                className="rounded-sm border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] tracking-wider text-zinc-400"
              >
                {tool}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}

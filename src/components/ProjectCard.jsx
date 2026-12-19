import { Play, Clock } from 'lucide-react';
import BlurReveal from './motion/BlurReveal';
import TiltCard, { TiltLayer } from './motion/TiltCard';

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
    <BlurReveal
      as="article"
      y={26}
      amount={0.12}
      duration={0.7}
      delay={Math.min(index, 5) * 0.06}
      className="group flex flex-col"
    >
      <TiltCard
        as="button"
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Watch ${project.title}`}
        data-cursor="Play"
        max={9}
        hoverScale={1.03}
        className="relative block w-full cursor-pointer rounded-sm border border-white/10 bg-[#0E0E11] text-left shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow] duration-300 group-hover:border-[#7F011F]/60 group-hover:shadow-[0_28px_70px_rgba(127,1,31,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD0]"
      >
        {/* Frame matching the exact video aspect ratio; its layers stack in 3D */}
        <span
          className={`relative block w-full ${isPortrait ? 'aspect-[9/16]' : 'aspect-video'}`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Lazy-loaded thumbnail plane */}
          <span className="absolute inset-0 overflow-hidden rounded-sm bg-[#0A0A0D]">
            <img
              src={project.thumbnail}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
            />

            {/* Cinematic Vignette */}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-[#080808]/25 opacity-75 transition-opacity duration-300 group-hover:opacity-90" />
            <span className="tilt-glare pointer-events-none absolute inset-0" />
          </span>

          {/* Viewfinder marks & metadata float just above the frame */}
          <TiltLayer depth={28}>
            <span className="absolute top-3 left-3 h-2.5 w-2.5 border-t border-l border-white/0 transition-colors duration-300 group-hover:border-[#7F011F]" />
            <span className="absolute top-3 right-3 h-2.5 w-2.5 border-t border-r border-white/0 transition-colors duration-300 group-hover:border-[#7F011F]" />
            <span className="absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-white/0 transition-colors duration-300 group-hover:border-[#7F011F]" />
            <span className="absolute right-3 bottom-3 h-2.5 w-2.5 border-r border-b border-white/0 transition-colors duration-300 group-hover:border-[#7F011F]" />

            <span className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
              <span className="rounded-sm border border-white/15 bg-[#080808]/75 px-2 py-0.5 font-mono text-[10px] tracking-[0.15em] text-zinc-200 uppercase backdrop-blur-md">
                {project.aspectRatio}
              </span>
              {project.duration && (
                <span className="inline-flex items-center gap-1 rounded-sm border border-white/15 bg-[#080808]/75 px-2 py-0.5 font-mono text-[10px] text-zinc-300 backdrop-blur-md">
                  <Clock className="h-2.5 w-2.5 text-[#F5EBD0]" />
                  {project.duration}
                </span>
              )}
            </span>
          </TiltLayer>

          {/* Play button floats highest */}
          <TiltLayer depth={60} className="flex items-center justify-center">
            <span className="flex h-13 w-13 scale-90 items-center justify-center rounded-full border border-white/25 bg-[#080808]/75 text-[#F5EBD0] opacity-85 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#7F011F] group-hover:bg-[#7F011F] group-hover:opacity-100 group-hover:shadow-[0_0_36px_rgba(127,1,31,0.55)]">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </TiltLayer>
        </span>
      </TiltCard>

      {/* Clean Minimal Title & Concise Software Metadata */}
      <div className="mt-3.5 flex items-center justify-between gap-3 px-0.5">
        <h4
          onClick={() => onSelect(project)}
          className="cursor-pointer font-display text-base font-bold tracking-wide text-[#F5EBD0] transition-colors group-hover:text-[#F5EBD0] sm:text-lg"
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
    </BlurReveal>
  );
}

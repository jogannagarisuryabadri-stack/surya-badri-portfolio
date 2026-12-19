import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clapperboard } from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '../data/portfolioData';
import BlurReveal from './motion/BlurReveal';
import ScrollWords from './motion/ScrollWords';
import VelocityMarquee from './motion/VelocityMarquee';
import ProjectCard from './ProjectCard';
import VideoModal from './VideoModal';

function getCategoryProjects(category) {
  if (Array.isArray(category.subcategories)) {
    return category.subcategories.flatMap((sub) => sub.projects || []);
  }
  return category.projects || [];
}

function getGridClass(gridType, count) {
  if (gridType === 'portrait') {
    return 'grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 items-start';
  }
  if (count === 1) {
    return 'grid grid-cols-1 gap-8 md:max-w-[65%] xl:max-w-[54%] items-start';
  }
  if (count === 2) {
    return 'grid grid-cols-1 gap-8 md:grid-cols-2 xl:gap-10 items-start';
  }
  return 'grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:gap-10 items-start';
}

const MARQUEE_ITEMS = [
  'SHORT-FORM CONTENT',
  'MOTION GRAPHICS',
  '3D EVENT PROMOS',
  'EVENT HIGHLIGHTS',
  'DOCUMENTARY STORYTELLING',
  'GAMING & IRL',
  'MINIMAL STYLE',
];

const FILTER_PILL_TRANSITION = { type: 'spring', stiffness: 380, damping: 32 };

function FilterPill() {
  return (
    <motion.span
      layoutId="portfolio-filter-pill"
      transition={FILTER_PILL_TRANSITION}
      className="absolute inset-0 rounded-sm bg-[#7F011F]/20 shadow-[0_0_20px_rgba(127,1,31,0.25)]"
    />
  );
}

export default function PortfolioSection({
  activeFilter: controlledFilter,
  onFilterChange,
}) {
  const [internalFilter, setInternalFilter] = useState('all');
  const activeFilter = controlledFilter ?? internalFilter;
  const setActiveFilter = onFilterChange ?? setInternalFilter;

  const [selectedProject, setSelectedProject] = useState(null);

  const openModal = (project) => {
    setSelectedProject(project);
  };

  const allProjects = useMemo(
    () => PORTFOLIO_CATEGORIES.flatMap((cat) => getCategoryProjects(cat)),
    []
  );

  const totalCount = allProjects.length;

  const visibleCategories = useMemo(() => {
    if (activeFilter === 'all') return PORTFOLIO_CATEGORIES;
    return PORTFOLIO_CATEGORIES.filter((cat) => cat.id === activeFilter);
  }, [activeFilter]);

  const playableProjects = useMemo(
    () => visibleCategories.flatMap((cat) => getCategoryProjects(cat)),
    [visibleCategories]
  );

  const selectedIndex = selectedProject
    ? playableProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const handleNavigate = (direction) => {
    if (selectedIndex === -1) return;
    const nextIndex = direction === 'next' ? selectedIndex + 1 : selectedIndex - 1;
    if (nextIndex >= 0 && nextIndex < playableProjects.length) {
      setSelectedProject(playableProjects[nextIndex]);
    }
  };

  return (
    <section
      id="work"
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#080808] pb-24 sm:pb-32"
    >
      {/* Crossing tape bands: speed and direction follow scroll velocity */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden border-b border-white/[0.07] py-12 sm:py-16"
      >
        <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[2.5deg] border-y border-white/10 bg-[#0D0D11] py-3 sm:py-4">
          <VelocityMarquee baseVelocity={1.6}>
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={item}
                className="text-outline flex items-center gap-6 pr-6 font-display text-xl font-extrabold tracking-tight uppercase sm:text-3xl"
              >
                <span>{item}</span>
                <span className="h-2 w-2 rotate-45 bg-white/20" />
              </span>
            ))}
          </VelocityMarquee>
        </div>

        <div className="relative -mx-[5%] -rotate-[2deg] bg-[#7F011F] py-3 shadow-[0_24px_60px_rgba(127,1,31,0.35)] sm:py-4">
          <VelocityMarquee baseVelocity={-2.2}>
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={item}
                className="flex items-center gap-6 pr-6 font-display text-xl font-extrabold tracking-tight text-[#F5EBD0] uppercase sm:text-3xl"
              >
                <span>{item}</span>
                <span className="h-2 w-2 rotate-45 bg-[#F5EBD0]" />
              </span>
            ))}
          </VelocityMarquee>
        </div>
      </div>

      <div className="studio-container pt-20 sm:pt-28">
        {/* Oversized Editorial Heading & Category Navigation */}
        <BlurReveal
          y={24}
          duration={0.8}
          amount={0.15}
          className="mb-16 space-y-10 border-b border-white/10 pb-12"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-4 flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
                <Clapperboard className="h-3.5 w-3.5" />
                <span>01 // SELECTED WORK</span>
              </div>
              <h2 className="font-display text-4xl leading-[0.94] font-extrabold tracking-tight text-[#F5EBD0] sm:text-6xl lg:text-7xl">
                <ScrollWords as="span" text="EVERY FRAME." />
                <ScrollWords
                  as="span"
                  text="WORTH WATCHING."
                  className="mt-1 block text-[#F5EBD0]"
                />
              </h2>
            </div>

            <span className="font-mono text-xs tracking-[0.18em] text-zinc-300 uppercase">
              {PORTFOLIO_CATEGORIES.length} Categories · {totalCount} Projects
            </span>
          </div>

          {/* Clean Horizontal Category Navigation */}
          <div
            role="tablist"
            aria-label="Filter portfolio categories"
            className="no-scrollbar -mx-1 flex items-center gap-2.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-4 py-2.5 font-mono text-xs tracking-[0.12em] uppercase transition-colors ${
                activeFilter === 'all'
                  ? 'border-[#7F011F] text-[#F5EBD0]'
                  : 'border-white/12 bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-[#F5EBD0]'
              }`}
            >
              {activeFilter === 'all' && <FilterPill />}
              <span className="relative">All Categories</span>
              <span className="relative rounded-xs bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-200">
                {totalCount}
              </span>
            </button>

            {PORTFOLIO_CATEGORIES.map((category) => {
              const isSelected = activeFilter === category.id;
              const count = getCategoryProjects(category).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(category.id)}
                  className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-4 py-2.5 font-mono text-xs tracking-[0.12em] uppercase transition-colors ${
                    isSelected
                      ? 'border-[#7F011F] text-[#F5EBD0]'
                      : 'border-white/12 bg-white/[0.02] text-zinc-400 hover:border-white/25 hover:text-[#F5EBD0]'
                  }`}
                >
                  {isSelected && <FilterPill />}
                  <span className="relative text-[#F5EBD0]">{category.number}</span>
                  <span className="relative">{category.shortTitle}</span>
                  <span
                    className={`relative rounded-xs px-1.5 py-0.5 text-[10px] ${
                      isSelected
                        ? 'bg-[#7F011F]/35 text-[#F5EBD0]'
                        : 'bg-white/[0.06] text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </BlurReveal>

        {/* Category Chapters */}
        <div className="space-y-24">
          {visibleCategories.map((category) => {
            const count = getCategoryProjects(category).length;

            return (
              <div key={category.id} id={category.id} className="scroll-mt-28">
                {/* Concise Category Header */}
                <BlurReveal
                  y={20}
                  amount={0.2}
                  duration={0.7}
                  className="mb-10 flex flex-wrap items-end justify-between gap-4 border-l-2 border-[#7F011F] pl-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs tracking-[0.22em] text-[#F5EBD0] uppercase">
                        CATEGORY {category.number}
                      </span>
                      <span className="rounded-sm border border-white/12 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 uppercase">
                        {count} {count === 1 ? 'Video' : 'Videos'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#F5EBD0] sm:text-4xl">
                      {category.title}
                    </h3>
                  </div>
                </BlurReveal>

                {/* Subcategories (Category 03: 3.1 3D Event Promos & 3.2 Event Highlights) or Standard Grid */}
                {Array.isArray(category.subcategories) ? (
                  <div className="space-y-14">
                    {category.subcategories.map((sub) => (
                      <div
                        key={sub.id}
                        id={sub.id}
                        className="rounded-sm border border-white/[0.08] bg-[#0B0B0E]/60 p-5 sm:p-8"
                      >
                        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] pb-5">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs tracking-[0.2em] text-[#F5EBD0] uppercase">
                                {sub.number}
                              </span>
                              <span className="rounded-sm border border-[#7F011F]/30 bg-[#7F011F]/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#F5EBD0] uppercase">
                                {sub.projects.length}{' '}
                                {sub.projects.length === 1 ? 'Video' : 'Videos'}
                              </span>
                            </div>
                            <h4 className="mt-1 font-display text-xl font-bold tracking-tight text-[#F5EBD0] sm:text-2xl">
                              {sub.title}
                            </h4>
                          </div>
                        </div>

                        <div className={getGridClass(sub.gridType, sub.projects.length)}>
                          {sub.projects.map((project, idx) => (
                            <ProjectCard
                              key={project.id}
                              project={project}
                              index={idx}
                              aspect={sub.gridType}
                              onSelect={openModal}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={getGridClass(
                      category.gridType,
                      category.projects.length
                    )}
                  >
                    {category.projects.map((project, idx) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        index={idx}
                        aspect={category.gridType}
                        onSelect={openModal}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Immersive Video Player Modal */}
      <VideoModal
        project={selectedProject}
        onClose={() => openModal(null)}
        onNavigate={handleNavigate}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < playableProjects.length - 1}
      />
    </section>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import PortfolioSection from './components/PortfolioSection';
import AboutSection from './components/AboutSection';
import SkillsSection from './components/SkillsSection';
import ReviewsSection from './components/ReviewsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import VideoModal from './components/VideoModal';
import CustomCursor from './components/motion/CustomCursor';
import SmoothScroll from './components/motion/SmoothScroll';
import { PORTFOLIO_CATEGORIES } from './data/portfolioData';
import { scrollToTarget } from './utils/smoothScroll';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [heroSelectedReel, setHeroSelectedReel] = useState(null);
  const [introDone, setIntroDone] = useState(false);
  const handleIntroFinish = useCallback(() => setIntroDone(true), []);

  const featuredReels = useMemo(() => {
    const shortFormCategory = PORTFOLIO_CATEGORIES.find((cat) => cat.id === 'short-form');
    return (shortFormCategory?.projects || []).filter(
      (p) => p.status !== 'upcoming' && Boolean(p.videoUrl)
    );
  }, []);

  const heroReelIndex = heroSelectedReel
    ? featuredReels.findIndex((r) => r.id === heroSelectedReel.id)
    : -1;

  const handleNavigateHeroReel = (direction) => {
    if (heroReelIndex === -1) return;
    const nextIdx = direction === 'next' ? heroReelIndex + 1 : heroReelIndex - 1;
    if (nextIdx >= 0 && nextIdx < featuredReels.length) {
      setHeroSelectedReel(featuredReels[nextIdx]);
    }
  };

  const handleExploreShortForm = () => {
    setActiveCategory('short-form');
    scrollToTarget('#work');
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <CustomCursor />

      <div className="relative min-h-screen bg-[#080808] text-[#F5EBD0]">
        {/* Studio timecode intro; the hero choreography starts as its curtain lifts */}
        <Preloader onFinish={handleIntroFinish} />

        {/* Sticky glass navigation */}
        <Navbar introReady={introDone} />

        <main>
          <HeroSection
            reels={featuredReels}
            onSelectReel={setHeroSelectedReel}
            onExploreShortForm={handleExploreShortForm}
            introReady={introDone}
          />
          <PortfolioSection
            activeFilter={activeCategory}
            onFilterChange={setActiveCategory}
          />
          <AboutSection />
          <SkillsSection />
          <ReviewsSection />
          <ContactSection />
        </main>

        <Footer />

        {/* Immersive Modal for Featured Reels triggered from Hero */}
        <VideoModal
          project={heroSelectedReel}
          onClose={() => setHeroSelectedReel(null)}
          onNavigate={handleNavigateHeroReel}
          hasPrev={heroReelIndex > 0}
          hasNext={heroReelIndex >= 0 && heroReelIndex < featuredReels.length - 1}
        />

        {/* Cinematic film grain over the whole page */}
        <div aria-hidden="true" className="grain-overlay" />
      </div>
    </MotionConfig>
  );
}

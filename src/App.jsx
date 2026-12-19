import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import PortfolioSection from './components/PortfolioSection';
import AboutSection from './components/AboutSection';
import SkillsSection from './components/SkillsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import VideoModal from './components/VideoModal';
import { PORTFOLIO_CATEGORIES } from './data/portfolioData';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [heroSelectedReel, setHeroSelectedReel] = useState(null);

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
    const workEl = document.getElementById('work');
    if (workEl) {
      workEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#080808] text-[#F5F5F7]">
        {/* Brief studio timecode loading transition */}
        <Preloader />

        {/* Sticky glass navigation */}
        <Navbar />

        <main>
          <HeroSection
            reels={featuredReels}
            onSelectReel={setHeroSelectedReel}
            onExploreShortForm={handleExploreShortForm}
          />
          <PortfolioSection
            activeFilter={activeCategory}
            onFilterChange={setActiveCategory}
          />
          <AboutSection />
          <SkillsSection />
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
      </div>
    </MotionConfig>
  );
}

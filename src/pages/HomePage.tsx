import { useEffect } from 'react';
import { AmbientBackground } from '@/components/AmbientBackground';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navbar } from '@/components/Navbar';
import { ScrollProgress } from '@/components/ScrollProgress';
import { usePortfolio } from '@/context/PortfolioContext';
import { useTheme } from '@/hooks/useTheme';
import { AboutSection } from '@/sections/AboutSection';
import { AchievementsSection } from '@/sections/AchievementsSection';
import { ContactSection } from '@/sections/ContactSection';
import { EducationSection } from '@/sections/EducationSection';
import { Footer } from '@/sections/Footer';
import { GitHubSection } from '@/sections/GitHubSection';
import { HeroSection } from '@/sections/HeroSection';
import { ProjectsSection } from '@/sections/ProjectsSection';
import { SkillsSection } from '@/sections/SkillsSection';

export function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { recordProfileView } = usePortfolio();

  useEffect(() => {
    void recordProfileView();
  }, [recordProfileView]);

  return (
    <div className="relative min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[var(--accent-indigo)] focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <LoadingScreen />
      <ScrollProgress />
      <AmbientBackground />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <EducationSection />
        <AchievementsSection />
        <GitHubSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}

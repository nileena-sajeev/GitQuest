import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { StatsSection } from '../components/StatsSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { LearningWorlds } from '../components/LearningWorlds';
import { GitCommandHub } from '../components/commands/GitCommandHub';
import { HowItWorks } from '../components/HowItWorks';
import { InteractiveTerminal } from '../components/InteractiveTerminal';
import { CTASection } from '../components/CTASection';
import { Footer } from '../components/Footer';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB]">
      <Navbar />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <LearningWorlds />
        <GitCommandHub mode="preview" />
        <HowItWorks />
        <InteractiveTerminal />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}

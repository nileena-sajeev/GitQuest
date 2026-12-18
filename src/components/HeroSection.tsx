import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Terminal } from 'lucide-react';
import { buildDashboardSummary, loadPlayerProgress } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';
import { scrollToSection } from '../utils/scroll';
import { TerminalWindow } from './TerminalWindow';

export function HeroSection() {
  const startRoute = useMemo(() => {
    const progress = loadPlayerProgress();
    const summary = buildDashboardSummary(PLAYABLE_MISSIONS, progress);
    return summary.nextMission?.mission.route ?? '/play/mission-01';
  }, []);

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[#263244]/80 pt-14 pb-20 sm:pt-20 sm:pb-28"
    >
      {/* Subtle Hacker Grid Background */}
      <div
        aria-hidden="true"
        className="bg-hacker-grid bg-grid-fade pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-[#22C55E]/6 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Copy & CTAs */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/30 bg-[#151D2E] px-3.5 py-1.5 text-xs font-medium text-[#22C55E] shadow-[0_0_20px_rgba(34,197,94,0.1)]">
              <span>⚡ Interactive Git Learning Game</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              Learn Git.
              <span className="mt-1 block text-[#22C55E]">Master GitHub.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              Level up your Git skills through interactive missions, simulated terminals,
              and real-world developer challenges.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to={startRoute}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-6 py-3.5 text-sm font-semibold text-[#0B1120] shadow-[0_0_25px_rgba(34,197,94,0.25)] transition-all hover:bg-[#16A34A] hover:shadow-[0_0_30px_rgba(34,197,94,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120]"
              >
                <Terminal className="h-4 w-4" aria-hidden="true" />
                Start Your GitQuest
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => scrollToSection('git-command-library')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] bg-[#151D2E] px-6 py-3.5 text-sm font-semibold text-[#F9FAFB] transition-all hover:border-[#06B6D4]/60 hover:bg-[#1B253A] hover:text-[#06B6D4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Explore Git Commands
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#94A3B8]">
              <button
                type="button"
                onClick={() => scrollToSection('worlds')}
                className="inline-flex items-center gap-1.5 font-mono text-[#06B6D4] transition-colors hover:text-[#22C55E] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Explore all 8 missions →
              </button>
              <span className="hidden text-[#263244] sm:inline">|</span>
              <span className="font-mono">
                Inspired by OverTheWire Bandit • Simulated CLI
              </span>
            </div>
          </div>

          {/* Right Column: Simulated Terminal Card */}
          <div className="animate-fade-up lg:col-span-6">
            <TerminalWindow />
          </div>
        </div>
      </div>
    </section>
  );
}

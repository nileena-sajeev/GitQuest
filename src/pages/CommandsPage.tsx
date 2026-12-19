import { ArrowLeft, GitBranch, LayoutDashboard, Play, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { GitCommandHub } from '../components/commands/GitCommandHub';
import { getNextUnlockedMission, loadPlayerProgress } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

export function CommandsPage() {
  const progress = loadPlayerProgress();
  const nextMissionRoute =
    getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds)?.route ??
    '/play/mission-01';
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB]">
      <header className="sticky top-0 z-40 border-b border-[#263244] bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#06B6D4]/50 hover:text-[#F9FAFB]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>

            <Link to="/" className="flex items-center gap-2">
              <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#151D2E] text-[#22C55E]">
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <GitBranch
                  className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full bg-[#0B1120] p-0.5 text-[#06B6D4]"
                  aria-hidden="true"
                />
              </span>
              <span className="font-mono text-base font-bold text-[#F9FAFB]">
                Git<span className="text-[#22C55E]">Quest</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Command library navigation" className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 text-xs font-medium text-[#06B6D4] hover:border-[#22C55E]/50"
            >
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <Link
              to={nextMissionRoute}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] px-3.5 py-1.5 text-xs font-semibold text-[#0B1120] hover:bg-[#16A34A]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play Missions</span>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <GitCommandHub mode="full" />
      </main>

      <Footer compact />
    </div>
  );
}

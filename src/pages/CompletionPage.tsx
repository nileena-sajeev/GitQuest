import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FinalCompletionView } from '../components/gamification/FinalCompletionView';
import {
  buildDashboardSummary,
  isGitQuestCompleted,
  loadPlayerProgress,
} from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

export function CompletionPage() {
  const [playerProgress, setPlayerProgress] = useState(() => loadPlayerProgress());
  const allCompleted = isGitQuestCompleted(
    PLAYABLE_MISSIONS,
    playerProgress.completedMissionIds
  );

  if (!allCompleted) {
    const summary = buildDashboardSummary(PLAYABLE_MISSIONS, playerProgress);
    const nextRoute = summary.nextMission?.mission.route ?? '/play/mission-01';
    const nextLabel = summary.nextMission?.mission.shortLabel ?? 'Mission 01';

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1120] px-4 py-12 text-[#F9FAFB]">
        <div className="w-full max-w-lg rounded-2xl border border-[#263244] bg-[#151D2E] p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
            Completion Certificate Locked
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F9FAFB]">
            Finish All 8 Missions First
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
            You have completed {summary.completedCount} of {summary.totalMissions}{' '}
            missions. Complete all 8 quests to unlock the Git Wizard completion
            celebration.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={nextRoute}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#0B1120] hover:bg-[#16A34A]"
            >
              Continue ({nextLabel})
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] px-5 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-[#F9FAFB]"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <FinalCompletionView
      playerProgress={playerProgress}
      onProgressReset={setPlayerProgress}
    />
  );
}

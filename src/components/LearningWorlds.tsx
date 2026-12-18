import { useMemo } from 'react';
import { ArrowRight, Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildDashboardSummary, loadPlayerProgress } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';
import { MissionProgressionCard } from './missions/MissionProgressionCard';

export function LearningWorlds() {
  const summary = useMemo(() => {
    const progress = loadPlayerProgress();
    return buildDashboardSummary(PLAYABLE_MISSIONS, progress);
  }, []);

  return (
    <section
      id="worlds"
      aria-labelledby="worlds-heading"
      className="border-b border-[#263244]/80 bg-[#0B1120] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>Mission Progression</span>
            </div>
            <h2
              id="worlds-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
            >
              Choose Your Adventure
            </h2>
            <p className="mt-2 text-base text-[#94A3B8]">
              Every command unlocks a new skill. Track your live mission status across
              all 8 quests.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[#263244] bg-[#151D2E] px-4 py-2 font-mono text-xs font-semibold text-[#06B6D4] transition-colors hover:border-[#22C55E]/50 hover:text-[#22C55E] md:self-auto"
          >
            <span>Open Player Dashboard ({summary.completedCount}/{summary.totalMissions})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {summary.missions.map((item) => (
            <MissionProgressionCard key={item.mission.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

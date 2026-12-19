import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MissionDefinition } from '../../missions/mission01';
import {
  getNextUnlockedMission,
  isMissionUnlocked,
  loadPlayerProgress,
} from '../../missions/progress';
import { getMissionById, PLAYABLE_MISSIONS } from '../../missions/registry';

interface LockedMissionCardProps {
  mission: MissionDefinition;
}

export function LockedMissionCard({ mission }: LockedMissionCardProps) {
  const progress = loadPlayerProgress();
  const requiredMission = mission.requiredMissionId
    ? getMissionById(mission.requiredMissionId)
    : undefined;

  const isRequiredUnlocked = requiredMission
    ? isMissionUnlocked(
        requiredMission,
        progress.completedMissionIds,
        PLAYABLE_MISSIONS
      )
    : false;

  const nextUnlockedMission =
    (isRequiredUnlocked ? requiredMission : undefined) ??
    getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds) ??
    PLAYABLE_MISSIONS[0];

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-[#263244] bg-[#151D2E] p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]">
        <Lock className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
        {mission.shortLabel} Locked
      </p>
      <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
        {mission.worldLabel}
      </p>
      <h1 className="mt-1.5 text-2xl font-bold text-[#F9FAFB]">
        {mission.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
        {requiredMission
          ? `Complete ${requiredMission.shortLabel}: ${requiredMission.title} to unlock this mission.`
          : 'Complete the previous mission to unlock this challenge.'}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          to={nextUnlockedMission.route}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A]"
        >
          Go to {nextUnlockedMission.shortLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] bg-[#0B1120] px-5 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Lightbulb,
  Lock,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MissionDefinition, MissionEvaluation } from '../../missions/mission01';
import { isMissionUnlocked } from '../../missions/progress';
import { getNextMission, getPreviousMission, PLAYABLE_MISSIONS } from '../../missions/registry';

interface MissionBriefPanelProps {
  mission: MissionDefinition;
  evaluation: MissionEvaluation;
  completedMissionIds: readonly string[];
  revealedHints: number;
  onRevealHint: () => void;
}

export function MissionBriefPanel({
  mission,
  evaluation,
  completedMissionIds,
  revealedHints,
  onRevealHint,
}: MissionBriefPanelProps) {
  const progressPercent = Math.round(
    (evaluation.completedCount / evaluation.totalCount) * 100
  );
  const allHintsShown = revealedHints >= mission.hints.length;
  const previousMission = getPreviousMission(mission.id);
  const nextMission = getNextMission(mission.id);
  const nextUnlocked = nextMission
    ? isMissionUnlocked(nextMission, completedMissionIds, PLAYABLE_MISSIONS)
    : false;

  return (
    <aside
      aria-labelledby="mission-brief-heading"
      className="flex flex-col gap-5 rounded-xl border border-[#263244] bg-[#151D2E] p-5"
    >
      {/* Mission Header */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#06B6D4]">
            {mission.worldLabel}
          </span>
          <span className="rounded-md border border-[#22C55E]/35 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#22C55E]">
            {mission.difficulty}
          </span>
        </div>

        <h1
          id="mission-brief-heading"
          className="mt-2.5 text-xl font-bold tracking-tight text-[#F9FAFB]"
        >
          {mission.title}
        </h1>

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#263244] bg-[#0B1120] px-2.5 py-1 font-mono text-xs text-[#22C55E]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reward: +{mission.xpReward} XP</span>
        </div>
      </div>

      {/* Story Description */}
      <div className="rounded-lg border border-[#263244]/80 bg-[#0B1120]/70 p-3.5">
        <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          <Shield className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
          <span>Mission Briefing</span>
        </div>
        <p className="text-sm leading-relaxed text-[#94A3B8]">{mission.story}</p>
      </div>

      {/* Objective Checklist */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F9FAFB]">
            Objectives
          </h2>
          <span className="font-mono text-xs text-[#06B6D4]">
            {evaluation.completedCount}/{evaluation.totalCount}
          </span>
        </div>

        {/* Progress Bar */}
        <div
          aria-hidden="true"
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B1120]"
        >
          <div
            className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ul className="mt-3 space-y-2">
          {evaluation.objectives.map((objective) => (
            <li
              key={objective.id}
              className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed transition-colors sm:text-[13px] ${
                objective.completed
                  ? 'border-[#22C55E]/35 bg-[#22C55E]/8 text-[#F9FAFB]'
                  : 'border-[#263244] bg-[#0B1120]/50 text-[#94A3B8]'
              }`}
            >
              {objective.completed ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]/60"
                  aria-hidden="true"
                />
              )}
              <span className={objective.completed ? 'font-medium' : ''}>
                {objective.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Progressive Hints */}
      <div className="border-t border-[#263244] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Field Hints
          </span>
          <button
            type="button"
            onClick={onRevealHint}
            disabled={allHintsShown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#06B6D4] transition-colors hover:bg-[#06B6D4]/20 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            {allHintsShown
              ? 'All Hints Revealed'
              : `Get Hint (${revealedHints}/${mission.hints.length})`}
          </button>
        </div>

        {revealedHints > 0 && (
          <ol className="mt-3 space-y-2">
            {mission.hints.slice(0, revealedHints).map((hint, index) => (
              <li
                key={hint}
                className="rounded-lg border border-[#06B6D4]/25 bg-[#0B1120] p-3 text-xs leading-relaxed text-[#F9FAFB]"
              >
                <span className="mr-1.5 font-mono font-bold text-[#06B6D4]">
                  Hint {index + 1}:
                </span>
                {hint}
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Previous / Next Mission Navigation */}
      <div className="flex items-center justify-between gap-2 border-t border-[#263244] pt-4">
        {previousMission ? (
          <Link
            to={previousMission.route}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-1.5 font-mono text-xs text-[#94A3B8] transition-colors hover:border-[#06B6D4]/50 hover:text-[#F9FAFB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{previousMission.shortLabel}</span>
          </Link>
        ) : (
          <span />
        )}

        {nextMission &&
          (nextUnlocked ? (
            <Link
              to={nextMission.route}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E] hover:text-[#0B1120]"
            >
              <span>{nextMission.shortLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              title={`Complete ${mission.shortLabel} to unlock ${nextMission.shortLabel}`}
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-1.5 font-mono text-xs text-[#94A3B8]/55"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>{nextMission.shortLabel}</span>
            </span>
          ))}
      </div>
    </aside>
  );
}

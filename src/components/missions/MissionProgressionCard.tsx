import { ArrowRight, CheckCircle2, Lock, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Difficulty } from '../../data/curriculum';
import type { MissionOverviewItem, MissionPlayStatus } from '../../missions/progress';

interface MissionProgressionCardProps {
  item: MissionOverviewItem;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Beginner: 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]',
  Intermediate: 'border-[#06B6D4]/35 bg-[#06B6D4]/10 text-[#06B6D4]',
  Advanced: 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]',
  Expert: 'border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#FB7185]',
};

const STATUS_STYLES: Record<MissionPlayStatus, string> = {
  Locked: 'border-[#263244] bg-[#0B1120] text-[#94A3B8]',
  Available: 'border-[#06B6D4]/40 bg-[#06B6D4]/15 text-[#06B6D4]',
  'In Progress': 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]',
  Completed: 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]',
};

function getCtaLabel(status: MissionPlayStatus): string {
  switch (status) {
    case 'Available':
      return 'Start Mission';
    case 'In Progress':
      return 'Continue Mission';
    case 'Completed':
      return 'Replay Mission';
    case 'Locked':
      return 'Locked';
  }
}

export function MissionProgressionCard({ item }: MissionProgressionCardProps) {
  const { mission, status, completedObjectives, totalObjectives } = item;
  const missionNumber = mission.shortLabel.replace('Mission ', '');
  const isLocked = status === 'Locked';
  const isCompleted = status === 'Completed';
  const ctaLabel = getCtaLabel(status);

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-xl border bg-[#151D2E] p-5 transition-all duration-200 ${
        isLocked
          ? 'border-[#263244]/80 opacity-80'
          : isCompleted
            ? 'border-[#22C55E]/40 hover:-translate-y-0.5 hover:border-[#22C55E]/70 hover:shadow-[0_12px_30px_rgba(34,197,94,0.12)]'
            : 'border-[#06B6D4]/40 hover:-translate-y-0.5 hover:border-[#22C55E]/60 hover:shadow-[0_12px_30px_rgba(0,0,0,0.35)]'
      }`}
    >
      <div>
        {/* Top Row: Number + Status + Difficulty */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tracking-wider text-[#94A3B8]">
            MISSION {missionNumber}
          </span>

          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${DIFFICULTY_STYLES[mission.difficulty]}`}
            >
              {mission.difficulty}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${STATUS_STYLES[status]}`}
            >
              {isLocked && <Lock className="h-2.5 w-2.5" aria-hidden="true" />}
              {isCompleted && (
                <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
              )}
              {status}
            </span>
          </div>
        </div>

        {/* World + Title */}
        <p className="mt-3 font-mono text-[11px] text-[#06B6D4]">{mission.worldLabel}</p>
        <h3 className="mt-1 text-lg font-bold tracking-tight text-[#F9FAFB]">
          {mission.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
          {mission.story}
        </p>
      </div>

      {/* Bottom Metadata + Action */}
      <div className="mt-5 border-t border-[#263244]/80 pt-4">
        <div className="mb-3 flex items-center justify-between font-mono text-xs">
          <span className="inline-flex items-center gap-1 text-[#22C55E]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />+{mission.xpReward} XP
          </span>
          <span className="text-[#94A3B8]">
            {completedObjectives}/{totalObjectives} objectives
          </span>
        </div>

        {isLocked ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-2 font-mono text-xs font-semibold text-[#94A3B8]/60"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {ctaLabel}
          </button>
        ) : (
          <Link
            to={mission.route}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] ${
              isCompleted
                ? 'border border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0B1120]'
                : 'bg-[#22C55E] text-[#0B1120] hover:bg-[#16A34A]'
            }`}
          >
            {status === 'Completed' ? (
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  Lock,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import type { MissionDefinition } from '../../missions/mission01';
import { isMissionUnlocked } from '../../missions/progress';
import { PLAYABLE_MISSIONS } from '../../missions/registry';

interface MissionHeaderProps {
  mission: MissionDefinition;
  xpEarned: number;
  totalXp: number;
  completedMissionIds: readonly string[];
  isCompleted: boolean;
  onReset: () => void;
  onOpenSummary: () => void;
}

export function MissionHeader({
  mission,
  xpEarned,
  totalXp,
  completedMissionIds,
  isCompleted,
  onReset,
  onOpenSummary,
}: MissionHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#263244] bg-[#0B1120]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Back & Brand */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#06B6D4]/50 hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#151D2E] text-[#22C55E]">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <GitBranch
                className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full bg-[#0B1120] p-0.5 text-[#06B6D4]"
                aria-hidden="true"
              />
            </span>
            <div className="leading-tight">
              <p className="font-mono text-sm font-bold text-[#F9FAFB]">
                Git<span className="text-[#22C55E]">Quest</span>
              </p>
              <p className="hidden font-mono text-[11px] text-[#94A3B8] xl:block">
                {mission.shortLabel} • {mission.title}
              </p>
            </div>
          </div>
        </div>

        {/* Center: Mission Progression Bar (01 -> ... -> 08) */}
        <nav
          aria-label="Mission navigation"
          className="order-3 flex w-full items-center justify-start gap-1 overflow-x-auto pb-1 sm:justify-center lg:order-2 lg:w-auto lg:pb-0"
        >
          {PLAYABLE_MISSIONS.map((item, idx) => {
            const isCurrent = item.id === mission.id;
            const itemCompleted = completedMissionIds.includes(item.id);
            const itemUnlocked = isMissionUnlocked(
              item,
              completedMissionIds,
              PLAYABLE_MISSIONS
            );
            const numLabel = item.shortLabel.replace('Mission ', 'M');

            return (
              <Fragment key={item.id}>
                {idx > 0 && (
                  <ChevronRight
                    className="h-3 w-3 shrink-0 text-[#94A3B8]/40"
                    aria-hidden="true"
                  />
                )}
                {itemUnlocked ? (
                  <Link
                    to={item.route}
                    title={`${item.shortLabel}: ${item.title}`}
                    aria-label={`${item.shortLabel}: ${item.title}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      isCurrent
                        ? 'border-[#22C55E]/60 bg-[#22C55E]/15 text-[#22C55E]'
                        : itemCompleted
                          ? 'border-[#263244] bg-[#151D2E] text-[#F9FAFB] hover:border-[#22C55E]/40'
                          : 'border-[#263244] bg-[#151D2E] text-[#94A3B8] hover:border-[#06B6D4]/50 hover:text-[#F9FAFB]'
                    }`}
                  >
                    {itemCompleted && (
                      <CheckCircle2
                        className="h-3 w-3 text-[#22C55E]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{numLabel}</span>
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    title={`${item.shortLabel}: ${item.title} (Locked)`}
                    aria-label={`${item.shortLabel}: ${item.title} (Locked)`}
                    className="inline-flex shrink-0 cursor-not-allowed items-center gap-1 rounded-md border border-[#263244]/70 bg-[#0B1120] px-2 py-1 font-mono text-[11px] text-[#94A3B8]/55"
                  >
                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{numLabel}</span>
                  </span>
                )}
              </Fragment>
            );
          })}
        </nav>

        {/* Right: XP, Summary & Reset */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          {isCompleted && (
            <button
              type="button"
              onClick={onOpenSummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/45 bg-[#22C55E]/15 px-3 py-1.5 font-mono text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Summary</span>
            </button>
          )}

          <div
            aria-label={`Mission XP: ${xpEarned} of ${mission.xpReward}. Total XP: ${totalXp}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 font-mono text-xs"
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${totalXp > 0 || xpEarned > 0 ? 'text-[#22C55E]' : 'text-[#94A3B8]'}`}
              aria-hidden="true"
            />
            <span className="font-bold text-[#22C55E]">{totalXp}</span>
            <span className="text-[#94A3B8]">XP</span>
          </div>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset mission repository and objectives"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#F87171]/50 hover:text-[#F87171] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}

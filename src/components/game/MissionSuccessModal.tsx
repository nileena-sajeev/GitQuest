import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAchievementForMission } from '../../missions/achievements';
import type { MissionDefinition } from '../../missions/mission01';
import { getMissionById } from '../../missions/registry';
import { XpCountUp } from '../gamification/XpCountUp';

interface MissionSuccessModalProps {
  mission: MissionDefinition;
  open: boolean;
  xpNewlyAwarded: boolean;
  totalXp: number;
  onClose: () => void;
  onReset: () => void;
}

export function MissionSuccessModal({
  mission,
  open,
  xpNewlyAwarded,
  totalXp,
  onClose,
  onReset,
}: MissionSuccessModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const nextMission = mission.nextMissionId
    ? getMissionById(mission.nextMissionId)
    : undefined;
  const unlockedAchievement = getAchievementForMission(mission.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-completed-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/80 p-4 backdrop-blur-sm"
    >
      <div className="animate-fade-up relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#22C55E]/50 bg-[#151D2E] p-6 shadow-[0_0_50px_rgba(34,197,94,0.2)] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mission completed dialog"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] text-[#94A3B8] transition-colors hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Trophy + XP */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E] shadow-[0_0_25px_rgba(34,197,94,0.25)]">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>

          <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#22C55E]">
            MISSION COMPLETED
          </p>
          <h2
            id="mission-completed-title"
            className="mt-1 text-2xl font-extrabold text-[#F9FAFB]"
          >
            {mission.title}
          </h2>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/40 bg-[#0B1120] px-4 py-1.5 font-mono text-sm font-bold text-[#22C55E]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                +<XpCountUp target={mission.xpReward} /> XP
                {!xpNewlyAwarded ? ' (Claimed)' : ''}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/35 bg-[#0B1120] px-3.5 py-1.5 font-mono text-xs font-semibold text-[#06B6D4]">
              Total: {totalXp} XP
            </span>
          </div>
        </div>

        {/* Achievement Unlocked */}
        {unlockedAchievement && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/8 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#0B1120] text-[#22C55E]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#22C55E]">
                Achievement Unlocked
              </p>
              <p className="truncate text-sm font-bold text-[#F9FAFB]">
                {unlockedAchievement.title}
              </p>
              <p className="text-xs text-[#94A3B8]">
                {unlockedAchievement.description}
              </p>
            </div>
          </div>
        )}

        {/* Summary of Commands Learned */}
        <div className="mt-5 rounded-xl border border-[#263244] bg-[#0B1120] p-4">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
            Commands Mastered
          </h3>
          <ul className="mt-3 space-y-2.5">
            {mission.commandsLearned.map((item) => (
              <li key={item.command} className="flex items-start gap-2.5 text-xs">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]"
                  aria-hidden="true"
                />
                <div>
                  <code className="font-mono font-semibold text-[#F9FAFB]">
                    {item.command}
                  </code>
                  <span className="text-[#94A3B8]"> — {item.summary}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {nextMission ? (
            <Link
              to={nextMission.route}
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <span>Next: {nextMission.shortLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Dashboard
            </Link>
          )}

          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:border-[#06B6D4]/50 hover:text-[#F9FAFB]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:border-[#F87171]/50 hover:text-[#F87171] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Replay
          </button>
        </div>
      </div>
    </div>
  );
}

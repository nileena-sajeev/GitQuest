import {
  GitBranch,
  GitMerge,
  GitPullRequest,
  Globe,
  Lock,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import type {
  AchievementIconName,
  AchievementStatus,
} from '../../missions/achievements';

interface AchievementCardProps {
  achievement: AchievementStatus;
}

function AchievementIcon({
  name,
  className,
}: {
  name: AchievementIconName;
  className?: string;
}) {
  switch (name) {
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'git-branch':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'git-merge':
      return <GitMerge className={className} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'git-pull-request':
      return <GitPullRequest className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

export function AchievementCard({ achievement }: AchievementCardProps) {
  return (
    <article
      aria-label={`${achievement.title} achievement: ${
        achievement.unlocked ? 'Unlocked' : 'Locked'
      }`}
      className={`flex items-start gap-3.5 rounded-xl border p-4 transition-all duration-200 ${
        achievement.unlocked
          ? 'border-[#22C55E]/40 bg-[#151D2E] shadow-[0_0_24px_rgba(34,197,94,0.08)]'
          : 'border-[#263244] bg-[#111827]/75 opacity-75'
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
          achievement.unlocked
            ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
            : 'border-[#263244] bg-[#0B1120] text-[#94A3B8]'
        }`}
      >
        {achievement.unlocked ? (
          <AchievementIcon name={achievement.icon} className="h-5 w-5" />
        ) : (
          <Lock className="h-4 w-4" aria-hidden="true" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-bold text-[#F9FAFB]">
            {achievement.title}
          </h3>
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
              achievement.unlocked
                ? 'bg-[#22C55E]/15 text-[#22C55E]'
                : 'bg-[#0B1120] text-[#94A3B8]'
            }`}
          >
            {achievement.unlocked ? 'Unlocked' : 'Locked'}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#94A3B8]">{achievement.description}</p>
      </div>
    </article>
  );
}

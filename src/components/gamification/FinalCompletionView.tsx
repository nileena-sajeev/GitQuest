import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Home,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  buildDashboardSummary,
  resetAllPlayerProgress,
  type PlayerProgressState,
} from '../../missions/progress';
import { PLAYABLE_MISSIONS } from '../../missions/registry';
import { ResetConfirmModal } from '../game/ResetConfirmModal';
import { XpCountUp } from './XpCountUp';

interface FinalCompletionViewProps {
  playerProgress: PlayerProgressState;
  onProgressReset?: (nextProgress: PlayerProgressState) => void;
}

const CELEBRATION_PARTICLES = [
  { top: '8%', left: '10%', size: 'h-2 w-2', color: 'bg-[#22C55E]', delay: '0s' },
  { top: '14%', left: '84%', size: 'h-2.5 w-2.5', color: 'bg-[#06B6D4]', delay: '0.6s' },
  { top: '28%', left: '6%', size: 'h-1.5 w-1.5', color: 'bg-[#06B6D4]', delay: '1.2s' },
  { top: '22%', left: '92%', size: 'h-2 w-2', color: 'bg-[#22C55E]', delay: '1.8s' },
  { top: '65%', left: '8%', size: 'h-2 w-2', color: 'bg-[#22C55E]', delay: '0.9s' },
  { top: '72%', left: '90%', size: 'h-2.5 w-2.5', color: 'bg-[#06B6D4]', delay: '1.5s' },
  { top: '84%', left: '18%', size: 'h-1.5 w-1.5', color: 'bg-[#06B6D4]', delay: '2.1s' },
  { top: '82%', left: '78%', size: 'h-2 w-2', color: 'bg-[#22C55E]', delay: '0.4s' },
] as const;

const MASTERED_COMMANDS = [
  'git init',
  'git status',
  'git add',
  'git commit',
  'git log',
  'git branch',
  'git checkout',
  'git merge',
  'git remote',
  'git push',
  'git fetch',
  'git pull',
  'git stash',
  'git reset',
  'git rebase',
] as const;

export function FinalCompletionView({
  playerProgress,
  onProgressReset,
}: FinalCompletionViewProps) {
  const navigate = useNavigate();
  const [showReplayConfirm, setShowReplayConfirm] = useState(false);

  const summary = buildDashboardSummary(PLAYABLE_MISSIONS, playerProgress);
  const unlockedAchievements = summary.achievements.filter((a) => a.unlocked);
  const gitWizardAchievement = summary.achievements.find(
    (a) => a.id === 'git-wizard'
  );

  const handleConfirmReplay = () => {
    const reset = resetAllPlayerProgress(PLAYABLE_MISSIONS.map((m) => m.id));
    setShowReplayConfirm(false);
    onProgressReset?.(reset);
    navigate('/play/mission-01');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B1120] px-4 py-10 text-[#F9FAFB] sm:px-6 sm:py-14">
      {/* Subtle Hacker Grid & Ambient Celebratory Glow */}
      <div
        aria-hidden="true"
        className="bg-hacker-grid bg-grid-fade pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-[#22C55E]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-10 h-72 w-72 rounded-full bg-[#06B6D4]/10 blur-3xl"
      />

      {/* Celebratory Floating Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CELEBRATION_PARTICLES.map((particle, idx) => (
          <span
            key={idx}
            style={{
              top: particle.top,
              left: particle.left,
              animationDelay: particle.delay,
            }}
            className={`animate-float-particle absolute rounded-full ${particle.size} ${particle.color}`}
          />
        ))}
      </div>

      <div className="animate-fade-up relative mx-auto max-w-4xl">
        {/* Certificate-Style Outer Card */}
        <div className="rounded-2xl border border-[#22C55E]/45 bg-[#151D2E]/95 p-6 shadow-[0_0_70px_rgba(34,197,94,0.16)] backdrop-blur-md sm:p-10">
          {/* Top Certificate Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263244] pb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#22C55E]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              GitQuest Successfully Completed
            </span>
            <span className="font-mono text-xs text-[#06B6D4]">
              Certificate of Git &amp; GitHub Mastery
            </span>
          </div>

          {/* Hero Trophy & Headline */}
          <div className="mt-8 flex flex-col items-center text-center">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#22C55E]/50 bg-[#0B1120] text-[#22C55E] shadow-[0_0_35px_rgba(34,197,94,0.28)]">
              <Trophy className="h-10 w-10" aria-hidden="true" />
              <Sparkles
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full border border-[#06B6D4]/50 bg-[#151D2E] p-1 text-[#06B6D4]"
                aria-hidden="true"
              />
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-5xl">
              Congratulations,{' '}
              <span className="text-[#22C55E]">Git Wizard!</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              You&apos;ve successfully completed GitQuest! From your first commit to
              advanced Git operations, you&apos;ve mastered the journey of Git and
              GitHub.
            </p>
          </div>

          {/* Key Completion Metrics */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#22C55E]/40 bg-[#0B1120] p-5 text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-[#94A3B8]">
                Total XP Earned
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-[#22C55E]">
                <XpCountUp target={summary.totalXp} durationMs={750} /> XP
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#06B6D4]">
                Level {summary.levelInfo.level} • {summary.levelInfo.title}
              </p>
            </div>

            <div className="rounded-xl border border-[#06B6D4]/35 bg-[#0B1120] p-5 text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-[#94A3B8]">
                Missions Completed
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-[#F9FAFB]">
                {summary.completedCount}/{summary.totalMissions}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#22C55E]">
                {summary.completionPercent}% Curriculum Mastery
              </p>
            </div>

            <div className="rounded-xl border border-[#263244] bg-[#0B1120] p-5 text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-[#94A3B8]">
                Achievements Unlocked
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-[#06B6D4]">
                {unlockedAchievements.length}/{summary.achievements.length}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#22C55E]">
                {gitWizardAchievement?.unlocked
                  ? 'Git Wizard Unlocked'
                  : 'All Milestones'}
              </p>
            </div>
          </div>

          {/* Git Wizard Achievement Spotlight */}
          {gitWizardAchievement && (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/8 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#22C55E]/45 bg-[#0B1120] text-[#22C55E]">
                  <Award className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#22C55E]">
                    Final Achievement Unlocked
                  </p>
                  <h2 className="text-lg font-bold text-[#F9FAFB]">
                    {gitWizardAchievement.title}
                  </h2>
                  <p className="text-xs text-[#94A3B8]">
                    Awarded for completing all 8 missions including Advanced Operations.
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/40 bg-[#0B1120] px-3 py-1 font-mono text-xs font-semibold text-[#22C55E]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Unlocked
              </span>
            </div>
          )}

          {/* Journey Summary & Commands Mastered */}
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-xl border border-[#263244] bg-[#0B1120] p-5 lg:col-span-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                Journey Summary
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs">
                <li className="flex items-center justify-between border-b border-[#263244]/70 pb-2">
                  <span className="text-[#94A3B8]">Total missions completed</span>
                  <span className="font-mono font-bold text-[#F9FAFB]">
                    {summary.completedCount}/{summary.totalMissions}
                  </span>
                </li>
                <li className="flex items-center justify-between border-b border-[#263244]/70 pb-2">
                  <span className="text-[#94A3B8]">Total XP earned</span>
                  <span className="font-mono font-bold text-[#22C55E]">
                    {summary.totalXp} XP
                  </span>
                </li>
                <li className="flex items-center justify-between border-b border-[#263244]/70 pb-2">
                  <span className="text-[#94A3B8]">Achievements unlocked</span>
                  <span className="font-mono font-bold text-[#06B6D4]">
                    {unlockedAchievements.length}/{summary.achievements.length}
                  </span>
                </li>
                <li className="flex items-center justify-between pt-0.5">
                  <span className="text-[#94A3B8]">Completion status</span>
                  <span className="font-mono font-semibold text-[#22C55E]">
                    GitQuest Successfully Completed
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[#263244] bg-[#0B1120] p-5 lg:col-span-7">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
                  Git Commands Mastered
                </h2>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {MASTERED_COMMANDS.map((cmd) => (
                  <code
                    key={cmd}
                    className="rounded-md border border-[#263244] bg-[#151D2E] px-2.5 py-1 font-mono text-xs text-[#06B6D4]"
                  >
                    {cmd}
                  </code>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Action Buttons */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-3 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Return to Dashboard
            </Link>

            <Link
              to="/commands"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#06B6D4]/45 bg-[#06B6D4]/15 px-4 py-3 text-sm font-semibold text-[#06B6D4] transition-colors hover:bg-[#06B6D4]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Explore Git Commands
            </Link>

            <button
              type="button"
              onClick={() => setShowReplayConfirm(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-3 text-sm font-semibold text-[#F9FAFB] transition-colors hover:border-[#F59E0B]/50 hover:text-[#F59E0B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Replay GitQuest
            </button>

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-3 text-sm font-semibold text-[#94A3B8] transition-colors hover:border-[#22C55E]/40 hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      <ResetConfirmModal
        open={showReplayConfirm}
        missionLabel="GitQuest Progress"
        description="This will reset all 8 missions, XP, achievements, and saved virtual repositories back to the beginning so you can replay GitQuest from Mission 01."
        onCancel={() => setShowReplayConfirm(false)}
        onConfirm={handleConfirmReplay}
      />
    </div>
  );
}

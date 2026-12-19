import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  GitBranch,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { ResetConfirmModal } from '../components/game/ResetConfirmModal';
import { AchievementCard } from '../components/gamification/AchievementCard';
import { MissionProgressionCard } from '../components/missions/MissionProgressionCard';
import {
  buildDashboardSummary,
  loadPlayerProgress,
  resetAllPlayerProgress,
} from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

export function DashboardPage() {
  const [playerProgress, setPlayerProgress] = useState(() => loadPlayerProgress());
  const [showResetAllConfirm, setShowResetAllConfirm] = useState(false);
  const summary = useMemo(
    () => buildDashboardSummary(PLAYABLE_MISSIONS, playerProgress),
    [playerProgress]
  );

  const handleConfirmResetAll = () => {
    const reset = resetAllPlayerProgress(PLAYABLE_MISSIONS.map((m) => m.id));
    setPlayerProgress(reset);
    setShowResetAllConfirm(false);
  };

  const unlockedAchievementsCount = summary.achievements.filter(
    (a) => a.unlocked
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-[#F9FAFB]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#263244] bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#151D2E] text-[#22C55E]">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <GitBranch
                className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full bg-[#0B1120] p-0.5 text-[#06B6D4]"
                aria-hidden="true"
              />
            </span>
            <span className="font-mono text-lg font-bold tracking-tight text-[#F9FAFB]">
              Git<span className="text-[#22C55E]">Quest</span>
            </span>
          </Link>

          <nav aria-label="Dashboard navigation" className="flex items-center gap-5">
            <Link
              to="/"
              className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB]"
            >
              Home
            </Link>
            <Link
              to="/dashboard"
              aria-current="page"
              className="text-sm font-semibold text-[#22C55E]"
            >
              Dashboard
            </Link>
            <Link
              to={summary.nextMission?.mission.route ?? '/play/mission-01'}
              className="hidden items-center gap-1.5 rounded-lg bg-[#22C55E] px-4 py-2 text-xs font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] sm:inline-flex"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {summary.nextMission ? 'Continue Quest' : 'Replay Missions'}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Dashboard Welcome Header */}
        <section
          aria-labelledby="dashboard-welcome-heading"
          className="rounded-2xl border border-[#263244] bg-[#151D2E] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                Player Command Center
              </p>
              <h1
                id="dashboard-welcome-heading"
                className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-3xl"
              >
                Welcome back, Developer
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">
                Track your mission progress, earn XP across simulated Git challenges,
                and unlock every achievement.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-[#06B6D4]/35 bg-[#0B1120] px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Player Level
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#06B6D4]">
                  Level {summary.levelInfo.level} • {summary.levelInfo.title}
                </p>
              </div>
              <div className="rounded-xl border border-[#22C55E]/35 bg-[#0B1120] px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Total XP
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#22C55E]">
                  {summary.totalXp} XP
                </p>
              </div>
              <div className="rounded-xl border border-[#263244] bg-[#0B1120] px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Completion
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#F9FAFB]">
                  {summary.completionPercent}%
                </p>
              </div>
            </div>
          </div>

          {/* XP Level Progress Bar */}
          <div className="mt-6 rounded-xl border border-[#263244] bg-[#0B1120] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="font-semibold text-[#F9FAFB]">
                Level {summary.levelInfo.level} Progress
              </span>
              {summary.levelInfo.nextLevelXp !== null ? (
                <span className="text-[#94A3B8]">
                  <span className="text-[#22C55E]">{summary.levelInfo.currentXp}</span> /{' '}
                  {summary.levelInfo.nextLevelXp} XP ({summary.levelInfo.xpToNextLevel} XP
                  to Level {summary.levelInfo.level + 1})
                </span>
              ) : (
                <span className="text-[#22C55E]">Max Level Reached</span>
              )}
            </div>
            <div
              role="progressbar"
              aria-valuenow={summary.levelInfo.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="XP progress to next level"
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#151D2E]"
            >
              <div
                className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
                style={{ width: `${summary.levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* 4 Stats Cards */}
        <section aria-label="Player statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#263244] bg-[#151D2E] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#94A3B8]">Total XP</span>
              <Sparkles className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#22C55E]">
              {summary.totalXp}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">Earned from completed quests</p>
          </div>

          <div className="rounded-xl border border-[#263244] bg-[#151D2E] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#94A3B8]">
                Missions Completed
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#F9FAFB]">
              {summary.completedCount}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Out of {summary.totalMissions} missions
            </p>
          </div>

          <div className="rounded-xl border border-[#263244] bg-[#151D2E] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#94A3B8]">
                Missions Remaining
              </span>
              <Compass className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#06B6D4]">
              {summary.remainingCount}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {summary.remainingCount === 0
                ? 'All quests mastered'
                : 'Available along the quest path'}
            </p>
          </div>

          <div className="rounded-xl border border-[#263244] bg-[#151D2E] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#94A3B8]">Current Level</span>
              <Award className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-3xl font-bold text-[#F9FAFB]">
              Lvl {summary.levelInfo.level}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">{summary.levelInfo.title}</p>
          </div>
        </section>

        {/* Continue Learning Spotlight */}
        <section aria-labelledby="continue-learning-heading">
          <h2
            id="continue-learning-heading"
            className="mb-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]"
          >
            Continue Learning
          </h2>

          {summary.nextMission ? (
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#22C55E]/40 bg-[#151D2E] p-6 shadow-[0_0_30px_rgba(34,197,94,0.08)] sm:flex-row sm:items-center">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[#06B6D4]/35 bg-[#06B6D4]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#06B6D4]">
                    {summary.nextMission.mission.shortLabel}
                  </span>
                  <span className="rounded-md border border-[#22C55E]/35 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#22C55E]">
                    {summary.nextMission.mission.difficulty}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#22C55E]">
                    +{summary.nextMission.mission.xpReward} XP
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#F9FAFB]">
                  {summary.nextMission.mission.title}
                </h3>
                <p className="max-w-2xl text-sm text-[#94A3B8]">
                  {summary.nextMission.mission.story}
                </p>
                <p className="font-mono text-xs text-[#94A3B8]">
                  Progress: {summary.nextMission.completedObjectives}/
                  {summary.nextMission.totalObjectives} objectives ({summary.nextMission.status})
                </p>
              </div>

              <Link
                to={summary.nextMission.mission.route}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-6 py-3 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A]"
              >
                <span>
                  {summary.nextMission.status === 'In Progress'
                    ? 'Continue Mission'
                    : 'Start Mission'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#22C55E]/50 bg-[#151D2E] p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]">
                  <Trophy className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#F9FAFB]">
                    All 8 Missions Completed!
                  </h3>
                  <p className="text-sm text-[#94A3B8]">
                    You have mastered the full GitQuest curriculum. Replay any mission
                    below to sharpen your workflow.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/completed"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B1120] hover:bg-[#16A34A]"
                >
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  View Final Certificate
                </Link>
                <Link
                  to="/play/mission-01"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/15 px-5 py-2.5 font-mono text-xs font-semibold text-[#22C55E] hover:bg-[#22C55E] hover:text-[#0B1120]"
                >
                  Replay Mission 01
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Mission Progression Grid */}
        <section aria-labelledby="mission-progression-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Mission Progression</span>
              </div>
              <h2
                id="mission-progression-heading"
                className="mt-1 text-2xl font-bold text-[#F9FAFB]"
              >
                8-Mission Quest Path
              </h2>
            </div>
            <span className="font-mono text-xs text-[#94A3B8]">
              Mission 01 → Mission 08
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {summary.missions.map((item) => (
              <MissionProgressionCard key={item.mission.id} item={item} />
            ))}
          </div>
        </section>

        {/* Achievements Section */}
        <section aria-labelledby="achievements-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                <span>Milestones</span>
              </div>
              <h2
                id="achievements-heading"
                className="mt-1 text-2xl font-bold text-[#F9FAFB]"
              >
                Achievements
              </h2>
            </div>
            <span className="font-mono text-xs text-[#94A3B8]">
              {unlockedAchievementsCount}/{summary.achievements.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary.achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </section>

        {/* Reset All Progress Option */}
        {summary.totalXp > 0 && (
          <div className="flex justify-end border-t border-[#263244] pt-6">
            <button
              type="button"
              onClick={() => setShowResetAllConfirm(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#263244] bg-[#151D2E] px-4 py-2 text-xs font-medium text-[#94A3B8] transition-colors hover:border-[#F87171]/50 hover:text-[#F87171] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset All Progress
            </button>
          </div>
        )}
      </main>

      <ResetConfirmModal
        open={showResetAllConfirm}
        missionLabel="All Progress"
        description="This will clear all mission workspaces, completed missions, unlocked achievements, and earned XP back to 0."
        onCancel={() => setShowResetAllConfirm(false)}
        onConfirm={handleConfirmResetAll}
      />

      <Footer compact />
    </div>
  );
}

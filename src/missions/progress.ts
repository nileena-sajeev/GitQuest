import type { VirtualRepository } from '../engine/types';
import { getAchievementsWithStatus, type AchievementStatus } from './achievements';
import type { MissionDefinition, MissionEvaluationContext } from './mission01';

export interface PlayerProgressState {
  totalXp: number;
  awardedMissionIds: string[];
  completedMissionIds: string[];
}

export type MissionPlayStatus = 'Locked' | 'Available' | 'In Progress' | 'Completed';

export interface LevelProgressInfo {
  level: number;
  title: string;
  currentXp: number;
  levelMinXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpRequiredForNext: number;
  xpToNextLevel: number;
  progressPercent: number;
}

export interface StoredMissionSnapshot {
  repository: VirtualRepository;
  commandHistory: string[];
  contextFlags: MissionEvaluationContext;
}

export interface MissionOverviewItem {
  mission: MissionDefinition;
  status: MissionPlayStatus;
  completedObjectives: number;
  totalObjectives: number;
}

export interface DashboardSummary {
  totalXp: number;
  completedCount: number;
  remainingCount: number;
  totalMissions: number;
  completionPercent: number;
  levelInfo: LevelProgressInfo;
  nextMission: MissionOverviewItem | null;
  missions: MissionOverviewItem[];
  achievements: AchievementStatus[];
}

const LEVEL_THRESHOLDS: ReadonlyArray<{
  level: number;
  minXp: number;
  title: string;
}> = [
  { level: 1, minXp: 0, title: 'Terminal Rookie' },
  { level: 2, minXp: 100, title: 'Commit Apprentice' },
  { level: 3, minXp: 250, title: 'Branch Navigator' },
  { level: 4, minXp: 450, title: 'Merge Tactician' },
  { level: 5, minXp: 700, title: 'Remote Specialist' },
  { level: 6, minXp: 1000, title: 'GitHub Collaborator' },
  { level: 7, minXp: 1500, title: 'Git Architect' },
];

export const PROGRESS_STORAGE_KEY = 'gitquest.player.progress.v1';

export function createInitialPlayerProgress(): PlayerProgressState {
  return {
    totalXp: 0,
    awardedMissionIds: [],
    completedMissionIds: [],
  };
}

export function computePlayerLevel(totalXp: number): LevelProgressInfo {
  const safeXp = Math.max(0, totalXp);
  let activeIndex = 0;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_THRESHOLDS[i].minXp) {
      activeIndex = i;
    }
  }

  const currentTier = LEVEL_THRESHOLDS[activeIndex];
  const nextTier = LEVEL_THRESHOLDS[activeIndex + 1] ?? null;

  if (!nextTier) {
    return {
      level: currentTier.level,
      title: currentTier.title,
      currentXp: safeXp,
      levelMinXp: currentTier.minXp,
      nextLevelXp: null,
      xpIntoLevel: safeXp - currentTier.minXp,
      xpRequiredForNext: 0,
      xpToNextLevel: 0,
      progressPercent: 100,
    };
  }

  const xpIntoLevel = safeXp - currentTier.minXp;
  const xpRequiredForNext = nextTier.minXp - currentTier.minXp;
  const xpToNextLevel = Math.max(0, nextTier.minXp - safeXp);
  const progressPercent = Math.min(
    100,
    Math.round((xpIntoLevel / xpRequiredForNext) * 100)
  );

  return {
    level: currentTier.level,
    title: currentTier.title,
    currentXp: safeXp,
    levelMinXp: currentTier.minXp,
    nextLevelXp: nextTier.minXp,
    xpIntoLevel,
    xpRequiredForNext,
    xpToNextLevel,
    progressPercent,
  };
}

/**
 * Awards XP at most once per mission ID to prevent duplicate XP rewards.
 */
export function awardMissionCompletion(
  current: PlayerProgressState,
  missionId: string,
  xpReward: number
): { progress: PlayerProgressState; xpNewlyAwarded: boolean } {
  const alreadyCompleted = current.completedMissionIds.includes(missionId);
  const alreadyAwarded = current.awardedMissionIds.includes(missionId);

  if (alreadyCompleted && alreadyAwarded) {
    return { progress: current, xpNewlyAwarded: false };
  }

  const nextCompleted = alreadyCompleted
    ? current.completedMissionIds
    : [...current.completedMissionIds, missionId];

  const nextAwarded = alreadyAwarded
    ? current.awardedMissionIds
    : [...current.awardedMissionIds, missionId];

  const nextTotalXp = alreadyAwarded ? current.totalXp : current.totalXp + xpReward;

  return {
    progress: {
      totalXp: nextTotalXp,
      awardedMissionIds: nextAwarded,
      completedMissionIds: nextCompleted,
    },
    xpNewlyAwarded: !alreadyAwarded,
  };
}

export function isMissionUnlocked(
  mission: MissionDefinition,
  completedMissionIds: readonly string[],
  missionsList?: readonly MissionDefinition[]
): boolean {
  if (!mission.requiredMissionId) return true;
  if (!completedMissionIds.includes(mission.requiredMissionId)) return false;

  if (missionsList) {
    const parent = missionsList.find((m) => m.id === mission.requiredMissionId);
    if (parent) {
      return isMissionUnlocked(parent, completedMissionIds, missionsList);
    }
  }
  return true;
}

export function getNextUnlockedMission(
  missionsList: readonly MissionDefinition[],
  completedMissionIds: readonly string[]
): MissionDefinition | null {
  return (
    missionsList.find(
      (mission) =>
        isMissionUnlocked(mission, completedMissionIds, missionsList) &&
        !completedMissionIds.includes(mission.id)
    ) ?? null
  );
}

export function isGitQuestCompleted(
  missionsList: readonly MissionDefinition[],
  completedMissionIds: readonly string[]
): boolean {
  if (missionsList.length === 0) return false;
  return missionsList.every((mission) => completedMissionIds.includes(mission.id));
}

export function loadStoredMissionSnapshot(
  missionId: string
): StoredMissionSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`gitquest.${missionId}.state.v1`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredMissionSnapshot> & {
      statusChecked?: boolean;
    };
    if (!parsed.repository || typeof parsed.repository.initialized !== 'boolean') {
      return null;
    }
    return {
      repository: parsed.repository,
      commandHistory: Array.isArray(parsed.commandHistory) ? parsed.commandHistory : [],
      contextFlags: parsed.contextFlags ?? {
        statusChecked: Boolean(parsed.statusChecked),
      },
    };
  } catch {
    return null;
  }
}

export function getMissionPlayStatus(
  mission: MissionDefinition,
  completedMissionIds: readonly string[],
  storedSnapshot?: StoredMissionSnapshot | null
): { status: MissionPlayStatus; completedObjectives: number; totalObjectives: number } {
  const initialEval = mission.evaluate(mission.createInitialRepository(), {});
  const totalObjectives = initialEval.totalCount;

  if (completedMissionIds.includes(mission.id)) {
    return {
      status: 'Completed',
      completedObjectives: totalObjectives,
      totalObjectives,
    };
  }

  if (!isMissionUnlocked(mission, completedMissionIds)) {
    return {
      status: 'Locked',
      completedObjectives: 0,
      totalObjectives,
    };
  }

  if (storedSnapshot) {
    const evaluation = mission.evaluate(
      storedSnapshot.repository,
      storedSnapshot.contextFlags
    );
    const hasProgress =
      storedSnapshot.commandHistory.length > 0 || evaluation.completedCount > 0;
    if (hasProgress) {
      return {
        status: 'In Progress',
        completedObjectives: evaluation.completedCount,
        totalObjectives: evaluation.totalCount,
      };
    }
  }

  return {
    status: 'Available',
    completedObjectives: 0,
    totalObjectives,
  };
}

export function buildDashboardSummary(
  missionsList: readonly MissionDefinition[],
  progress: PlayerProgressState,
  snapshotsByMissionId?: Record<string, StoredMissionSnapshot | null>
): DashboardSummary {
  const missions: MissionOverviewItem[] = missionsList.map((mission) => {
    const snapshot =
      snapshotsByMissionId !== undefined
        ? snapshotsByMissionId[mission.id]
        : loadStoredMissionSnapshot(mission.id);
    const unlocked = isMissionUnlocked(
      mission,
      progress.completedMissionIds,
      missionsList
    );
    const playStatus = unlocked
      ? getMissionPlayStatus(mission, progress.completedMissionIds, snapshot)
      : {
          status: 'Locked' as const,
          completedObjectives: 0,
          totalObjectives: mission.evaluate(mission.createInitialRepository(), {})
            .totalCount,
        };
    return {
      mission,
      ...playStatus,
    };
  });

  const completedCount = missions.filter((m) => m.status === 'Completed').length;
  const totalMissions = missions.length;
  const remainingCount = Math.max(0, totalMissions - completedCount);
  const completionPercent =
    totalMissions === 0 ? 0 : Math.round((completedCount / totalMissions) * 100);

  const nextMission =
    missions.find(
      (m) => m.status === 'In Progress' || m.status === 'Available'
    ) ?? null;

  return {
    totalXp: progress.totalXp,
    completedCount,
    remainingCount,
    totalMissions,
    completionPercent,
    levelInfo: computePlayerLevel(progress.totalXp),
    nextMission,
    missions,
    achievements: getAchievementsWithStatus(progress.completedMissionIds),
  };
}

export function loadPlayerProgress(): PlayerProgressState {
  if (typeof window === 'undefined') return createInitialPlayerProgress();

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialPlayerProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgressState>;
    const awardedMissionIds = Array.isArray(parsed.awardedMissionIds)
      ? parsed.awardedMissionIds.filter((id): id is string => typeof id === 'string')
      : [];
    const completedMissionIds = Array.isArray(parsed.completedMissionIds)
      ? parsed.completedMissionIds.filter((id): id is string => typeof id === 'string')
      : [];
    const totalXp =
      typeof parsed.totalXp === 'number' && parsed.totalXp >= 0
        ? parsed.totalXp
        : awardedMissionIds.length * 100;

    return {
      totalXp,
      awardedMissionIds,
      completedMissionIds,
    };
  } catch {
    return createInitialPlayerProgress();
  }
}

export function savePlayerProgress(progress: PlayerProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors cleanly
  }
}

export function resetAllPlayerProgress(missionIds: readonly string[]): PlayerProgressState {
  const initial = createInitialPlayerProgress();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      for (const missionId of missionIds) {
        window.localStorage.removeItem(`gitquest.${missionId}.state.v1`);
      }
    } catch {
      // Ignore storage errors cleanly
    }
  }
  return initial;
}

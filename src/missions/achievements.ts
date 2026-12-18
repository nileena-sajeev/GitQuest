export type AchievementIconName =
  | 'terminal'
  | 'git-branch'
  | 'git-merge'
  | 'wrench'
  | 'globe'
  | 'git-pull-request'
  | 'sparkles';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  missionId: string;
  icon: AchievementIconName;
}

export interface AchievementStatus extends AchievementDefinition {
  unlocked: boolean;
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'first-commit',
    title: 'First Commit',
    description: 'Complete Mission 01',
    missionId: 'mission-01',
    icon: 'terminal',
  },
  {
    id: 'branch-explorer',
    title: 'Branch Explorer',
    description: 'Complete Mission 03',
    missionId: 'mission-03',
    icon: 'git-branch',
  },
  {
    id: 'merge-master',
    title: 'Merge Master',
    description: 'Complete Mission 04',
    missionId: 'mission-04',
    icon: 'git-merge',
  },
  {
    id: 'conflict-resolver',
    title: 'Conflict Resolver',
    description: 'Complete Mission 05',
    missionId: 'mission-05',
    icon: 'wrench',
  },
  {
    id: 'remote-commander',
    title: 'Remote Commander',
    description: 'Complete Mission 06',
    missionId: 'mission-06',
    icon: 'globe',
  },
  {
    id: 'pull-request-pro',
    title: 'Pull Request Pro',
    description: 'Complete Mission 07',
    missionId: 'mission-07',
    icon: 'git-pull-request',
  },
  {
    id: 'git-wizard',
    title: 'Git Wizard',
    description: 'Complete Mission 08',
    missionId: 'mission-08',
    icon: 'sparkles',
  },
];

export function getAchievementsWithStatus(
  completedMissionIds: readonly string[]
): AchievementStatus[] {
  return ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlocked: completedMissionIds.includes(achievement.missionId),
  }));
}

export function getAchievementForMission(
  missionId: string
): AchievementDefinition | undefined {
  return ACHIEVEMENTS.find((achievement) => achievement.missionId === missionId);
}

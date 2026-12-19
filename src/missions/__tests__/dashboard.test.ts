import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import { getAchievementsWithStatus } from '../achievements';
import {
  awardMissionCompletion,
  buildDashboardSummary,
  computePlayerLevel,
  createInitialPlayerProgress,
  resetAllPlayerProgress,
  type StoredMissionSnapshot,
} from '../progress';
import { PLAYABLE_MISSIONS } from '../registry';

describe('Dashboard Summary, XP Levels & Achievements', () => {
  it('computes XP level progression accurately across all 7 tiers', () => {
    expect(computePlayerLevel(0).level).toBe(1);
    expect(computePlayerLevel(99).level).toBe(1);
    expect(computePlayerLevel(99).xpToNextLevel).toBe(1);

    expect(computePlayerLevel(100).level).toBe(2);
    expect(computePlayerLevel(249).level).toBe(2);

    expect(computePlayerLevel(250).level).toBe(3);
    expect(computePlayerLevel(449).level).toBe(3);

    expect(computePlayerLevel(450).level).toBe(4);
    expect(computePlayerLevel(699).level).toBe(4);

    expect(computePlayerLevel(700).level).toBe(5);
    expect(computePlayerLevel(999).level).toBe(5);

    expect(computePlayerLevel(1000).level).toBe(6);
    expect(computePlayerLevel(1499).level).toBe(6);

    const maxLevel = computePlayerLevel(1500);
    expect(maxLevel.level).toBe(7);
    expect(maxLevel.nextLevelXp).toBeNull();
    expect(maxLevel.progressPercent).toBe(100);
  });

  it('derives completion percentage, next mission, and in-progress status without awarding XP', () => {
    const initial = createInitialPlayerProgress();
    const initialSummary = buildDashboardSummary(PLAYABLE_MISSIONS, initial, {});

    // Opening dashboard does not award XP; only Mission 01 is Available and Missions 02-08 are Locked
    expect(initialSummary.totalXp).toBe(0);
    expect(initialSummary.completedCount).toBe(0);
    expect(initialSummary.remainingCount).toBe(8);
    expect(initialSummary.completionPercent).toBe(0);
    expect(initialSummary.nextMission?.mission.id).toBe('mission-01');
    expect(initialSummary.nextMission?.status).toBe('Available');
    expect(initialSummary.missions[1].status).toBe('Locked');
    expect(initial.totalXp).toBe(0);
    expect(initial.completedMissionIds).toEqual([]);

    // Complete Mission 01 and have Mission 02 in progress
    const afterM1 = awardMissionCompletion(initial, 'mission-01', 100).progress;
    const m2RepoInProgress = dispatchCommand(
      PLAYABLE_MISSIONS[1].createInitialRepository(),
      'git status'
    ).repository;
    const snapshots: Record<string, StoredMissionSnapshot | null> = {
      'mission-02': {
        repository: m2RepoInProgress,
        commandHistory: ['git status'],
        contextFlags: { statusChecked: true },
      },
    };

    const midSummary = buildDashboardSummary(PLAYABLE_MISSIONS, afterM1, snapshots);
    expect(midSummary.totalXp).toBe(100);
    expect(midSummary.levelInfo.level).toBe(2);
    expect(midSummary.completedCount).toBe(1);
    expect(midSummary.remainingCount).toBe(7);
    expect(midSummary.completionPercent).toBe(13);
    expect(midSummary.nextMission?.mission.id).toBe('mission-02');
    expect(midSummary.nextMission?.status).toBe('In Progress');
    expect(midSummary.nextMission?.completedObjectives).toBe(1);
    expect(midSummary.missions[2].status).toBe('Locked');
  });

  it('unlocks all 7 achievements strictly from completed missions and prevents duplicate XP on replay', () => {
    let progress = createInitialPlayerProgress();

    // Initially all 7 achievements locked
    expect(
      getAchievementsWithStatus(progress.completedMissionIds).every((a) => !a.unlocked)
    ).toBe(true);

    // Complete Missions 01 and 02 -> First Commit unlocked, Branch Explorer still locked
    progress = awardMissionCompletion(progress, 'mission-01', 100).progress;
    progress = awardMissionCompletion(progress, 'mission-02', 100).progress;

    const afterTwo = getAchievementsWithStatus(progress.completedMissionIds);
    expect(afterTwo.find((a) => a.id === 'first-commit')?.unlocked).toBe(true);
    expect(afterTwo.find((a) => a.id === 'branch-explorer')?.unlocked).toBe(false);

    // Complete Missions 03..08
    for (const mission of PLAYABLE_MISSIONS.slice(2)) {
      progress = awardMissionCompletion(progress, mission.id, mission.xpReward).progress;
    }

    const fullSummary = buildDashboardSummary(PLAYABLE_MISSIONS, progress, {});
    expect(fullSummary.completionPercent).toBe(100);
    expect(fullSummary.completedCount).toBe(8);
    expect(fullSummary.remainingCount).toBe(0);
    expect(fullSummary.nextMission).toBeNull();
    expect(fullSummary.achievements.every((a) => a.unlocked)).toBe(true);
    expect(fullSummary.totalXp).toBe(1150);

    // Replay Mission 01 does not duplicate XP
    const replayAttempt = awardMissionCompletion(progress, 'mission-01', 100);
    expect(replayAttempt.xpNewlyAwarded).toBe(false);
    expect(replayAttempt.progress.totalXp).toBe(1150);

    // Reset all progress restores clean 0 XP state
    const wiped = resetAllPlayerProgress(PLAYABLE_MISSIONS.map((m) => m.id));
    expect(wiped.totalXp).toBe(0);
    expect(wiped.completedMissionIds).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import {
  awardMissionCompletion,
  buildDashboardSummary,
  createInitialPlayerProgress,
  isGitQuestCompleted,
  resetAllPlayerProgress,
} from '../progress';
import { PLAYABLE_MISSIONS } from '../registry';

describe('Final GitQuest Completion Gating', () => {
  it('does not mark GitQuest completed for incomplete players', () => {
    let progress = createInitialPlayerProgress();
    expect(isGitQuestCompleted(PLAYABLE_MISSIONS, progress.completedMissionIds)).toBe(false);

    // Complete Missions 01-07 only (7/8)
    for (const mission of PLAYABLE_MISSIONS.slice(0, 7)) {
      progress = awardMissionCompletion(progress, mission.id, mission.xpReward).progress;
    }
    expect(isGitQuestCompleted(PLAYABLE_MISSIONS, progress.completedMissionIds)).toBe(false);

    // Even if only Mission 08 is marked without 01-07, still false
    expect(isGitQuestCompleted(PLAYABLE_MISSIONS, ['mission-08'])).toBe(false);
  });

  it('marks GitQuest completed only after all 8 missions finish and resets cleanly on replay', () => {
    let progress = createInitialPlayerProgress();
    for (const mission of PLAYABLE_MISSIONS) {
      progress = awardMissionCompletion(progress, mission.id, mission.xpReward).progress;
    }

    expect(isGitQuestCompleted(PLAYABLE_MISSIONS, progress.completedMissionIds)).toBe(true);
    const summary = buildDashboardSummary(PLAYABLE_MISSIONS, progress, {});
    expect(summary.totalXp).toBe(1150);
    expect(summary.completedCount).toBe(8);
    expect(summary.completionPercent).toBe(100);
    expect(summary.achievements.every((a) => a.unlocked)).toBe(true);

    const reset = resetAllPlayerProgress(PLAYABLE_MISSIONS.map((m) => m.id));
    expect(isGitQuestCompleted(PLAYABLE_MISSIONS, reset.completedMissionIds)).toBe(false);
    expect(reset.totalXp).toBe(0);
    expect(reset.awardedMissionIds).toEqual([]);
  });
});

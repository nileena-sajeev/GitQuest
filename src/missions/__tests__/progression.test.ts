import { describe, expect, it } from 'vitest';
import {
  awardMissionCompletion,
  createInitialPlayerProgress,
  isMissionUnlocked,
} from '../progress';
import { PLAYABLE_MISSIONS } from '../registry';

describe('Mission Progression 01 -> 08 & XP Deduplication', () => {
  it('unlocks Missions 03-08 sequentially after completing each prerequisite', () => {
    let progress = createInitialPlayerProgress();

    // Initially Missions 01 and 02 are unlocked; Missions 03-08 are locked
    expect(isMissionUnlocked(PLAYABLE_MISSIONS[0], progress.completedMissionIds)).toBe(true);
    expect(isMissionUnlocked(PLAYABLE_MISSIONS[1], progress.completedMissionIds)).toBe(true);
    for (let i = 2; i < PLAYABLE_MISSIONS.length; i++) {
      expect(isMissionUnlocked(PLAYABLE_MISSIONS[i], progress.completedMissionIds)).toBe(false);
    }

    // Complete Mission 01 -> Mission 03 still locked until Mission 02 completes
    progress = awardMissionCompletion(progress, 'mission-01', 100).progress;
    expect(isMissionUnlocked(PLAYABLE_MISSIONS[2], progress.completedMissionIds)).toBe(false);

    // Complete Missions 02..07 sequentially and verify each unlocks the next
    for (let i = 1; i < PLAYABLE_MISSIONS.length - 1; i++) {
      const current = PLAYABLE_MISSIONS[i];
      const next = PLAYABLE_MISSIONS[i + 1];
      progress = awardMissionCompletion(progress, current.id, current.xpReward).progress;
      expect(isMissionUnlocked(next, progress.completedMissionIds)).toBe(true);
    }
  });

  it('never awards duplicate XP when a mission is completed again after reset', () => {
    let progress = createInitialPlayerProgress();

    for (const mission of PLAYABLE_MISSIONS) {
      const first = awardMissionCompletion(progress, mission.id, mission.xpReward);
      expect(first.xpNewlyAwarded).toBe(true);
      progress = first.progress;

      const duplicate = awardMissionCompletion(progress, mission.id, mission.xpReward);
      expect(duplicate.xpNewlyAwarded).toBe(false);
      progress = duplicate.progress;
    }

    // Sum: 100 + 100 + 100 + 100 + 150 + 150 + 200 + 250 = 1150 XP
    expect(progress.totalXp).toBe(1150);
    expect(progress.completedMissionIds).toHaveLength(8);
    expect(progress.awardedMissionIds).toHaveLength(8);
  });
});

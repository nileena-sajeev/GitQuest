import { describe, expect, it } from 'vitest';
import {
  awardMissionCompletion,
  buildDashboardSummary,
  createInitialPlayerProgress,
  getNextUnlockedMission,
  isMissionUnlocked,
  loadPlayerProgress,
  PROGRESS_STORAGE_KEY,
  resetAllPlayerProgress,
  savePlayerProgress,
} from '../progress';
import { PLAYABLE_MISSIONS } from '../registry';

function createMockWindowStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
  return { store, mockStorage };
}

describe('Mission Progression 01 -> 08, World Numbering & Persistence', () => {
  it('allows a new player to access only Mission 01 and locks Missions 02-08', () => {
    const progress = createInitialPlayerProgress();

    expect(
      isMissionUnlocked(
        PLAYABLE_MISSIONS[0],
        progress.completedMissionIds,
        PLAYABLE_MISSIONS
      )
    ).toBe(true);

    for (let i = 1; i < PLAYABLE_MISSIONS.length; i++) {
      expect(
        isMissionUnlocked(
          PLAYABLE_MISSIONS[i],
          progress.completedMissionIds,
          PLAYABLE_MISSIONS
        )
      ).toBe(false);
    }

    const summary = buildDashboardSummary(PLAYABLE_MISSIONS, progress, {});
    expect(summary.missions[0].status).toBe('Available');
    for (let i = 1; i < summary.missions.length; i++) {
      expect(summary.missions[i].status).toBe('Locked');
    }
    expect(
      getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds)?.id
    ).toBe('mission-01');
  });

  it('unlocks Mission 02 after Mission 01 and keeps Mission 03 locked until Mission 02 completes', () => {
    let progress = createInitialPlayerProgress();

    // Complete Mission 01 -> unlocks Mission 02, Mission 03-08 stay locked
    progress = awardMissionCompletion(progress, 'mission-01', 100).progress;
    expect(
      isMissionUnlocked(
        PLAYABLE_MISSIONS[1],
        progress.completedMissionIds,
        PLAYABLE_MISSIONS
      )
    ).toBe(true);
    for (let i = 2; i < PLAYABLE_MISSIONS.length; i++) {
      expect(
        isMissionUnlocked(
          PLAYABLE_MISSIONS[i],
          progress.completedMissionIds,
          PLAYABLE_MISSIONS
        )
      ).toBe(false);
    }
    expect(
      getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds)?.id
    ).toBe('mission-02');

    // Complete Missions 02..07 sequentially and verify each unlocks the next
    for (let i = 1; i < PLAYABLE_MISSIONS.length - 1; i++) {
      const current = PLAYABLE_MISSIONS[i];
      const next = PLAYABLE_MISSIONS[i + 1];
      progress = awardMissionCompletion(progress, current.id, current.xpReward).progress;
      expect(
        isMissionUnlocked(next, progress.completedMissionIds, PLAYABLE_MISSIONS)
      ).toBe(true);
    }
  });

  it('prevents bypassing locked missions even if a later prerequisite is injected out of order', () => {
    // Missing mission-01 must keep mission-02 and mission-03 locked even if mission-02 appears completed
    expect(
      isMissionUnlocked(PLAYABLE_MISSIONS[2], ['mission-02'], PLAYABLE_MISSIONS)
    ).toBe(false);
    expect(
      isMissionUnlocked(PLAYABLE_MISSIONS[7], ['mission-07'], PLAYABLE_MISSIONS)
    ).toBe(false);
  });

  it('assigns consistent world numbers and titles across all 8 missions', () => {
    expect(PLAYABLE_MISSIONS.map((m) => [m.id, m.worldLabel])).toEqual([
      ['mission-01', 'World 01 — The Beginning'],
      ['mission-02', 'World 01 — The Beginning'],
      ['mission-03', 'World 02 — Branching Paths'],
      ['mission-04', 'World 02 — Branching Paths'],
      ['mission-05', 'World 03 — Conflict Zone'],
      ['mission-06', 'World 04 — Remote Network'],
      ['mission-07', 'World 05 — GitHub Headquarters'],
      ['mission-08', 'World 06 — Advanced Operations'],
    ]);
  });

  it('persists progress across reloads and resets cleanly on replay', () => {
    const { store, mockStorage } = createMockWindowStorage();
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: mockStorage },
      configurable: true,
    });

    try {
      let progress = createInitialPlayerProgress();
      progress = awardMissionCompletion(progress, 'mission-01', 100).progress;
      progress = awardMissionCompletion(progress, 'mission-02', 100).progress;
      savePlayerProgress(progress);

      expect(store.has(PROGRESS_STORAGE_KEY)).toBe(true);

      // Simulate reload
      const reloaded = loadPlayerProgress();
      expect(reloaded.totalXp).toBe(200);
      expect(reloaded.completedMissionIds).toEqual(['mission-01', 'mission-02']);
      expect(
        isMissionUnlocked(
          PLAYABLE_MISSIONS[2],
          reloaded.completedMissionIds,
          PLAYABLE_MISSIONS
        )
      ).toBe(true);

      // Simulate replay reset
      const wiped = resetAllPlayerProgress(PLAYABLE_MISSIONS.map((m) => m.id));
      expect(wiped.totalXp).toBe(0);
      expect(wiped.completedMissionIds).toEqual([]);
      expect(loadPlayerProgress().totalXp).toBe(0);
      expect(
        isMissionUnlocked(
          PLAYABLE_MISSIONS[1],
          wiped.completedMissionIds,
          PLAYABLE_MISSIONS
        )
      ).toBe(false);
    } finally {
      Object.defineProperty(globalThis, 'window', {
        value: originalWindow,
        configurable: true,
      });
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

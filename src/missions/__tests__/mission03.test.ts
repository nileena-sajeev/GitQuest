import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import {
  createMission03InitialRepository,
  evaluateMission03,
  MISSION_03,
} from '../mission03';
import { MISSION_02 } from '../mission02';
import {
  awardMissionCompletion,
  createInitialPlayerProgress,
  isMissionUnlocked,
} from '../progress';

describe('Mission 03 — Branch Out', () => {
  it('remains locked until Mission 02 is completed', () => {
    let progress = createInitialPlayerProgress();
    expect(isMissionUnlocked(MISSION_03, progress.completedMissionIds)).toBe(false);

    progress = awardMissionCompletion(progress, 'mission-01', 100).progress;
    expect(isMissionUnlocked(MISSION_03, progress.completedMissionIds)).toBe(false);

    progress = awardMissionCompletion(progress, MISSION_02.id, MISSION_02.xpReward).progress;
    expect(isMissionUnlocked(MISSION_03, progress.completedMissionIds)).toBe(true);
  });

  it('requires work to be committed on feature/login, not on main', () => {
    let repo = createMission03InitialRepository();
    repo = dispatchCommand(repo, 'touch login.js').repository;
    repo = dispatchCommand(repo, 'git add login.js').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add login feature"').repository;

    const evaluation = evaluateMission03(repo);
    expect(evaluation.objectives[0].completed).toBe(false);
    expect(evaluation.objectives[1].completed).toBe(false);
    expect(evaluation.objectives[3].completed).toBe(false);
    expect(evaluation.isCompleted).toBe(false);
    expect(evaluation.xpEarned).toBe(0);
  });

  it('completes Mission 03 via feature/login branch workflow and resets cleanly', () => {
    let repo = createMission03InitialRepository();

    repo = dispatchCommand(repo, 'git branch feature/login').repository;
    expect(evaluateMission03(repo).objectives[0].completed).toBe(true);
    expect(evaluateMission03(repo).objectives[1].completed).toBe(false);

    repo = dispatchCommand(repo, 'git checkout feature/login').repository;
    expect(evaluateMission03(repo).objectives[1].completed).toBe(true);

    repo = dispatchCommand(repo, 'touch login.js').repository;
    expect(evaluateMission03(repo).objectives[2].completed).toBe(true);

    repo = dispatchCommand(repo, 'git add login.js').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add login feature"').repository;

    const completed = evaluateMission03(repo);
    expect(completed.completedCount).toBe(4);
    expect(completed.isCompleted).toBe(true);
    expect(completed.xpEarned).toBe(100);

    // Duplicate XP prevention on Mission 03
    let progress = createInitialPlayerProgress();
    progress = awardMissionCompletion(progress, MISSION_02.id, 100).progress;
    const first = awardMissionCompletion(progress, MISSION_03.id, 100);
    expect(first.xpNewlyAwarded).toBe(true);
    expect(first.progress.totalXp).toBe(200);

    const duplicate = awardMissionCompletion(first.progress, MISSION_03.id, 100);
    expect(duplicate.xpNewlyAwarded).toBe(false);
    expect(duplicate.progress.totalXp).toBe(200);

    // Reset restores initial clean main state without feature/login or login.js
    const resetRepo = createMission03InitialRepository();
    const resetEval = evaluateMission03(resetRepo);
    expect(resetRepo.currentBranch).toBe('main');
    expect(resetRepo.branches).not.toHaveProperty('feature/login');
    expect(resetRepo.files['login.js']).toBeUndefined();
    expect(resetEval.completedCount).toBe(0);
    expect(resetEval.isCompleted).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import {
  createMission02InitialRepository,
  evaluateMission02,
  MISSION_02,
} from '../mission02';
import {
  awardMissionCompletion,
  createInitialPlayerProgress,
} from '../progress';

describe('Mission 02 — Save Your Progress', () => {
  it('starts initialized with an initial commit and README.md modified and unstaged', () => {
    const repo = createMission02InitialRepository();

    expect(repo.initialized).toBe(true);
    expect(repo.currentBranch).toBe('main');
    expect(repo.commits).toHaveLength(1);
    expect(repo.HEAD).toBe(repo.commits[0].id);
    expect(repo.stagingArea).toEqual([]);
    expect(repo.files['README.md'].status).toBe('modified');
    expect(repo.files['src/app.ts'].status).toBe('committed');
    expect(repo.files['src/utils.ts'].status).toBe('committed');

    const evalInitial = evaluateMission02(repo, { statusChecked: false });
    expect(evalInitial.completedCount).toBe(0);
    expect(evalInitial.isCompleted).toBe(false);
    expect(evalInitial.xpEarned).toBe(0);
  });

  it('detects modified README.md on git status and stages only README.md', () => {
    let repo = createMission02InitialRepository();

    const statusRes = dispatchCommand(repo, 'git status');
    expect(statusRes.success).toBe(true);
    expect(statusRes.lines.map((l) => l.text).join('\n')).toContain('modified:   README.md');

    const evalAfterStatus = evaluateMission02(repo, { statusChecked: true });
    expect(evalAfterStatus.objectives[0].completed).toBe(true);
    expect(evalAfterStatus.objectives[1].completed).toBe(false);

    repo = dispatchCommand(repo, 'git add README.md').repository;
    expect(repo.stagingArea).toEqual(['README.md']);

    const evalAfterAdd = evaluateMission02(repo, { statusChecked: true });
    expect(evalAfterAdd.objectives[1].completed).toBe(true);
    expect(evalAfterAdd.isCompleted).toBe(false);
  });

  it('does not complete Mission 02 when commit message is incorrect', () => {
    let repo = createMission02InitialRepository();
    repo = dispatchCommand(repo, 'git add README.md').repository;
    repo = dispatchCommand(repo, 'git commit -m "Wrong commit message"').repository;

    const evaluation = evaluateMission02(repo, { statusChecked: true });
    expect(evaluation.objectives[2].completed).toBe(false);
    expect(evaluation.objectives[3].completed).toBe(false);
    expect(evaluation.isCompleted).toBe(false);
    expect(evaluation.xpEarned).toBe(0);
  });

  it('completes Mission 02 with exact commit message, prevents duplicate XP, and resets cleanly', () => {
    let repo = createMission02InitialRepository();
    repo = dispatchCommand(repo, 'git status').repository;
    repo = dispatchCommand(repo, 'git add README.md').repository;
    repo = dispatchCommand(repo, 'git commit -m "Update project documentation"').repository;

    const evaluation = evaluateMission02(repo, { statusChecked: true });
    expect(evaluation.completedCount).toBe(4);
    expect(evaluation.isCompleted).toBe(true);
    expect(evaluation.xpEarned).toBe(100);

    const logOutput = dispatchCommand(repo, 'git log').lines.map((l) => l.text).join('\n');
    expect(logOutput).toContain('Update project documentation');
    expect(logOutput).toContain('Initial commit');

    // Duplicate XP prevention
    const p0 = createInitialPlayerProgress();
    const firstAward = awardMissionCompletion(p0, MISSION_02.id, MISSION_02.xpReward);
    expect(firstAward.xpNewlyAwarded).toBe(true);
    expect(firstAward.progress.totalXp).toBe(100);

    const secondAward = awardMissionCompletion(
      firstAward.progress,
      MISSION_02.id,
      MISSION_02.xpReward
    );
    expect(secondAward.xpNewlyAwarded).toBe(false);
    expect(secondAward.progress.totalXp).toBe(100);

    // Mission reset restores initial state
    const resetRepo = createMission02InitialRepository();
    const resetEval = evaluateMission02(resetRepo, { statusChecked: false });
    expect(resetRepo.commits).toHaveLength(1);
    expect(resetRepo.files['README.md'].status).toBe('modified');
    expect(resetEval.completedCount).toBe(0);
    expect(resetEval.isCompleted).toBe(false);
  });
});

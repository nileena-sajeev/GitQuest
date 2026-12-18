import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import { createInitialRepository } from '../../engine/repository';
import { evaluateMission01 } from '../mission01';

describe('Mission 01 Objective Validation & Reset', () => {
  it('evaluates all objectives progressively from repository state', () => {
    let repo = createInitialRepository();

    // Initial state: 0/4
    let evalState = evaluateMission01(repo);
    expect(evalState.completedCount).toBe(0);
    expect(evalState.isCompleted).toBe(false);
    expect(evalState.xpEarned).toBe(0);

    // Step 1: git init -> 1/4
    repo = dispatchCommand(repo, 'git init').repository;
    evalState = evaluateMission01(repo);
    expect(evalState.objectives[0].completed).toBe(true);
    expect(evalState.objectives[1].completed).toBe(false);
    expect(evalState.isCompleted).toBe(false);

    // Partial stage (only README.md) -> still 1/4
    repo = dispatchCommand(repo, 'git add README.md').repository;
    evalState = evaluateMission01(repo);
    expect(evalState.objectives[1].completed).toBe(false);
    expect(evalState.isCompleted).toBe(false);

    // Partial commit -> first commit true, but not all files staged and tree not clean
    repo = dispatchCommand(repo, 'git commit -m "Partial commit"').repository;
    evalState = evaluateMission01(repo);
    expect(evalState.objectives[2].completed).toBe(true);
    expect(evalState.objectives[1].completed).toBe(false);
    expect(evalState.objectives[3].completed).toBe(false);
    expect(evalState.isCompleted).toBe(false);
    expect(evalState.xpEarned).toBe(0);

    // Stage remaining files -> 3/4 (clean tree still false while staged)
    repo = dispatchCommand(repo, 'git add .').repository;
    evalState = evaluateMission01(repo);
    expect(evalState.objectives[1].completed).toBe(true);
    expect(evalState.objectives[3].completed).toBe(false);
    expect(evalState.isCompleted).toBe(false);

    // Commit remaining files -> 4/4 completed & +100 XP awarded
    repo = dispatchCommand(repo, 'git commit -m "Complete setup"').repository;
    evalState = evaluateMission01(repo);
    expect(evalState.completedCount).toBe(4);
    expect(evalState.isCompleted).toBe(true);
    expect(evalState.xpEarned).toBe(100);
  });

  it('completes cleanly in a standard full workflow and resets cleanly', () => {
    let repo = createInitialRepository();
    repo = dispatchCommand(repo, 'git init').repository;
    repo = dispatchCommand(repo, 'git add .').repository;
    repo = dispatchCommand(repo, 'git commit -m "Initial commit"').repository;

    const completed = evaluateMission01(repo);
    expect(completed.isCompleted).toBe(true);
    expect(completed.xpEarned).toBe(100);

    // Repository reset restores initial uninitialized state and 0/4 objectives
    const resetRepo = createInitialRepository();
    const resetEval = evaluateMission01(resetRepo);
    expect(resetRepo.initialized).toBe(false);
    expect(resetRepo.commits).toEqual([]);
    expect(resetRepo.stagingArea).toEqual([]);
    expect(resetRepo.currentBranch).toBeNull();
    expect(resetRepo.HEAD).toBeNull();
    expect(
      Object.values(resetRepo.files).every((file) => file.status === 'untracked')
    ).toBe(true);
    expect(resetEval.completedCount).toBe(0);
    expect(resetEval.isCompleted).toBe(false);
    expect(resetEval.xpEarned).toBe(0);
  });
});

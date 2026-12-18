import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import { createInitialRepository, getBranchCommits } from '../../engine/repository';
import {
  createMission04InitialRepository,
  evaluateMission04,
  MISSION_04,
} from '../mission04';
import {
  awardMissionCompletion,
  createInitialPlayerProgress,
} from '../progress';

describe('Mission 04 — Merge the Paths', () => {
  it('starts diverged with src/profile.js only on feature/profile', () => {
    const repo = createMission04InitialRepository();

    expect(repo.initialized).toBe(true);
    expect(repo.currentBranch).toBe('main');
    expect(repo.branches.main).not.toBe(repo.branches['feature/profile']);
    expect(repo.files['src/profile.js']).toBeUndefined();
    expect(getBranchCommits(repo, 'main')).toHaveLength(2);
    expect(getBranchCommits(repo, 'feature/profile')).toHaveLength(2);

    const initialEval = evaluateMission04(repo);
    expect(initialEval.completedCount).toBe(0);
    expect(initialEval.isCompleted).toBe(false);
  });

  it('supports fast-forward merges when target branch has not diverged', () => {
    let repo = dispatchCommand(createInitialRepository(), 'git init').repository;
    repo = dispatchCommand(repo, 'git add .').repository;
    repo = dispatchCommand(repo, 'git commit -m "Root"').repository;
    repo = dispatchCommand(repo, 'git checkout -b feature/ff').repository;
    repo = dispatchCommand(repo, 'touch ff.js').repository;
    repo = dispatchCommand(repo, 'git add ff.js').repository;
    repo = dispatchCommand(repo, 'git commit -m "FF commit"').repository;

    const featureTip = repo.branches['feature/ff'];
    repo = dispatchCommand(repo, 'git checkout main').repository;
    const ffMerge = dispatchCommand(repo, 'git merge feature/ff');

    expect(ffMerge.success).toBe(true);
    expect(ffMerge.lines.map((l) => l.text)).toContain('Fast-forward');
    expect(ffMerge.repository.branches.main).toBe(featureTip);
    expect(ffMerge.repository.files['ff.js']).toBeDefined();
  });

  it('blocks merging when the working tree is dirty', () => {
    let repo = createMission04InitialRepository();
    repo = dispatchCommand(repo, 'touch dirty.txt').repository;

    const mergeResult = dispatchCommand(repo, 'git merge feature/profile');
    expect(mergeResult.success).toBe(false);
    expect(mergeResult.lines[0].text).toContain('overwritten by merge');
  });

  it('merges diverged feature/profile into main preserving both parents and completes Mission 04', () => {
    let repo = createMission04InitialRepository();
    const mainTipBefore = repo.branches.main;
    const featureTip = repo.branches['feature/profile'];

    repo = dispatchCommand(repo, 'git branch').repository;
    const mergeRes = dispatchCommand(repo, 'git merge feature/profile');
    expect(mergeRes.success).toBe(true);
    repo = mergeRes.repository;

    const mergeCommit = repo.commits[repo.commits.length - 1];
    expect(mergeCommit.parentId).toBe(mainTipBefore);
    expect(mergeCommit.secondParentId).toBe(featureTip);
    expect(repo.files['src/profile.js']).toBeDefined();
    expect(repo.files['src/profile.js'].status).toBe('committed');
    expect(repo.stagingArea).toEqual([]);

    const logRes = dispatchCommand(repo, 'git log');
    expect(logRes.success).toBe(true);
    expect(logRes.lines.map((l) => l.text).join('\n')).toContain('Add user profile module');

    const evaluation = evaluateMission04(repo, {
      branchesInspected: true,
      logInspected: true,
    });
    expect(evaluation.completedCount).toBe(4);
    expect(evaluation.isCompleted).toBe(true);
    expect(evaluation.xpEarned).toBe(100);

    // Duplicate XP prevention
    const p0 = createInitialPlayerProgress();
    const first = awardMissionCompletion(p0, MISSION_04.id, MISSION_04.xpReward);
    const second = awardMissionCompletion(
      first.progress,
      MISSION_04.id,
      MISSION_04.xpReward
    );
    expect(first.xpNewlyAwarded).toBe(true);
    expect(second.xpNewlyAwarded).toBe(false);
    expect(second.progress.totalXp).toBe(100);
  });
});

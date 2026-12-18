import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import {
  approvePullRequest,
  createPullRequest,
  mergePullRequest,
} from '../../engine/github';
import {
  createMission07InitialRepository,
  evaluateMission07,
} from '../mission07';

describe('Mission 07 — GitHub Headquarters', () => {
  it('requires PR approval before merging', () => {
    let repo = createMission07InitialRepository();
    repo = dispatchCommand(repo, 'git checkout -b feature/dashboard').repository;
    repo = dispatchCommand(repo, 'touch src/dashboard.js').repository;
    repo = dispatchCommand(repo, 'git add .').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add dashboard feature"').repository;
    repo = dispatchCommand(repo, 'git push -u origin feature/dashboard').repository;

    const prCreated = createPullRequest(repo, {
      title: 'Add dashboard feature',
      description: 'Adds dashboard module',
      sourceBranch: 'feature/dashboard',
    });
    expect(prCreated.success).toBe(true);
    repo = prCreated.repository;

    const mergeBeforeApproval = mergePullRequest(repo, 1);
    expect(mergeBeforeApproval.success).toBe(false);
    expect(mergeBeforeApproval.error).toContain('approved');
  });

  it('completes full GitHub PR collaboration workflow and syncs local main', () => {
    let repo = createMission07InitialRepository();

    repo = dispatchCommand(repo, 'git checkout -b feature/dashboard').repository;
    repo = dispatchCommand(repo, 'touch src/dashboard.js').repository;
    repo = dispatchCommand(repo, 'git add .').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add dashboard feature"').repository;
    repo = dispatchCommand(repo, 'git push -u origin feature/dashboard').repository;

    const prRes = createPullRequest(repo, {
      title: 'Add dashboard feature',
      description: 'Implements dashboard view',
      sourceBranch: 'feature/dashboard',
    });
    expect(prRes.success).toBe(true);
    expect(prRes.pullRequest?.changedFiles).toEqual(['src/dashboard.js']);
    repo = prRes.repository;

    const approved = approvePullRequest(repo, 1);
    expect(approved.success).toBe(true);
    repo = approved.repository;

    const merged = mergePullRequest(repo, 1);
    expect(merged.success).toBe(true);
    expect(merged.pullRequest?.status).toBe('merged');
    repo = merged.repository;

    // Not complete until local main checks out and pulls origin/main
    expect(evaluateMission07(repo).isCompleted).toBe(false);

    repo = dispatchCommand(repo, 'git checkout main').repository;
    repo = dispatchCommand(repo, 'git pull origin main').repository;

    const completed = evaluateMission07(repo);
    expect(completed.completedCount).toBe(7);
    expect(completed.isCompleted).toBe(true);
    expect(completed.xpEarned).toBe(200);
    expect(repo.files['src/dashboard.js']).toBeDefined();
  });
});

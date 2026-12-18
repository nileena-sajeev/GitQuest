import { describe, expect, it } from 'vitest';
import { resolveConflictInRepository } from '../../engine/conflicts';
import { dispatchCommand } from '../../engine/dispatcher';
import { createInitialRepository, isAncestorCommit } from '../../engine/repository';
import {
  createMission08InitialRepository,
  evaluateMission08,
} from '../mission08';

describe('Mission 08 — Advanced Operations', () => {
  it('supports stash, stash list, apply, pop, and drop', () => {
    let repo = createMission08InitialRepository();
    repo = dispatchCommand(repo, 'touch src/search.js').repository;
    repo = dispatchCommand(repo, 'git add src/search.js').repository;

    const stashed = dispatchCommand(repo, 'git stash');
    expect(stashed.success).toBe(true);
    repo = stashed.repository;
    expect(repo.files['src/search.js']).toBeUndefined();
    expect(repo.stash).toHaveLength(1);

    const listed = dispatchCommand(repo, 'git stash list');
    expect(listed.success).toBe(true);
    expect(listed.lines[0].text).toContain('stash@{0}');

    const applied = dispatchCommand(repo, 'git stash apply');
    expect(applied.success).toBe(true);
    expect(applied.repository.files['src/search.js']).toBeDefined();
    expect(applied.repository.stash).toHaveLength(1);

    const dropped = dispatchCommand(applied.repository, 'git stash drop');
    expect(dropped.success).toBe(true);
    expect(dropped.repository.stash).toHaveLength(0);

    // Pop applies and removes
    repo = dispatchCommand(repo, 'git stash pop').repository;
    expect(repo.files['src/search.js']).toBeDefined();
    expect(repo.stash).toHaveLength(0);
  });

  it('supports git reset --soft, --mixed, and --hard HEAD~1', () => {
    let base = dispatchCommand(createInitialRepository(), 'git init').repository;
    base = dispatchCommand(base, 'touch a.txt').repository;
    base = dispatchCommand(base, 'git add a.txt').repository;
    base = dispatchCommand(base, 'git commit -m "First"').repository;
    const firstId = base.HEAD!;

    base = dispatchCommand(base, 'touch b.txt').repository;
    base = dispatchCommand(base, 'git add b.txt').repository;
    base = dispatchCommand(base, 'git commit -m "Second"').repository;

    // --soft: moves HEAD, keeps b.txt staged
    const soft = dispatchCommand(base, 'git reset --soft HEAD~1');
    expect(soft.success).toBe(true);
    expect(soft.repository.HEAD).toBe(firstId);
    expect(soft.repository.stagingArea).toContain('b.txt');
    expect(soft.repository.files['b.txt']).toBeDefined();

    // --mixed: moves HEAD, clears staging, keeps b.txt untracked in working tree
    const mixed = dispatchCommand(base, 'git reset --mixed HEAD~1');
    expect(mixed.success).toBe(true);
    expect(mixed.repository.HEAD).toBe(firstId);
    expect(mixed.repository.stagingArea).toEqual([]);
    expect(mixed.repository.files['b.txt']?.status).toBe('untracked');

    // --hard: moves HEAD, clears staging and removes b.txt from virtual working tree
    const hard = dispatchCommand(base, 'git reset --hard HEAD~1');
    expect(hard.success).toBe(true);
    expect(hard.repository.HEAD).toBe(firstId);
    expect(hard.repository.stagingArea).toEqual([]);
    expect(hard.repository.files['b.txt']).toBeUndefined();
  });

  it('detects rebase conflicts and supports --abort and --continue', () => {
    let repo = dispatchCommand(createInitialRepository(), 'git init').repository;
    repo = dispatchCommand(repo, 'touch file.txt').repository;
    repo = dispatchCommand(repo, 'git add .').repository;
    repo = dispatchCommand(repo, 'git commit -m "Base"').repository;

    repo = dispatchCommand(repo, 'git checkout -b topic').repository;
    repo.files['file.txt'].content = 'topic version\n';
    repo.files['file.txt'].status = 'modified';
    repo = dispatchCommand(repo, 'git add file.txt').repository;
    repo = dispatchCommand(repo, 'git commit -m "Topic edit"').repository;
    const topicTip = repo.HEAD!;

    repo = dispatchCommand(repo, 'git checkout main').repository;
    repo.files['file.txt'].content = 'main version\n';
    repo.files['file.txt'].status = 'modified';
    repo = dispatchCommand(repo, 'git add file.txt').repository;
    repo = dispatchCommand(repo, 'git commit -m "Main edit"').repository;

    repo = dispatchCommand(repo, 'git checkout topic').repository;
    const rebaseConflict = dispatchCommand(repo, 'git rebase main');
    expect(rebaseConflict.success).toBe(false);
    expect(rebaseConflict.repository.rebaseState).not.toBeNull();
    expect(rebaseConflict.repository.files['file.txt'].status).toBe('conflicted');

    // Abort restores topicTip cleanly
    const aborted = dispatchCommand(rebaseConflict.repository, 'git rebase --abort');
    expect(aborted.success).toBe(true);
    expect(aborted.repository.rebaseState).toBeNull();
    expect(aborted.repository.branches.topic).toBe(topicTip);

    // Re-run rebase, resolve conflict, stage, and continue
    let rebased = dispatchCommand(aborted.repository, 'git rebase main').repository;
    rebased = resolveConflictInRepository(rebased, 'file.txt', 'merged rebase content\n')
      .repository;
    rebased = dispatchCommand(rebased, 'git add file.txt').repository;
    const continued = dispatchCommand(rebased, 'git rebase --continue');

    expect(continued.success).toBe(true);
    expect(continued.repository.rebaseState).toBeNull();
    expect(
      isAncestorCommit(
        continued.repository.commits,
        continued.repository.branches.main,
        continued.repository.branches.topic
      )
    ).toBe(true);
  });

  it('completes Mission 08 end-to-end with stash, bugfix commit, stash pop, and rebase onto main', () => {
    let repo = createMission08InitialRepository();
    const mainTip = repo.branches.main!;

    repo = dispatchCommand(repo, 'touch src/search.js').repository;
    repo = dispatchCommand(repo, 'git add src/search.js').repository;
    repo = dispatchCommand(repo, 'git stash').repository;

    repo = dispatchCommand(repo, 'git checkout bugfix/header').repository;
    repo = dispatchCommand(repo, 'touch src/header-fix.js').repository;
    repo = dispatchCommand(repo, 'git add src/header-fix.js').repository;
    repo = dispatchCommand(repo, 'git commit -m "Fix header bug"').repository;

    repo = dispatchCommand(repo, 'git checkout feature/search').repository;
    repo = dispatchCommand(repo, 'git stash pop').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add search feature"').repository;
    repo = dispatchCommand(repo, 'git rebase main').repository;

    expect(
      isAncestorCommit(repo.commits, mainTip, repo.branches['feature/search'])
    ).toBe(true);

    const evaluation = evaluateMission08(repo, {
      createdSearchFile: true,
      stashedChanges: true,
      visitedBugfixBranch: true,
      returnedToFeatureSearch: true,
      restoredStash: true,
    });
    expect(evaluation.completedCount).toBe(8);
    expect(evaluation.isCompleted).toBe(true);
    expect(evaluation.xpEarned).toBe(250);
  });
});

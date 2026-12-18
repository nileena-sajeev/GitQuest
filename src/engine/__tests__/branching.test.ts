import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import { getBranchCommits } from '../../engine/repository';
import { createMission03InitialRepository } from '../../missions/mission03';

describe('Simulated Git Engine — Branching, Log, Checkout & Touch', () => {
  it('lists branches and creates a new branch with git branch', () => {
    const initial = createMission03InitialRepository();

    const listInit = dispatchCommand(initial, 'git branch');
    expect(listInit.success).toBe(true);
    expect(listInit.lines.map((l) => l.text)).toEqual(['* main']);

    const created = dispatchCommand(initial, 'git branch feature/login');
    expect(created.success).toBe(true);
    expect(created.repository.branches['feature/login']).toBe(
      initial.branches.main
    );
    expect(created.repository.currentBranch).toBe('main');

    const duplicate = dispatchCommand(created.repository, 'git branch feature/login');
    expect(duplicate.success).toBe(false);
    expect(duplicate.lines[0].text).toContain('already exists');
  });

  it('switches branches with git checkout and supports git checkout -b', () => {
    const initial = createMission03InitialRepository();
    const branched = dispatchCommand(initial, 'git checkout -b feature/login');

    expect(branched.success).toBe(true);
    expect(branched.repository.currentBranch).toBe('feature/login');
    expect(branched.repository.branches['feature/login']).toBe(
      initial.branches.main
    );

    const switchedBack = dispatchCommand(branched.repository, 'git checkout main');
    expect(switchedBack.success).toBe(true);
    expect(switchedBack.repository.currentBranch).toBe('main');

    const missing = dispatchCommand(switchedBack.repository, 'git checkout missing');
    expect(missing.success).toBe(false);
    expect(missing.lines[0].text).toContain('did not match any branch');
  });

  it('creates virtual files via touch without affecting host filesystem', () => {
    const initial = createMission03InitialRepository();
    const touched = dispatchCommand(initial, 'touch login.js');

    expect(touched.success).toBe(true);
    expect(touched.repository.files['login.js']).toBeDefined();
    expect(touched.repository.files['login.js'].status).toBe('untracked');
    expect(touched.repository.files['login.js'].tracked).toBe(false);

    const invalidTouch = dispatchCommand(initial, 'touch ../secret.txt');
    expect(invalidTouch.success).toBe(false);
  });

  it('maintains independent branch commit histories and restores working tree on checkout', () => {
    let repo = createMission03InitialRepository();
    const mainHeadBefore = repo.HEAD;

    repo = dispatchCommand(repo, 'git checkout -b feature/login').repository;
    repo = dispatchCommand(repo, 'touch login.js').repository;
    repo = dispatchCommand(repo, 'git add login.js').repository;
    repo = dispatchCommand(repo, 'git commit -m "Add login feature"').repository;

    expect(repo.currentBranch).toBe('feature/login');
    expect(repo.files['login.js']).toBeDefined();
    expect(getBranchCommits(repo, 'feature/login')).toHaveLength(2);
    expect(getBranchCommits(repo, 'main')).toHaveLength(1);
    expect(repo.branches.main).toBe(mainHeadBefore);

    const featureLog = dispatchCommand(repo, 'git log').lines.map((l) => l.text).join('\n');
    expect(featureLog).toContain('Add login feature');
    expect(featureLog).toContain('Initial commit');

    // Switch back to main: login.js should not be in main's committed tree, and main's git log has only 1 commit
    repo = dispatchCommand(repo, 'git checkout main').repository;
    expect(repo.currentBranch).toBe('main');
    expect(repo.HEAD).toBe(mainHeadBefore);
    expect(repo.files['login.js']).toBeUndefined();

    const mainLog = dispatchCommand(repo, 'git log').lines.map((l) => l.text).join('\n');
    expect(mainLog).toContain('Initial commit');
    expect(mainLog).not.toContain('Add login feature');

    // Switch back to feature/login: login.js is restored cleanly
    repo = dispatchCommand(repo, 'git checkout feature/login').repository;
    expect(repo.files['login.js']).toBeDefined();
    expect(repo.files['login.js'].status).toBe('committed');
  });
});

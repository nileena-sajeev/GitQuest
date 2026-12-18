import { describe, expect, it } from 'vitest';
import { dispatchCommand, UNKNOWN_COMMAND_MESSAGE } from '../dispatcher';
import { createInitialRepository } from '../repository';

describe('Simulated Git Engine', () => {
  it('initializes the repository and creates main branch on git init', () => {
    const initial = createInitialRepository();
    expect(initial.initialized).toBe(false);
    expect(initial.currentBranch).toBeNull();
    expect(initial.HEAD).toBeNull();

    const result = dispatchCommand(initial, 'git init');
    expect(result.success).toBe(true);
    expect(result.repository.initialized).toBe(true);
    expect(result.repository.currentBranch).toBe('main');
    expect(result.repository.branches).toEqual({ main: null });
    expect(result.repository.HEAD).toBe('main');
    expect(result.lines.map((l) => l.text)).toContain(
      'Initialized empty Git repository in /home/gitquest/first-project/.git/'
    );
  });

  it('reports repository error on git status before git init and accurate status after', () => {
    const initial = createInitialRepository();
    const preInitStatus = dispatchCommand(initial, 'git status');
    expect(preInitStatus.success).toBe(false);
    expect(preInitStatus.lines[0].text).toContain('not a git repository');

    const afterInit = dispatchCommand(initial, 'git init').repository;
    const statusAfterInit = dispatchCommand(afterInit, 'git status');
    const output = statusAfterInit.lines.map((l) => l.text).join('\n');
    expect(statusAfterInit.success).toBe(true);
    expect(output).toContain('On branch main');
    expect(output).toContain('No commits yet');
    expect(output).toContain('Untracked files:');
    expect(output).toContain('README.md');
    expect(output).toContain('src/app.ts');
    expect(output).toContain('src/utils.ts');
  });

  it('stages a single specified file with git add README.md', () => {
    const initialized = dispatchCommand(createInitialRepository(), 'git init').repository;
    const addResult = dispatchCommand(initialized, 'git add README.md');

    expect(addResult.success).toBe(true);
    expect(addResult.repository.stagingArea).toEqual(['README.md']);
    expect(addResult.repository.files['README.md'].status).toBe('staged');
    expect(addResult.repository.files['src/app.ts'].status).toBe('untracked');

    const statusOutput = dispatchCommand(addResult.repository, 'git status')
      .lines.map((l) => l.text)
      .join('\n');
    expect(statusOutput).toContain('Changes to be committed:');
    expect(statusOutput).toContain('README.md');
    expect(statusOutput).toContain('Untracked files:');
  });

  it('stages all untracked and modified files with git add .', () => {
    const initialized = dispatchCommand(createInitialRepository(), 'git init').repository;
    const addAll = dispatchCommand(initialized, 'git add .');

    expect(addAll.success).toBe(true);
    expect(addAll.repository.stagingArea).toEqual([
      'README.md',
      'src/app.ts',
      'src/utils.ts',
    ]);
    expect(
      Object.values(addAll.repository.files).every((file) => file.status === 'staged')
    ).toBe(true);
  });

  it('creates a commit, updates HEAD and branch pointer, and clears staging area', () => {
    const initRepo = dispatchCommand(createInitialRepository(), 'git init').repository;
    const stagedRepo = dispatchCommand(initRepo, 'git add .').repository;
    const commitResult = dispatchCommand(
      stagedRepo,
      'git commit -m "Initial commit"'
    );

    expect(commitResult.success).toBe(true);
    const repo = commitResult.repository;
    expect(repo.commits).toHaveLength(1);
    expect(repo.commits[0].message).toBe('Initial commit');
    expect(repo.commits[0].files).toEqual(['README.md', 'src/app.ts', 'src/utils.ts']);
    expect(repo.commits[0].id).toMatch(/^[0-9a-f]{7}$/);
    expect(repo.HEAD).toBe(repo.commits[0].id);
    expect(repo.branches.main).toBe(repo.commits[0].id);
    expect(repo.stagingArea).toEqual([]);
    expect(
      Object.values(repo.files).every(
        (file) => file.tracked && file.status === 'committed'
      )
    ).toBe(true);

    const statusAfterCommit = dispatchCommand(repo, 'git status')
      .lines.map((l) => l.text)
      .join('\n');
    expect(statusAfterCommit).toContain('nothing to commit, working tree clean');
  });

  it('rejects git commit when staging area is empty', () => {
    const initRepo = dispatchCommand(createInitialRepository(), 'git init').repository;
    const commitResult = dispatchCommand(initRepo, 'git commit -m "Empty stage"');

    expect(commitResult.success).toBe(false);
    expect(commitResult.repository.commits).toHaveLength(0);
    expect(commitResult.lines[0].text).toContain('nothing added to commit');
  });

  it('rejects git commit without a commit message or with empty message', () => {
    const initRepo = dispatchCommand(createInitialRepository(), 'git init').repository;
    const stagedRepo = dispatchCommand(initRepo, 'git add .').repository;

    const missingFlag = dispatchCommand(stagedRepo, 'git commit');
    expect(missingFlag.success).toBe(false);
    expect(missingFlag.repository.commits).toHaveLength(0);
    expect(missingFlag.lines[0].text).toContain('missing commit message');

    const emptyMsg = dispatchCommand(stagedRepo, 'git commit -m ""');
    expect(emptyMsg.success).toBe(false);
    expect(emptyMsg.repository.commits).toHaveLength(0);
    expect(emptyMsg.lines[0].text).toContain('empty commit message');
  });

  it('supports help and rejects unknown commands safely', () => {
    const repo = createInitialRepository();
    const helpRes = dispatchCommand(repo, 'help');
    expect(helpRes.success).toBe(true);
    expect(helpRes.lines.map((l) => l.text).join('\n')).toContain('git init');

    const unknownRes = dispatchCommand(repo, 'rm -rf /');
    expect(unknownRes.success).toBe(false);
    expect(unknownRes.lines[0].text).toBe(UNKNOWN_COMMAND_MESSAGE);
  });
});

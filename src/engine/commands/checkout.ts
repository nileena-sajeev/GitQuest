import { cloneRepository } from '../repository';
import type { CommandResult, VirtualFile, VirtualRepository } from '../types';
import { isValidBranchName } from './branch';

function restoreWorkingTreeFromCommit(
  repo: VirtualRepository,
  targetCommitId: string | null
): Record<string, VirtualFile> {
  const nextFiles: Record<string, VirtualFile> = {};

  // Preserve untracked files unless overwritten by target commit snapshot
  for (const [path, file] of Object.entries(repo.files)) {
    if (file.status === 'untracked') {
      nextFiles[path] = { ...file };
    }
  }

  if (!targetCommitId) {
    return nextFiles;
  }

  const targetCommit = repo.commits.find((c) => c.id === targetCommitId);
  if (targetCommit?.snapshot) {
    for (const [path, content] of Object.entries(targetCommit.snapshot)) {
      nextFiles[path] = {
        path,
        content,
        tracked: true,
        status: 'committed',
      };
    }
    return nextFiles;
  }

  // Fallback if commit predates snapshot metadata
  for (const [path, file] of Object.entries(repo.files)) {
    if (file.tracked) {
      nextFiles[path] = { ...file, status: 'committed' };
    }
  }

  return nextFiles;
}

export function executeCheckout(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  if (repo.mergeState) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'error: you need to resolve or abort your current merge before switching branches.',
          tone: 'error',
        },
      ],
    };
  }

  if (repo.rebaseState) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'error: cannot switch branches while a rebase is in progress.',
          tone: 'error',
        },
      ],
    };
  }

  if (args.length === 0) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'error: missing branch name. Usage: git checkout <branch> or git checkout -b <new-branch>',
          tone: 'error',
        },
      ],
    };
  }

  // Handle git checkout -b <branch>
  if (args[0] === '-b') {
    const newBranch = args[1];
    if (!newBranch || args.length > 2) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git checkout',
        lines: [
          {
            text: 'error: usage: git checkout -b <new-branch>',
            tone: 'error',
          },
        ],
      };
    }

    if (!isValidBranchName(newBranch)) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git checkout',
        lines: [
          {
            text: `fatal: '${newBranch}' is not a valid branch name`,
            tone: 'error',
          },
        ],
      };
    }

    if (Object.prototype.hasOwnProperty.call(repo.branches, newBranch)) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git checkout',
        lines: [
          {
            text: `fatal: a branch named '${newBranch}' already exists`,
            tone: 'error',
          },
        ],
      };
    }

    const currentTip = repo.currentBranch
      ? (repo.branches[repo.currentBranch] ?? null)
      : null;

    const nextRepo = cloneRepository(repo);
    nextRepo.branches[newBranch] = currentTip;
    nextRepo.currentBranch = newBranch;
    nextRepo.HEAD = currentTip ?? newBranch;

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git checkout',
      lines: [
        {
          text: `Switched to a new branch '${newBranch}'`,
          tone: 'green',
        },
      ],
    };
  }

  if (args.length > 1) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'error: unexpected arguments. Usage: git checkout <branch>',
          tone: 'error',
        },
      ],
    };
  }

  const targetBranch = args[0];
  if (!Object.prototype.hasOwnProperty.call(repo.branches, targetBranch)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: `error: pathspec '${targetBranch}' did not match any branch known to git`,
          tone: 'error',
        },
        {
          text: `hint: create it first with 'git branch ${targetBranch}' or 'git checkout -b ${targetBranch}'`,
          tone: 'muted',
        },
      ],
    };
  }

  if (repo.currentBranch === targetBranch) {
    return {
      repository: repo,
      success: true,
      executedCommand: 'git checkout',
      lines: [
        {
          text: `Already on '${targetBranch}'`,
          tone: 'cyan',
        },
      ],
    };
  }

  const currentTip = repo.currentBranch ? (repo.branches[repo.currentBranch] ?? null) : null;
  const targetTip = repo.branches[targetBranch] ?? null;

  const hasLocalTrackedChanges =
    repo.stagingArea.length > 0 ||
    Object.values(repo.files).some((file) => file.status === 'modified');

  if (hasLocalTrackedChanges && currentTip !== targetTip) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git checkout',
      lines: [
        {
          text: 'error: local staged or modified changes would be overwritten by checkout.',
          tone: 'error',
        },
        {
          text: 'Please commit your changes before switching branches.',
          tone: 'muted',
        },
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  if (currentTip !== targetTip) {
    nextRepo.files = restoreWorkingTreeFromCommit(nextRepo, targetTip);
    nextRepo.stagingArea = [];
  }
  nextRepo.currentBranch = targetBranch;
  nextRepo.HEAD = targetTip ?? targetBranch;

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git checkout',
    lines: [
      {
        text: `Switched to branch '${targetBranch}'`,
        tone: 'green',
      },
    ],
  };
}

import { cloneRepository } from '../repository';
import type { CommandResult, TerminalOutputLine, VirtualRepository } from '../types';

const VALID_BRANCH_REGEX = /^[A-Za-z0-9._/-]+$/;

export function isValidBranchName(name: string): boolean {
  if (!name || name.startsWith('-') || name.startsWith('/') || name.endsWith('/')) {
    return false;
  }
  if (name.includes('..') || name.includes('//')) {
    return false;
  }
  return VALID_BRANCH_REGEX.test(name);
}

export function executeBranch(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git branch',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  if (args.length === 0) {
    const branchNames = Object.keys(repo.branches);
    if (branchNames.length === 0) {
      return {
        repository: repo,
        success: true,
        executedCommand: 'git branch',
        lines: [{ text: 'No branches created yet.', tone: 'muted' }],
      };
    }

    const lines: TerminalOutputLine[] = branchNames.map((name) => {
      const isCurrent = name === repo.currentBranch;
      return {
        text: isCurrent ? `* ${name}` : `  ${name}`,
        tone: isCurrent ? 'green' : 'default',
      };
    });

    return {
      repository: repo,
      success: true,
      executedCommand: 'git branch',
      lines,
    };
  }

  if (args.length > 1) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git branch',
      lines: [
        {
          text: 'error: invalid arguments. Usage: git branch <branch-name>',
          tone: 'error',
        },
      ],
    };
  }

  const branchName = args[0];
  if (!isValidBranchName(branchName)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git branch',
      lines: [
        {
          text: `fatal: '${branchName}' is not a valid branch name`,
          tone: 'error',
        },
      ],
    };
  }

  if (Object.prototype.hasOwnProperty.call(repo.branches, branchName)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git branch',
      lines: [
        {
          text: `fatal: a branch named '${branchName}' already exists`,
          tone: 'error',
        },
      ],
    };
  }

  const currentTip = repo.currentBranch ? (repo.branches[repo.currentBranch] ?? null) : null;
  if (!currentTip) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git branch',
      lines: [
        {
          text: `fatal: not a valid object name: '${repo.currentBranch ?? 'main'}' (create an initial commit first)`,
          tone: 'error',
        },
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  nextRepo.branches[branchName] = currentTip;

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git branch',
    lines: [
      {
        text: `Created branch '${branchName}' at ${currentTip}.`,
        tone: 'green',
      },
    ],
  };
}

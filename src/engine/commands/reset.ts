import {
  cloneRepository,
  restoreFilesFromCommitSnapshot,
} from '../repository';
import type { CommandResult, VirtualFile, VirtualRepository } from '../types';

type ResetMode = 'soft' | 'mixed' | 'hard';

function resolveTargetCommitId(
  repo: VirtualRepository,
  refArg: string
): { commitId: string | null; error?: string } {
  const currentTipId = repo.currentBranch
    ? (repo.branches[repo.currentBranch] ?? null)
    : repo.HEAD;

  if (!refArg || refArg === 'HEAD') {
    return { commitId: currentTipId };
  }

  const tildeMatch = /^HEAD~(\d+)$/.exec(refArg);
  if (tildeMatch) {
    const steps = Number.parseInt(tildeMatch[1], 10);
    let cursor = currentTipId;
    for (let i = 0; i < steps; i++) {
      if (!cursor) {
        return {
          commitId: null,
          error: `fatal: ambiguous argument '${refArg}': unknown revision`,
        };
      }
      const commit = repo.commits.find((c) => c.id === cursor);
      if (!commit || !commit.parentId) {
        return {
          commitId: null,
          error: `fatal: ambiguous argument '${refArg}': cannot move past root commit`,
        };
      }
      cursor = commit.parentId;
    }
    return { commitId: cursor };
  }

  if (refArg === 'HEAD^') {
    return resolveTargetCommitId(repo, 'HEAD~1');
  }

  const matchingCommit = repo.commits.find((c) => c.id === refArg);
  if (matchingCommit) {
    return { commitId: matchingCommit.id };
  }

  return {
    commitId: null,
    error: `fatal: ambiguous argument '${refArg}': unknown revision`,
  };
}

export function executeReset(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git reset',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  let mode: ResetMode = 'mixed';
  const positional: string[] = [];

  for (const arg of args) {
    if (arg === '--soft') {
      mode = 'soft';
    } else if (arg === '--mixed') {
      mode = 'mixed';
    } else if (arg === '--hard') {
      mode = 'hard';
    } else if (arg.startsWith('-')) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git reset',
        lines: [
          {
            text: `error: unknown option '${arg}'. Supported modes: --soft, --mixed, --hard.`,
            tone: 'error',
          },
        ],
      };
    } else {
      positional.push(arg);
    }
  }

  if (positional.length > 1) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git reset',
      lines: [
        {
          text: 'usage: git reset [--soft | --mixed | --hard] [<commit>]',
          tone: 'error',
        },
      ],
    };
  }

  const refArg = positional[0] ?? 'HEAD';
  const { commitId: targetId, error } = resolveTargetCommitId(repo, refArg);

  if (error || !targetId) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git reset',
      lines: [
        {
          text: error ?? `fatal: could not resolve '${refArg}'`,
          tone: 'error',
        },
      ],
    };
  }

  const targetCommit = repo.commits.find((c) => c.id === targetId);
  if (!targetCommit) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git reset',
      lines: [{ text: `fatal: commit '${targetId}' not found`, tone: 'error' }],
    };
  }

  const nextRepo = cloneRepository(repo);
  const branch = nextRepo.currentBranch ?? 'main';
  nextRepo.branches[branch] = targetId;
  nextRepo.HEAD = targetId;

  const targetSnapshot = targetCommit.snapshot ?? {};

  if (mode === 'hard') {
    nextRepo.files = restoreFilesFromCommitSnapshot(nextRepo.commits, targetId);
    nextRepo.stagingArea = [];
    nextRepo.conflicts = {};
    nextRepo.mergeState = null;

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git reset',
      lines: [
        {
          text: `HEAD is now at ${targetId} ${targetCommit.message}`,
          tone: 'warning',
        },
        {
          text: '(Simulated virtual hard reset applied; host filesystem untouched.)',
          tone: 'muted',
        },
      ],
    };
  }

  if (mode === 'soft') {
    const nextFiles: Record<string, VirtualFile> = {};
    const nextStaging = new Set<string>(nextRepo.stagingArea);

    for (const [path, file] of Object.entries(nextRepo.files)) {
      const inTarget = Object.prototype.hasOwnProperty.call(targetSnapshot, path);
      const matchesTarget = inTarget && targetSnapshot[path] === file.content;

      if (!matchesTarget) {
        nextFiles[path] = {
          ...file,
          tracked: inTarget,
          status: 'staged',
        };
        nextStaging.add(path);
      } else {
        nextFiles[path] = {
          ...file,
          tracked: true,
          status: nextStaging.has(path) ? 'staged' : 'committed',
        };
      }
    }

    nextRepo.files = nextFiles;
    nextRepo.stagingArea = Array.from(nextStaging);

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git reset',
      lines: [
        {
          text: `Soft reset: HEAD moved to ${targetId} (${targetCommit.message}). Staged and working tree changes preserved.`,
          tone: 'green',
        },
      ],
    };
  }

  // --mixed
  const nextFiles: Record<string, VirtualFile> = {};
  for (const [path, file] of Object.entries(nextRepo.files)) {
    const inTarget = Object.prototype.hasOwnProperty.call(targetSnapshot, path);
    if (!inTarget) {
      nextFiles[path] = {
        ...file,
        tracked: false,
        status: 'untracked',
      };
    } else if (targetSnapshot[path] !== file.content) {
      nextFiles[path] = {
        ...file,
        tracked: true,
        status: 'modified',
      };
    } else {
      nextFiles[path] = {
        ...file,
        tracked: true,
        status: 'committed',
      };
    }
  }

  nextRepo.files = nextFiles;
  nextRepo.stagingArea = [];

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git reset',
    lines: [
      {
        text: `Mixed reset: HEAD moved to ${targetId} (${targetCommit.message}). Staging area cleared; working changes kept.`,
        tone: 'cyan',
      },
    ],
  };
}

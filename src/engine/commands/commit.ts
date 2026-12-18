import { getUnresolvedConflictPaths } from '../conflicts';
import {
  buildSnapshotFromFiles,
  cloneRepository,
  generateCommitId,
} from '../repository';
import type { CommandResult, GitCommit, VirtualRepository } from '../types';

function extractCommitMessage(args: string[]): { message: string | null; error?: string } {
  for (let i = 0; i < args.length; i++) {
    const token = args[i];

    if (token === '-m' || token === '--message') {
      const next = args[i + 1];
      if (next === undefined) {
        return {
          message: null,
          error: "error: switch 'm' requires a value. Usage: git commit -m \"your message\"",
        };
      }
      const trimmed = next.trim();
      if (!trimmed) {
        return {
          message: null,
          error: 'Aborting commit due to empty commit message.',
        };
      }
      return { message: trimmed };
    }

    if (token.startsWith('--message=')) {
      const value = token.slice('--message='.length).trim();
      if (!value) {
        return {
          message: null,
          error: 'Aborting commit due to empty commit message.',
        };
      }
      return { message: value };
    }

    if (token.startsWith('-m') && token.length > 2) {
      const value = token.slice(2).trim();
      if (!value) {
        return {
          message: null,
          error: 'Aborting commit due to empty commit message.',
        };
      }
      return { message: value };
    }
  }

  return {
    message: null,
    error: 'Aborting commit due to missing commit message. Use: git commit -m "your message"',
  };
}

export function executeCommit(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git commit',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const unresolvedConflicts = getUnresolvedConflictPaths(repo);
  if (unresolvedConflicts.length > 0) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git commit',
      lines: [
        {
          text: 'error: Committing is not possible because you have unmerged files.',
          tone: 'error',
        },
        {
          text: `hint: Resolve conflicts in (${unresolvedConflicts.join(', ')}) and run 'git add' before committing.`,
          tone: 'muted',
        },
      ],
    };
  }

  const { message: extractedMessage, error } = extractCommitMessage(args);
  const isMergeCommit = Boolean(repo.mergeState);
  const message =
    extractedMessage ??
    (isMergeCommit && args.length === 0
      ? `Merge branch '${repo.mergeState!.sourceBranch}' into ${repo.mergeState!.targetBranch}`
      : null);

  if (!message) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git commit',
      lines: [
        {
          text: error ?? 'Aborting commit due to missing commit message.',
          tone: 'error',
        },
      ],
    };
  }

  if (repo.stagingArea.length === 0 && !isMergeCommit) {
    const hasUntracked = Object.values(repo.files).some(
      (file) => file.status === 'untracked'
    );
    const hasModified = Object.values(repo.files).some(
      (file) => file.status === 'modified'
    );

    const hintLine = hasUntracked
      ? 'nothing added to commit but untracked files present (use "git add" to track)'
      : hasModified
        ? 'no changes added to commit (use "git add" to stage changes)'
        : 'nothing to commit, working tree clean';

    return {
      repository: repo,
      success: false,
      executedCommand: 'git commit',
      lines: [{ text: hintLine, tone: 'warning' }],
    };
  }

  const nextRepo = cloneRepository(repo);
  const branch = nextRepo.currentBranch ?? 'main';
  const parentId = nextRepo.branches[branch] ?? null;
  const secondParentId = nextRepo.mergeState?.sourceCommitId ?? null;
  const stagedFiles = [...nextRepo.stagingArea];
  const commitId = generateCommitId(
    nextRepo.commits.length + 1,
    parentId,
    message,
    stagedFiles
  );

  for (const filePath of stagedFiles) {
    if (nextRepo.files[filePath]) {
      nextRepo.files[filePath].tracked = true;
      nextRepo.files[filePath].status = 'committed';
    }
  }

  const newCommit: GitCommit = {
    id: commitId,
    message,
    files: stagedFiles,
    parentId,
    ...(secondParentId ? { secondParentId } : {}),
    branch,
    snapshot: buildSnapshotFromFiles(nextRepo.files),
    timestamp: new Date().toISOString(),
  };

  const isRootCommit = nextRepo.commits.length === 0;
  nextRepo.commits.push(newCommit);
  nextRepo.branches[branch] = commitId;
  nextRepo.HEAD = commitId;
  nextRepo.stagingArea = [];
  nextRepo.mergeState = null;
  nextRepo.conflicts = {};

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git commit',
    lines: [
      {
        text: `[${branch} ${isRootCommit ? '(root-commit) ' : ''}${commitId}] ${message}`,
        tone: 'green',
      },
      {
        text: ` ${stagedFiles.length} file${stagedFiles.length === 1 ? '' : 's'} changed (${stagedFiles.join(', ')})`,
        tone: 'muted',
      },
    ],
  };
}

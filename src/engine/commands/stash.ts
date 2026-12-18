import {
  cloneFilesMap,
  cloneRepository,
  restoreFilesFromCommitSnapshot,
} from '../repository';
import type { CommandResult, StashEntry, VirtualFile, VirtualRepository } from '../types';

function reindexStash(entries: StashEntry[]): StashEntry[] {
  return entries.map((entry, idx) => ({
    ...entry,
    indexLabel: `stash@{${idx}}`,
  }));
}

export function executeStash(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git stash',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const stashList = repo.stash ?? [];
  const sub = args[0]?.toLowerCase();

  if (sub === 'list') {
    if (stashList.length === 0) {
      return {
        repository: repo,
        success: true,
        executedCommand: 'git stash list',
        lines: [{ text: 'No stash entries.', tone: 'muted' }],
      };
    }

    return {
      repository: repo,
      success: true,
      executedCommand: 'git stash list',
      lines: stashList.map((entry) => ({
        text: `${entry.indexLabel}: ${entry.message}`,
        tone: 'cyan',
      })),
    };
  }

  if (sub === 'drop') {
    if (stashList.length === 0) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git stash drop',
        lines: [{ text: 'error: No stash entries found.', tone: 'error' }],
      };
    }

    const nextRepo = cloneRepository(repo);
    const dropped = stashList[0];
    nextRepo.stash = reindexStash(stashList.slice(1));

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git stash drop',
      lines: [
        {
          text: `Dropped ${dropped.indexLabel} (${dropped.message})`,
          tone: 'cyan',
        },
      ],
    };
  }

  if (sub === 'apply' || sub === 'pop') {
    if (stashList.length === 0) {
      return {
        repository: repo,
        success: false,
        executedCommand: `git stash ${sub}`,
        lines: [{ text: 'error: No stash entries found.', tone: 'error' }],
      };
    }

    const targetEntry = stashList[0];
    const nextRepo = cloneRepository(repo);

    for (const [path, stashedFile] of Object.entries(targetEntry.files)) {
      const wasStaged = targetEntry.stagingArea.includes(path);
      nextRepo.files[path] = {
        ...stashedFile,
        status: wasStaged ? 'staged' : stashedFile.tracked ? 'modified' : 'untracked',
      };
      if (wasStaged && !nextRepo.stagingArea.includes(path)) {
        nextRepo.stagingArea.push(path);
      }
    }

    if (sub === 'pop') {
      nextRepo.stash = reindexStash(stashList.slice(1));
    }

    return {
      repository: nextRepo,
      success: true,
      executedCommand: `git stash ${sub}`,
      lines: [
        {
          text:
            sub === 'pop'
              ? `Applied and dropped ${targetEntry.indexLabel}.`
              : `Applied ${targetEntry.indexLabel}.`,
          tone: 'green',
        },
      ],
    };
  }

  // Default: git stash / git stash push [-u]
  if (sub && sub !== 'push' && sub !== '-u' && sub !== '--include-untracked') {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git stash',
      lines: [
        {
          text: `error: unknown stash subcommand '${args[0]}'. Supported: list, apply, pop, drop.`,
          tone: 'error',
        },
      ],
    };
  }

  const includeUntracked = args.includes('-u') || args.includes('--include-untracked');
  const filesToStash: Record<string, VirtualFile> = {};
  const untrackedUntouched: Record<string, VirtualFile> = {};

  for (const [path, file] of Object.entries(repo.files)) {
    const isStagedOrModified =
      file.status === 'staged' ||
      file.status === 'modified' ||
      repo.stagingArea.includes(path);

    if (isStagedOrModified || (includeUntracked && file.status === 'untracked')) {
      filesToStash[path] = { ...file };
    } else if (file.status === 'untracked') {
      untrackedUntouched[path] = { ...file };
    }
  }

  if (Object.keys(filesToStash).length === 0) {
    const hasUntracked = Object.keys(untrackedUntouched).length > 0;
    return {
      repository: repo,
      success: false,
      executedCommand: 'git stash',
      lines: [
        { text: 'No local changes to save', tone: 'muted' },
        ...(hasUntracked
          ? [
              {
                text: "hint: Untracked files present. Stage them with 'git add' or run 'git stash -u'.",
                tone: 'muted' as const,
              },
            ]
          : []),
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  const currentBranch = nextRepo.currentBranch ?? 'main';
  const headId = nextRepo.HEAD ?? 'HEAD';
  const headCommit = nextRepo.commits.find((c) => c.id === headId);

  const newEntry: StashEntry = {
    id: Date.now(),
    indexLabel: 'stash@{0}',
    branch: currentBranch,
    message: `WIP on ${currentBranch}: ${headId} ${headCommit?.message ?? ''}`.trim(),
    files: cloneFilesMap(filesToStash),
    stagingArea: [...nextRepo.stagingArea],
  };

  nextRepo.stash = reindexStash([newEntry, ...(nextRepo.stash ?? [])]);

  // Restore working tree to HEAD snapshot while preserving non-stashed untracked files
  const restoredCommitted = restoreFilesFromCommitSnapshot(
    nextRepo.commits,
    nextRepo.branches[currentBranch] ?? null
  );
  nextRepo.files = {
    ...untrackedUntouched,
    ...restoredCommitted,
  };
  nextRepo.stagingArea = [];

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git stash',
    lines: [
      {
        text: `Saved working directory and index state ${newEntry.message}`,
        tone: 'green',
      },
    ],
  };
}

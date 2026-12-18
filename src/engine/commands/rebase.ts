import { getUnresolvedConflictPaths, threeWayMergeContent } from '../conflicts';
import {
  buildSnapshotFromFiles,
  cloneFilesMap,
  cloneRepository,
  findCommonAncestorCommitId,
  generateCommitId,
  getCommitsReachableFrom,
  isAncestorCommit,
  restoreFilesFromCommitSnapshot,
} from '../repository';
import type {
  CommandResult,
  ConflictRecord,
  GitCommit,
  TerminalOutputLine,
  VirtualFile,
  VirtualRepository,
} from '../types';

function applyCommitReplayLoop(
  nextRepo: VirtualRepository,
  ontoBranch: string,
  sourceBranch: string,
  originalTipId: string,
  startingBaseId: string,
  commitIdsToReplay: string[],
  preRebaseFiles: Record<string, VirtualFile>,
  preRebaseStagingArea: string[]
): CommandResult {
  let currentBaseId = startingBaseId;
  const replayedLines: TerminalOutputLine[] = [];

  for (let i = 0; i < commitIdsToReplay.length; i++) {
    const commitId = commitIdsToReplay[i];
    const sourceCommit = nextRepo.commits.find((c) => c.id === commitId);
    if (!sourceCommit) continue;

    const commitBaseSnapshot =
      nextRepo.commits.find((c) => c.id === sourceCommit.parentId)?.snapshot ?? {};
    const oursSnapshot =
      nextRepo.commits.find((c) => c.id === currentBaseId)?.snapshot ?? {};
    const theirsSnapshot = sourceCommit.snapshot ?? {};

    const allPaths = new Set([
      ...Object.keys(commitBaseSnapshot),
      ...Object.keys(oursSnapshot),
      ...Object.keys(theirsSnapshot),
    ]);

    const mergedFiles: Record<string, VirtualFile> = {};
    const conflicts: Record<string, ConflictRecord> = {};
    const changedPaths: string[] = [];

    for (const path of Array.from(allPaths).sort()) {
      const merged = threeWayMergeContent(
        commitBaseSnapshot[path],
        oursSnapshot[path],
        theirsSnapshot[path],
        'HEAD',
        `${sourceCommit.id} (${sourceCommit.message})`
      );

      if (merged.hasConflict) {
        mergedFiles[path] = {
          path,
          content: merged.content,
          tracked: true,
          status: 'conflicted',
        };
        conflicts[path] = {
          path,
          oursLabel: 'HEAD',
          theirsLabel: sourceCommit.message,
          resolved: false,
        };
      } else {
        const changedFromOurs = merged.content !== oursSnapshot[path];
        mergedFiles[path] = {
          path,
          content: merged.content,
          tracked: true,
          status: changedFromOurs ? 'staged' : 'committed',
        };
        if (changedFromOurs) {
          changedPaths.push(path);
        }
      }
    }

    if (Object.keys(conflicts).length > 0) {
      nextRepo.files = mergedFiles;
      nextRepo.conflicts = conflicts;
      nextRepo.stagingArea = changedPaths;
      nextRepo.HEAD = currentBaseId;
      nextRepo.rebaseState = {
        sourceBranch,
        ontoBranch,
        originalTipId,
        currentBaseId,
        remainingCommitIds: commitIdsToReplay.slice(i + 1),
        currentCommitId: sourceCommit.id,
        preRebaseFiles,
        preRebaseStagingArea,
      };

      const conflictFileList = Object.keys(conflicts).join(', ');
      return {
        repository: nextRepo,
        success: false,
        executedCommand: 'git rebase',
        lines: [
          ...replayedLines,
          {
            text: `CONFLICT (content): Merge conflict in ${conflictFileList} while replaying '${sourceCommit.message}'`,
            tone: 'error',
          },
          {
            text: 'Resolve all conflicts, stage them with "git add <file>", and run "git rebase --continue" (or "git rebase --abort").',
            tone: 'warning',
          },
        ],
      };
    }

    const snapshot: Record<string, string> = {};
    for (const [path, file] of Object.entries(mergedFiles)) {
      file.status = 'committed';
      snapshot[path] = file.content;
    }

    const newCommitId = generateCommitId(
      nextRepo.commits.length + 1,
      currentBaseId,
      sourceCommit.message,
      changedPaths.length > 0 ? changedPaths : sourceCommit.files
    );

    const newCommit: GitCommit = {
      id: newCommitId,
      message: sourceCommit.message,
      files: changedPaths.length > 0 ? changedPaths : [...sourceCommit.files],
      parentId: currentBaseId,
      branch: sourceBranch,
      snapshot,
      timestamp: new Date().toISOString(),
    };

    nextRepo.commits.push(newCommit);
    currentBaseId = newCommitId;
    replayedLines.push({
      text: `Replayed [${newCommitId}] ${sourceCommit.message}`,
      tone: 'muted',
    });
  }

  nextRepo.branches[sourceBranch] = currentBaseId;
  nextRepo.HEAD = currentBaseId;
  nextRepo.files = restoreFilesFromCommitSnapshot(nextRepo.commits, currentBaseId);
  nextRepo.stagingArea = [];
  nextRepo.conflicts = {};
  nextRepo.rebaseState = null;

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git rebase',
    lines: [
      ...replayedLines,
      {
        text: `Successfully rebased and updated refs/heads/${sourceBranch}.`,
        tone: 'green',
      },
    ],
  };
}

export function executeRebase(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git rebase',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  if (args[0] === '--abort') {
    if (!repo.rebaseState) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git rebase',
        lines: [{ text: 'fatal: No rebase in progress?', tone: 'error' }],
      };
    }

    const nextRepo = cloneRepository(repo);
    const { sourceBranch, originalTipId, preRebaseFiles, preRebaseStagingArea } =
      repo.rebaseState;

    nextRepo.branches[sourceBranch] = originalTipId;
    nextRepo.HEAD = originalTipId;
    nextRepo.files = cloneFilesMap(preRebaseFiles);
    nextRepo.stagingArea = [...preRebaseStagingArea];
    nextRepo.conflicts = {};
    nextRepo.rebaseState = null;

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git rebase',
      lines: [
        {
          text: `Rebase aborted. Branch '${sourceBranch}' restored to ${originalTipId}.`,
          tone: 'cyan',
        },
      ],
    };
  }

  if (args[0] === '--continue') {
    if (!repo.rebaseState) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git rebase',
        lines: [{ text: 'fatal: No rebase in progress?', tone: 'error' }],
      };
    }

    const unresolved = getUnresolvedConflictPaths(repo);
    if (unresolved.length > 0) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git rebase',
        lines: [
          {
            text: `error: unresolved conflicts remain in: ${unresolved.join(', ')}`,
            tone: 'error',
          },
          {
            text: 'Fix conflicts and run "git add" before "git rebase --continue".',
            tone: 'muted',
          },
        ],
      };
    }

    const nextRepo = cloneRepository(repo);
    const state = nextRepo.rebaseState!;
    const currentSourceCommit = nextRepo.commits.find(
      (c) => c.id === state.currentCommitId
    );
    const message = currentSourceCommit?.message ?? 'Rebased commit';
    const stagedFiles = [...nextRepo.stagingArea];

    for (const path of stagedFiles) {
      if (nextRepo.files[path]) {
        nextRepo.files[path].tracked = true;
        nextRepo.files[path].status = 'committed';
      }
    }

    const newCommitId = generateCommitId(
      nextRepo.commits.length + 1,
      state.currentBaseId,
      message,
      stagedFiles
    );

    const continuedCommit: GitCommit = {
      id: newCommitId,
      message,
      files: stagedFiles.length > 0 ? stagedFiles : currentSourceCommit?.files ?? [],
      parentId: state.currentBaseId,
      branch: state.sourceBranch,
      snapshot: buildSnapshotFromFiles(nextRepo.files),
      timestamp: new Date().toISOString(),
    };

    nextRepo.commits.push(continuedCommit);
    nextRepo.conflicts = {};
    nextRepo.stagingArea = [];

    return applyCommitReplayLoop(
      nextRepo,
      state.ontoBranch,
      state.sourceBranch,
      state.originalTipId,
      newCommitId,
      state.remainingCommitIds,
      state.preRebaseFiles,
      state.preRebaseStagingArea
    );
  }

  if (repo.rebaseState) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git rebase',
      lines: [
        {
          text: 'error: rebase already in progress. Use --continue or --abort.',
          tone: 'error',
        },
      ],
    };
  }

  if (args.length !== 1) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git rebase',
      lines: [
        {
          text: 'usage: git rebase <branch> | git rebase --continue | git rebase --abort',
          tone: 'error',
        },
      ],
    };
  }

  const hasDirtyChanges =
    repo.stagingArea.length > 0 ||
    Object.values(repo.files).some(
      (file) =>
        file.status === 'modified' ||
        file.status === 'untracked' ||
        file.status === 'conflicted'
    );

  if (hasDirtyChanges) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git rebase',
      lines: [
        {
          text: 'error: cannot rebase: You have unstaged or uncommitted changes.',
          tone: 'error',
        },
        {
          text: 'Please commit or stash them first.',
          tone: 'muted',
        },
      ],
    };
  }

  const ontoBranch = args[0];
  if (!Object.prototype.hasOwnProperty.call(repo.branches, ontoBranch)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git rebase',
      lines: [
        {
          text: `fatal: invalid upstream '${ontoBranch}'`,
          tone: 'error',
        },
      ],
    };
  }

  const currentBranch = repo.currentBranch ?? 'main';
  const currentTipId = repo.branches[currentBranch] ?? null;
  const ontoTipId = repo.branches[ontoBranch] ?? null;

  if (!currentTipId || !ontoTipId || ontoTipId === currentTipId) {
    return {
      repository: repo,
      success: true,
      executedCommand: 'git rebase',
      lines: [{ text: `Current branch ${currentBranch} is up to date.`, tone: 'cyan' }],
    };
  }

  if (isAncestorCommit(repo.commits, ontoTipId, currentTipId)) {
    return {
      repository: repo,
      success: true,
      executedCommand: 'git rebase',
      lines: [{ text: `Current branch ${currentBranch} is up to date.`, tone: 'cyan' }],
    };
  }

  const nextRepo = cloneRepository(repo);

  if (isAncestorCommit(repo.commits, currentTipId, ontoTipId)) {
    nextRepo.branches[currentBranch] = ontoTipId;
    nextRepo.HEAD = ontoTipId;
    nextRepo.files = restoreFilesFromCommitSnapshot(nextRepo.commits, ontoTipId);
    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git rebase',
      lines: [
        {
          text: `Fast-forwarded ${currentBranch} to ${ontoBranch}.`,
          tone: 'green',
        },
      ],
    };
  }

  const commonAncestorId = findCommonAncestorCommitId(
    repo.commits,
    currentTipId,
    ontoTipId
  );

  const ontoAncestors = new Set(
    getCommitsReachableFrom(repo.commits, commonAncestorId).map((c) => c.id)
  );
  const commitsToReplay = getCommitsReachableFrom(repo.commits, currentTipId)
    .filter((c) => !ontoAncestors.has(c.id))
    .map((c) => c.id);

  return applyCommitReplayLoop(
    nextRepo,
    ontoBranch,
    currentBranch,
    currentTipId,
    ontoTipId,
    commitsToReplay,
    cloneFilesMap(repo.files),
    [...repo.stagingArea]
  );
}

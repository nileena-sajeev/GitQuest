import { threeWayMergeContent } from '../conflicts';
import {
  cloneFilesMap,
  cloneRepository,
  findCommonAncestorCommitId,
  generateCommitId,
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

export function executeMerge(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git merge',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  if (args[0] === '--abort') {
    if (!repo.mergeState) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git merge',
        lines: [
          {
            text: 'fatal: There is no merge to abort (MERGE_HEAD missing).',
            tone: 'error',
          },
        ],
      };
    }

    const nextRepo = cloneRepository(repo);
    nextRepo.files = cloneFilesMap(repo.mergeState.preMergeFiles);
    nextRepo.stagingArea = [...repo.mergeState.preMergeStagingArea];
    nextRepo.conflicts = {};
    nextRepo.mergeState = null;

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git merge',
      lines: [
        {
          text: 'Merge aborted. Working tree restored to pre-merge state.',
          tone: 'cyan',
        },
      ],
    };
  }

  if (repo.mergeState) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git merge',
      lines: [
        {
          text: 'error: Merging is not possible because you have unmerged files.',
          tone: 'error',
        },
        {
          text: "hint: Fix conflicts or run 'git merge --abort' to cancel.",
          tone: 'muted',
        },
      ],
    };
  }

  if (repo.rebaseState) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git merge',
      lines: [
        {
          text: 'error: cannot merge while a rebase is in progress.',
          tone: 'error',
        },
      ],
    };
  }

  if (args.length !== 1) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git merge',
      lines: [
        {
          text: 'error: missing branch name. Usage: git merge <branch>',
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
      executedCommand: 'git merge',
      lines: [
        {
          text: 'error: Your local changes to the working tree would be overwritten by merge.',
          tone: 'error',
        },
        {
          text: 'Please commit or stash your changes before merging.',
          tone: 'muted',
        },
      ],
    };
  }

  const sourceBranch = args[0];
  const currentBranch = repo.currentBranch ?? 'main';

  const sourceCommitId =
    repo.branches[sourceBranch] ?? repo.remoteTrackingBranches?.[sourceBranch] ?? null;

  const branchExists =
    Object.prototype.hasOwnProperty.call(repo.branches, sourceBranch) ||
    Object.prototype.hasOwnProperty.call(repo.remoteTrackingBranches ?? {}, sourceBranch);

  if (!branchExists) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git merge',
      lines: [
        {
          text: `merge: ${sourceBranch} - not something we can merge`,
          tone: 'error',
        },
      ],
    };
  }

  if (sourceBranch === currentBranch) {
    return {
      repository: repo,
      success: true,
      executedCommand: 'git merge',
      lines: [{ text: 'Already up to date.', tone: 'cyan' }],
    };
  }

  const currentTipId = repo.branches[currentBranch] ?? null;
  if (
    !sourceCommitId ||
    sourceCommitId === currentTipId ||
    isAncestorCommit(repo.commits, sourceCommitId, currentTipId)
  ) {
    return {
      repository: repo,
      success: true,
      executedCommand: 'git merge',
      lines: [{ text: 'Already up to date.', tone: 'cyan' }],
    };
  }

  const nextRepo = cloneRepository(repo);

  // Fast-forward merge
  if (!currentTipId || isAncestorCommit(repo.commits, currentTipId, sourceCommitId)) {
    nextRepo.branches[currentBranch] = sourceCommitId;
    nextRepo.HEAD = sourceCommitId;
    nextRepo.files = restoreFilesFromCommitSnapshot(
      nextRepo.commits,
      sourceCommitId,
      nextRepo.files
    );
    nextRepo.stagingArea = [];

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git merge',
      lines: [
        {
          text: `Updating ${currentTipId ?? 'root'}..${sourceCommitId}`,
          tone: 'muted',
        },
        { text: 'Fast-forward', tone: 'green' },
      ],
    };
  }

  // True 3-way merge
  const commonAncestorId = findCommonAncestorCommitId(
    repo.commits,
    currentTipId,
    sourceCommitId
  );

  const baseSnapshot =
    repo.commits.find((c) => c.id === commonAncestorId)?.snapshot ?? {};
  const oursSnapshot =
    repo.commits.find((c) => c.id === currentTipId)?.snapshot ?? {};
  const theirsSnapshot =
    repo.commits.find((c) => c.id === sourceCommitId)?.snapshot ?? {};

  const allPaths = new Set([
    ...Object.keys(baseSnapshot),
    ...Object.keys(oursSnapshot),
    ...Object.keys(theirsSnapshot),
  ]);

  const mergedFiles: Record<string, VirtualFile> = {};
  const conflicts: Record<string, ConflictRecord> = {};
  const changedPaths: string[] = [];
  const conflictLines: TerminalOutputLine[] = [];

  for (const path of Array.from(allPaths).sort()) {
    const baseVal = baseSnapshot[path];
    const oursVal = oursSnapshot[path];
    const theirsVal = theirsSnapshot[path];

    const result = threeWayMergeContent(
      baseVal,
      oursVal,
      theirsVal,
      'HEAD',
      sourceBranch
    );

    if (result.hasConflict) {
      mergedFiles[path] = {
        path,
        content: result.content,
        tracked: true,
        status: 'conflicted',
      };
      conflicts[path] = {
        path,
        oursLabel: 'HEAD',
        theirsLabel: sourceBranch,
        resolved: false,
      };
      conflictLines.push({
        text: `Auto-merging ${path}`,
        tone: 'default',
      });
      conflictLines.push({
        text: `CONFLICT (content): Merge conflict in ${path}`,
        tone: 'error',
      });
    } else {
      const changedFromOurs = result.content !== oursVal;
      mergedFiles[path] = {
        path,
        content: result.content,
        tracked: true,
        status: changedFromOurs ? 'staged' : 'committed',
      };
      if (changedFromOurs) {
        changedPaths.push(path);
      }
    }
  }

  const conflictPaths = Object.keys(conflicts);
  if (conflictPaths.length > 0) {
    nextRepo.mergeState = {
      sourceBranch,
      sourceCommitId,
      targetBranch: currentBranch,
      targetHeadId: currentTipId,
      preMergeFiles: cloneFilesMap(repo.files),
      preMergeStagingArea: [...repo.stagingArea],
    };
    nextRepo.conflicts = conflicts;
    nextRepo.files = mergedFiles;
    nextRepo.stagingArea = changedPaths;

    conflictLines.push({
      text: 'Automatic merge failed; fix conflicts and then commit the result.',
      tone: 'warning',
    });

    return {
      repository: nextRepo,
      success: false,
      executedCommand: 'git merge',
      lines: conflictLines,
    };
  }

  // Clean 3-way merge -> create merge commit
  const mergedSnapshot: Record<string, string> = {};
  for (const [path, file] of Object.entries(mergedFiles)) {
    file.status = 'committed';
    file.tracked = true;
    mergedSnapshot[path] = file.content;
  }

  const mergeMessage = `Merge branch '${sourceBranch}' into ${currentBranch}`;
  const commitFiles =
    changedPaths.length > 0 ? changedPaths : Object.keys(mergedSnapshot);
  const mergeCommitId = generateCommitId(
    nextRepo.commits.length + 1,
    currentTipId,
    mergeMessage,
    commitFiles
  );

  const mergeCommit: GitCommit = {
    id: mergeCommitId,
    message: mergeMessage,
    files: commitFiles,
    parentId: currentTipId,
    secondParentId: sourceCommitId,
    branch: currentBranch,
    snapshot: mergedSnapshot,
    timestamp: new Date().toISOString(),
  };

  nextRepo.commits.push(mergeCommit);
  nextRepo.branches[currentBranch] = mergeCommitId;
  nextRepo.HEAD = mergeCommitId;
  nextRepo.files = mergedFiles;
  nextRepo.stagingArea = [];

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git merge',
    lines: [
      { text: "Merge made by the 'ort' strategy.", tone: 'cyan' },
      {
        text: `[${currentBranch} ${mergeCommitId}] ${mergeMessage}`,
        tone: 'green',
      },
    ],
  };
}

import { getUnresolvedConflictPaths } from '../conflicts';
import { isAncestorCommit } from '../repository';
import type { CommandResult, TerminalOutputLine, VirtualRepository } from '../types';

export function executeStatus(repo: VirtualRepository): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git status',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const currentBranch = repo.currentBranch ?? 'main';
  const lines: TerminalOutputLine[] = [
    {
      text: `On branch ${currentBranch}`,
      tone: 'cyan',
    },
  ];

  // Upstream tracking status if configured
  const trackingRef = repo.upstreams?.[currentBranch];
  if (trackingRef) {
    const localTip = repo.branches[currentBranch] ?? null;
    const remoteTip = repo.remoteTrackingBranches?.[trackingRef] ?? null;
    if (localTip && remoteTip) {
      if (localTip === remoteTip) {
        lines.push({
          text: `Your branch is up to date with '${trackingRef}'.`,
          tone: 'muted',
        });
      } else if (isAncestorCommit(repo.commits, remoteTip, localTip)) {
        lines.push({
          text: `Your branch is ahead of '${trackingRef}'. (use "git push" to publish your local commits)`,
          tone: 'muted',
        });
      } else if (isAncestorCommit(repo.commits, localTip, remoteTip)) {
        lines.push({
          text: `Your branch is behind '${trackingRef}'. (use "git pull" to update your local branch)`,
          tone: 'muted',
        });
      } else {
        lines.push({
          text: `Your branch and '${trackingRef}' have diverged.`,
          tone: 'warning',
        });
      }
    }
  }

  if (repo.commits.length === 0) {
    lines.push({ text: 'No commits yet', tone: 'muted' });
  }

  const unresolvedConflicts = getUnresolvedConflictPaths(repo);
  if (repo.mergeState) {
    if (unresolvedConflicts.length > 0) {
      lines.push({
        text: 'You have unmerged paths. (fix conflicts and run "git commit")',
        tone: 'warning',
      });
    } else {
      lines.push({
        text: 'All conflicts fixed but you are still merging. (use "git commit" to conclude merge)',
        tone: 'cyan',
      });
    }
  }

  if (repo.rebaseState) {
    lines.push({
      text: `interactive rebase in progress; onto ${repo.rebaseState.ontoBranch}`,
      tone: 'warning',
    });
  }

  const allFiles = Object.values(repo.files);
  const stagedFiles = repo.stagingArea
    .map((path) => repo.files[path])
    .filter((file): file is NonNullable<typeof file> => Boolean(file));
  const conflictedFiles = allFiles.filter((file) => file.status === 'conflicted');
  const modifiedFiles = allFiles.filter((file) => file.status === 'modified');
  const untrackedFiles = allFiles.filter((file) => file.status === 'untracked');

  if (conflictedFiles.length > 0) {
    lines.push({ text: '', tone: 'default' });
    lines.push({ text: 'Unmerged paths:', tone: 'default' });
    lines.push({
      text: '  (fix conflicts and then run "git add <file>...")',
      tone: 'muted',
    });
    for (const file of conflictedFiles) {
      lines.push({
        text: `  both modified:   ${file.path}`,
        tone: 'error',
      });
    }
  }

  if (stagedFiles.length > 0) {
    lines.push({ text: '', tone: 'default' });
    lines.push({ text: 'Changes to be committed:', tone: 'default' });
    for (const file of stagedFiles) {
      const prefix = file.tracked ? 'modified:' : 'new file:';
      lines.push({
        text: `  ${prefix.padEnd(11, ' ')} ${file.path}`,
        tone: 'green',
      });
    }
  }

  if (modifiedFiles.length > 0) {
    lines.push({ text: '', tone: 'default' });
    lines.push({ text: 'Changes not staged for commit:', tone: 'default' });
    for (const file of modifiedFiles) {
      lines.push({
        text: `  modified:   ${file.path}`,
        tone: 'warning',
      });
    }
  }

  if (untrackedFiles.length > 0) {
    lines.push({ text: '', tone: 'default' });
    lines.push({ text: 'Untracked files:', tone: 'default' });
    lines.push({
      text: '  (use "git add <file>..." to include in what will be committed)',
      tone: 'muted',
    });
    for (const file of untrackedFiles) {
      lines.push({
        text: `  ${file.path}`,
        tone: 'error',
      });
    }
  }

  if (
    conflictedFiles.length === 0 &&
    stagedFiles.length === 0 &&
    modifiedFiles.length === 0 &&
    untrackedFiles.length === 0 &&
    !repo.mergeState &&
    !repo.rebaseState
  ) {
    lines.push({
      text: 'nothing to commit, working tree clean',
      tone: 'green',
    });
  }

  return {
    repository: repo,
    success: true,
    executedCommand: 'git status',
    lines,
  };
}

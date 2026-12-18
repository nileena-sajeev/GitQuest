import { executeFetch } from './fetch';
import { executeMerge } from './merge';
import type { CommandResult, VirtualRepository } from '../types';

export function executePull(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git pull',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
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
      executedCommand: 'git pull',
      lines: [
        {
          text: 'error: Your local changes to the following files would be overwritten by merge.',
          tone: 'error',
        },
        {
          text: 'Please commit or stash them before you pull.',
          tone: 'muted',
        },
      ],
    };
  }

  const currentBranch = repo.currentBranch ?? 'main';
  const configuredUpstream = repo.upstreams?.[currentBranch];
  const [upstreamRemote, upstreamBranch] = configuredUpstream
    ? configuredUpstream.split('/')
    : [undefined, undefined];

  const remoteName = args[0] ?? upstreamRemote ?? 'origin';
  const targetBranch = args[1] ?? upstreamBranch ?? currentBranch;

  const fetchResult = executeFetch(repo, [remoteName]);
  if (!fetchResult.success) {
    return {
      ...fetchResult,
      executedCommand: 'git pull',
    };
  }

  const trackingRef = `${remoteName}/${targetBranch}`;
  if (!fetchResult.repository.remoteTrackingBranches?.[trackingRef]) {
    return {
      repository: fetchResult.repository,
      success: false,
      executedCommand: 'git pull',
      lines: [
        {
          text: `fatal: couldn't find remote ref ${targetBranch} on ${remoteName}`,
          tone: 'error',
        },
      ],
    };
  }

  const mergeResult = executeMerge(fetchResult.repository, [trackingRef]);
  return {
    ...mergeResult,
    executedCommand: 'git pull',
    lines: [...fetchResult.lines, ...mergeResult.lines],
  };
}

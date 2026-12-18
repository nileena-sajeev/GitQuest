import {
  cloneCommitsList,
  cloneRepository,
  getCommitsReachableFrom,
  isAncestorCommit,
} from '../repository';
import type { CommandResult, GitCommit, TerminalOutputLine, VirtualRepository } from '../types';

export function executePush(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git push',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  let setUpstream = false;
  const positional: string[] = [];

  for (const arg of args) {
    if (arg === '-u' || arg === '--set-upstream') {
      setUpstream = true;
    } else {
      positional.push(arg);
    }
  }

  const currentBranch = repo.currentBranch ?? 'main';
  const configuredUpstream = repo.upstreams?.[currentBranch];
  const [upstreamRemote, upstreamBranch] = configuredUpstream
    ? configuredUpstream.split('/')
    : [undefined, undefined];

  const remoteName = positional[0] ?? upstreamRemote ?? 'origin';
  const branchName = positional[1] ?? upstreamBranch ?? currentBranch;

  const remoteUrl = repo.remotes?.[remoteName];
  if (!remoteUrl) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git push',
      lines: [
        {
          text: `fatal: '${remoteName}' does not appear to be a git repository`,
          tone: 'error',
        },
        {
          text: `hint: Add a remote first using 'git remote add ${remoteName} <url>'`,
          tone: 'muted',
        },
      ],
    };
  }

  if (!Object.prototype.hasOwnProperty.call(repo.branches, branchName)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git push',
      lines: [
        {
          text: `error: src refspec ${branchName} does not match any`,
          tone: 'error',
        },
      ],
    };
  }

  const localTip = repo.branches[branchName];
  if (!localTip) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git push',
      lines: [
        {
          text: `error: src refspec ${branchName} has no commits yet`,
          tone: 'error',
        },
      ],
    };
  }

  const remoteCommits = cloneCommitsList(repo.remoteCommits?.[remoteName] ?? []);
  const remoteTip = repo.remoteBranches?.[remoteName]?.[branchName] ?? null;

  // Combine commit graphs to evaluate ancestry accurately
  const combinedCommitsMap = new Map<string, GitCommit>();
  for (const c of repo.commits) combinedCommitsMap.set(c.id, c);
  for (const c of remoteCommits) combinedCommitsMap.set(c.id, c);
  const combinedCommits = Array.from(combinedCommitsMap.values());

  if (remoteTip && remoteTip === localTip) {
    const nextRepo = cloneRepository(repo);
    if (setUpstream) {
      nextRepo.upstreams = {
        ...(nextRepo.upstreams ?? {}),
        [branchName]: `${remoteName}/${branchName}`,
      };
    }
    nextRepo.remoteTrackingBranches = {
      ...(nextRepo.remoteTrackingBranches ?? {}),
      [`${remoteName}/${branchName}`]: localTip,
    };
    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git push',
      lines: [{ text: 'Everything up-to-date', tone: 'cyan' }],
    };
  }

  if (remoteTip && !isAncestorCommit(combinedCommits, remoteTip, localTip)) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git push',
      lines: [
        { text: `To ${remoteUrl}`, tone: 'muted' },
        {
          text: ` ! [rejected]        ${branchName} -> ${branchName} (non-fast-forward)`,
          tone: 'error',
        },
        {
          text: 'error: failed to push some refs to remote.',
          tone: 'error',
        },
        {
          text: "hint: Updates were rejected because the remote contains work that you do not have locally. Run 'git pull' first.",
          tone: 'muted',
        },
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  const reachableLocalCommits = getCommitsReachableFrom(nextRepo.commits, localTip);
  const existingRemoteIds = new Set(remoteCommits.map((c) => c.id));
  for (const commit of reachableLocalCommits) {
    if (!existingRemoteIds.has(commit.id)) {
      remoteCommits.push({
        ...commit,
        files: [...commit.files],
        snapshot: commit.snapshot ? { ...commit.snapshot } : undefined,
      });
      existingRemoteIds.add(commit.id);
    }
  }

  nextRepo.remoteCommits = {
    ...(nextRepo.remoteCommits ?? {}),
    [remoteName]: remoteCommits,
  };
  nextRepo.remoteBranches = {
    ...(nextRepo.remoteBranches ?? {}),
    [remoteName]: {
      ...(nextRepo.remoteBranches?.[remoteName] ?? {}),
      [branchName]: localTip,
    },
  };
  nextRepo.remoteTrackingBranches = {
    ...(nextRepo.remoteTrackingBranches ?? {}),
    [`${remoteName}/${branchName}`]: localTip,
  };
  if (setUpstream) {
    nextRepo.upstreams = {
      ...(nextRepo.upstreams ?? {}),
      [branchName]: `${remoteName}/${branchName}`,
    };
  }

  const lines: TerminalOutputLine[] = [
    { text: `To ${remoteUrl}`, tone: 'muted' },
    {
      text: remoteTip
        ? `   ${remoteTip}..${localTip}  ${branchName} -> ${branchName}`
        : ` * [new branch]      ${branchName} -> ${branchName}`,
      tone: 'green',
    },
  ];

  if (setUpstream) {
    lines.push({
      text: `branch '${branchName}' set up to track '${remoteName}/${branchName}'.`,
      tone: 'cyan',
    });
  }

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git push',
    lines,
  };
}

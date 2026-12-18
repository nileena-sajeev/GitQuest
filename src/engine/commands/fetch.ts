import { cloneRepository } from '../repository';
import type { CommandResult, TerminalOutputLine, VirtualRepository } from '../types';

export function executeFetch(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git fetch',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const remotes = repo.remotes ?? {};
  const remoteName = args[0] ?? 'origin';

  if (!remotes[remoteName]) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git fetch',
      lines: [
        {
          text: `fatal: '${remoteName}' does not appear to be a git repository`,
          tone: 'error',
        },
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  const remoteCommitList = nextRepo.remoteCommits?.[remoteName] ?? [];
  const existingCommitIds = new Set(nextRepo.commits.map((c) => c.id));
  let newCommitsCount = 0;

  for (const remoteCommit of remoteCommitList) {
    if (!existingCommitIds.has(remoteCommit.id)) {
      nextRepo.commits.push({
        ...remoteCommit,
        files: [...remoteCommit.files],
        snapshot: remoteCommit.snapshot ? { ...remoteCommit.snapshot } : undefined,
      });
      existingCommitIds.add(remoteCommit.id);
      newCommitsCount++;
    }
  }

  const remoteBranchMap = nextRepo.remoteBranches?.[remoteName] ?? {};
  const updatedRefs: string[] = [];

  for (const [branchName, tipId] of Object.entries(remoteBranchMap)) {
    const trackingKey = `${remoteName}/${branchName}`;
    const prevTrackingTip = nextRepo.remoteTrackingBranches?.[trackingKey] ?? null;
    nextRepo.remoteTrackingBranches = {
      ...(nextRepo.remoteTrackingBranches ?? {}),
      [trackingKey]: tipId,
    };
    if (prevTrackingTip !== tipId && tipId) {
      updatedRefs.push(`   ${prevTrackingTip ?? '0000000'}..${tipId}  ${branchName} -> ${trackingKey}`);
    }
  }

  const lines: TerminalOutputLine[] = [
    { text: `From ${remotes[remoteName]}`, tone: 'muted' },
    ...updatedRefs.map((refLine) => ({ text: refLine, tone: 'cyan' as const })),
  ];

  if (updatedRefs.length === 0) {
    lines.push({
      text:
        newCommitsCount > 0
          ? `Fetched ${newCommitsCount} commit(s) from ${remoteName}.`
          : `Remote tracking references for '${remoteName}' are up to date.`,
      tone: 'green',
    });
  }

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git fetch',
    lines,
  };
}

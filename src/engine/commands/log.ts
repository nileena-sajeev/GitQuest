import { getBranchCommits } from '../repository';
import type { CommandResult, TerminalOutputLine, VirtualRepository } from '../types';

export function executeLog(repo: VirtualRepository): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git log',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const branchCommits = getBranchCommits(repo, repo.currentBranch);
  if (branchCommits.length === 0) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git log',
      lines: [
        {
          text: `fatal: your current branch '${repo.currentBranch ?? 'main'}' does not have any commits yet`,
          tone: 'error',
        },
      ],
    };
  }

  const branchesByCommit = new Map<string, string[]>();
  for (const [branchName, commitId] of Object.entries(repo.branches)) {
    if (!commitId) continue;
    const list = branchesByCommit.get(commitId) ?? [];
    list.push(branchName);
    branchesByCommit.set(commitId, list);
  }

  const lines: TerminalOutputLine[] = [];
  const newestFirst = [...branchCommits].reverse();

  for (const commit of newestFirst) {
    const refs = branchesByCommit.get(commit.id) ?? [];
    const formattedRefs = refs
      .map((branchName) =>
        branchName === repo.currentBranch ? `HEAD -> ${branchName}` : branchName
      )
      .join(', ');
    const refSuffix = formattedRefs ? ` (${formattedRefs})` : '';

    lines.push({
      text: `commit ${commit.id}${refSuffix}`,
      tone: 'cyan',
    });
    lines.push({
      text: 'Author: gitquest <rookie@gitquest.dev>',
      tone: 'muted',
    });
    lines.push({
      text: `    ${commit.message}`,
      tone: 'default',
    });
  }

  return {
    repository: repo,
    success: true,
    executedCommand: 'git log',
    lines,
  };
}

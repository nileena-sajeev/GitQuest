import { cloneCommitsList, cloneRepository } from '../repository';
import type { CommandResult, TerminalOutputLine, VirtualRepository } from '../types';

export function executeRemote(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git remote',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  const remotes = repo.remotes ?? {};

  if (args.length === 0) {
    const names = Object.keys(remotes);
    return {
      repository: repo,
      success: true,
      executedCommand: 'git remote',
      lines:
        names.length === 0
          ? [{ text: 'No remotes configured.', tone: 'muted' }]
          : names.map((name) => ({ text: name, tone: 'cyan' })),
    };
  }

  if (args[0] === '-v' || args[0] === '--verbose') {
    const entries = Object.entries(remotes);
    if (entries.length === 0) {
      return {
        repository: repo,
        success: true,
        executedCommand: 'git remote -v',
        lines: [{ text: 'No remotes configured.', tone: 'muted' }],
      };
    }

    const lines: TerminalOutputLine[] = [];
    for (const [name, url] of entries) {
      lines.push({ text: `${name}\t${url} (fetch)`, tone: 'cyan' });
      lines.push({ text: `${name}\t${url} (push)`, tone: 'cyan' });
    }
    return {
      repository: repo,
      success: true,
      executedCommand: 'git remote -v',
      lines,
    };
  }

  if (args[0] === 'add') {
    const name = args[1];
    const url = args[2];
    if (!name || !url || args.length !== 3) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git remote add',
        lines: [
          {
            text: 'usage: git remote add <name> <url>',
            tone: 'error',
          },
        ],
      };
    }

    if (Object.prototype.hasOwnProperty.call(remotes, name)) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git remote add',
        lines: [
          {
            text: `error: remote ${name} already exists.`,
            tone: 'error',
          },
        ],
      };
    }

    const nextRepo = cloneRepository(repo);
    nextRepo.remotes = { ...(nextRepo.remotes ?? {}), [name]: url };

    const seed = nextRepo.availableRemotes?.[name];
    if (seed) {
      nextRepo.remoteBranches = {
        ...(nextRepo.remoteBranches ?? {}),
        [name]: { ...seed.branches },
      };
      nextRepo.remoteCommits = {
        ...(nextRepo.remoteCommits ?? {}),
        [name]: cloneCommitsList(seed.commits),
      };
    } else {
      nextRepo.remoteBranches = {
        ...(nextRepo.remoteBranches ?? {}),
        [name]: {},
      };
      nextRepo.remoteCommits = {
        ...(nextRepo.remoteCommits ?? {}),
        [name]: [],
      };
    }

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git remote add',
      lines: [
        {
          text: `Added remote '${name}' -> ${url}`,
          tone: 'green',
        },
      ],
    };
  }

  if (args[0] === 'remove' || args[0] === 'rm') {
    const name = args[1];
    if (!name || args.length !== 2) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git remote remove',
        lines: [{ text: 'usage: git remote remove <name>', tone: 'error' }],
      };
    }

    if (!Object.prototype.hasOwnProperty.call(remotes, name)) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git remote remove',
        lines: [{ text: `error: No such remote: '${name}'`, tone: 'error' }],
      };
    }

    const nextRepo = cloneRepository(repo);
    if (nextRepo.remotes) delete nextRepo.remotes[name];
    if (nextRepo.remoteBranches) delete nextRepo.remoteBranches[name];
    if (nextRepo.remoteCommits) delete nextRepo.remoteCommits[name];

    if (nextRepo.remoteTrackingBranches) {
      for (const trackingKey of Object.keys(nextRepo.remoteTrackingBranches)) {
        if (trackingKey.startsWith(`${name}/`)) {
          delete nextRepo.remoteTrackingBranches[trackingKey];
        }
      }
    }

    if (nextRepo.upstreams) {
      for (const [localBranch, upstream] of Object.entries(nextRepo.upstreams)) {
        if (upstream.startsWith(`${name}/`)) {
          delete nextRepo.upstreams[localBranch];
        }
      }
    }

    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git remote remove',
      lines: [{ text: `Removed remote '${name}'.`, tone: 'cyan' }],
    };
  }

  return {
    repository: repo,
    success: false,
    executedCommand: 'git remote',
    lines: [
      {
        text: "error: unsupported git remote subcommand. Try 'git remote -v', 'git remote add <name> <url>', or 'git remote remove <name>'.",
        tone: 'error',
      },
    ],
  };
}

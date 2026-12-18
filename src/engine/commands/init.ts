import { cloneRepository } from '../repository';
import type { CommandResult, VirtualRepository } from '../types';

export function executeInit(repo: VirtualRepository): CommandResult {
  const nextRepo = cloneRepository(repo);
  const gitDir = `${nextRepo.projectPath}/.git/`;

  if (nextRepo.initialized) {
    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git init',
      lines: [
        {
          text: `Reinitialized existing Git repository in ${gitDir}`,
          tone: 'cyan',
        },
      ],
    };
  }

  nextRepo.initialized = true;
  nextRepo.currentBranch = 'main';
  nextRepo.branches = { main: null };
  nextRepo.HEAD = 'main';

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git init',
    lines: [
      {
        text: `Initialized empty Git repository in ${gitDir}`,
        tone: 'green',
      },
    ],
  };
}

import { cloneRepository, hasConflictMarkers } from '../repository';
import type { CommandResult, VirtualRepository } from '../types';

function normalizeFilePath(pathArg: string): string {
  return pathArg.replace(/^\.\//, '');
}

export function executeAdd(repo: VirtualRepository, args: string[]): CommandResult {
  if (!repo.initialized) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git add',
      lines: [
        {
          text: 'fatal: not a git repository (or any of the parent directories): .git',
          tone: 'error',
        },
      ],
    };
  }

  if (args.length === 0) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'git add',
      lines: [
        { text: 'Nothing specified, nothing added.', tone: 'error' },
        { text: 'hint: Maybe you wanted to say \'git add .\'?', tone: 'muted' },
      ],
    };
  }

  const nextRepo = cloneRepository(repo);
  const newlyStaged: string[] = [];

  for (const rawTarget of args) {
    if (rawTarget === '.' || rawTarget === '-A' || rawTarget === '--all') {
      for (const file of Object.values(nextRepo.files)) {
        if (file.status === 'conflicted') {
          if (hasConflictMarkers(file.content)) {
            return {
              repository: repo,
              success: false,
              executedCommand: 'git add',
              lines: [
                {
                  text: `error: '${file.path}' still contains unresolved conflict markers.`,
                  tone: 'error',
                },
                {
                  text: 'Resolve the conflict in the virtual editor before staging.',
                  tone: 'muted',
                },
              ],
            };
          }
          file.status = 'staged';
          if (nextRepo.conflicts?.[file.path]) {
            nextRepo.conflicts[file.path].resolved = true;
          }
          if (!nextRepo.stagingArea.includes(file.path)) {
            nextRepo.stagingArea.push(file.path);
          }
          newlyStaged.push(file.path);
          continue;
        }

        if (file.status === 'untracked' || file.status === 'modified') {
          file.status = 'staged';
          if (!nextRepo.stagingArea.includes(file.path)) {
            nextRepo.stagingArea.push(file.path);
          }
          newlyStaged.push(file.path);
        }
      }
      continue;
    }

    const normalized = normalizeFilePath(rawTarget);
    const targetFile = nextRepo.files[normalized];

    if (!targetFile) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'git add',
        lines: [
          {
            text: `fatal: pathspec '${rawTarget}' did not match any files`,
            tone: 'error',
          },
        ],
      };
    }

    if (targetFile.status === 'conflicted') {
      if (hasConflictMarkers(targetFile.content)) {
        return {
          repository: repo,
          success: false,
          executedCommand: 'git add',
          lines: [
            {
              text: `error: '${targetFile.path}' still contains unresolved conflict markers.`,
              tone: 'error',
            },
            {
              text: 'Remove <<<<<<<, =======, >>>>>>> markers using Resolve Conflict before staging.',
              tone: 'muted',
            },
          ],
        };
      }

      targetFile.status = 'staged';
      if (nextRepo.conflicts?.[targetFile.path]) {
        nextRepo.conflicts[targetFile.path].resolved = true;
      }
      if (!nextRepo.stagingArea.includes(targetFile.path)) {
        nextRepo.stagingArea.push(targetFile.path);
      }
      newlyStaged.push(targetFile.path);
      continue;
    }

    if (targetFile.status === 'untracked' || targetFile.status === 'modified') {
      targetFile.status = 'staged';
      if (!nextRepo.stagingArea.includes(targetFile.path)) {
        nextRepo.stagingArea.push(targetFile.path);
      }
      newlyStaged.push(targetFile.path);
    }
  }

  if (newlyStaged.length === 0) {
    return {
      repository: nextRepo,
      success: true,
      executedCommand: 'git add',
      lines: [{ text: 'No new changes to stage.', tone: 'muted' }],
    };
  }

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'git add',
    lines: [
      {
        text: `Staged ${newlyStaged.length} file${newlyStaged.length === 1 ? '' : 's'}: ${newlyStaged.join(', ')}`,
        tone: 'green',
      },
    ],
  };
}

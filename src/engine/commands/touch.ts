import { cloneRepository } from '../repository';
import type { CommandResult, VirtualRepository } from '../types';

function sanitizeVirtualPath(rawPath: string): string | null {
  const cleaned = rawPath.trim().replace(/^\.\//, '');
  if (
    !cleaned ||
    cleaned.startsWith('/') ||
    cleaned.includes('..') ||
    cleaned.endsWith('/')
  ) {
    return null;
  }
  return cleaned;
}

export function executeTouch(repo: VirtualRepository, args: string[]): CommandResult {
  if (args.length === 0) {
    return {
      repository: repo,
      success: false,
      executedCommand: 'touch',
      lines: [{ text: 'touch: missing file operand', tone: 'error' }],
    };
  }

  const nextRepo = cloneRepository(repo);
  const created: string[] = [];
  const untouchedExisting: string[] = [];

  for (const arg of args) {
    const filePath = sanitizeVirtualPath(arg);
    if (!filePath) {
      return {
        repository: repo,
        success: false,
        executedCommand: 'touch',
        lines: [
          {
            text: `touch: invalid virtual file path '${arg}'`,
            tone: 'error',
          },
        ],
      };
    }

    if (nextRepo.files[filePath]) {
      untouchedExisting.push(filePath);
    } else {
      nextRepo.files[filePath] = {
        path: filePath,
        content: `// ${filePath}\n`,
        tracked: false,
        status: 'untracked',
      };
      created.push(filePath);
    }
  }

  const messages: string[] = [];
  if (created.length > 0) {
    messages.push(`Created virtual file${created.length > 1 ? 's' : ''}: ${created.join(', ')}`);
  }
  if (untouchedExisting.length > 0) {
    messages.push(`File already exists: ${untouchedExisting.join(', ')}`);
  }

  return {
    repository: nextRepo,
    success: true,
    executedCommand: 'touch',
    lines: [
      {
        text: messages.join(' | '),
        tone: created.length > 0 ? 'green' : 'muted',
      },
    ],
  };
}

import { cloneRepository, hasConflictMarkers } from './repository';
import type { VirtualRepository } from './types';

export interface ConflictResolutionResult {
  repository: VirtualRepository;
  resolved: boolean;
  error?: string;
}

export function buildConflictMarkerContent(
  oursContent: string,
  theirsContent: string,
  oursLabel: string,
  theirsLabel: string
): string {
  const oursTrimmed = oursContent.replace(/\n+$/, '');
  const theirsTrimmed = theirsContent.replace(/\n+$/, '');
  return [
    `<<<<<<< ${oursLabel}`,
    oursTrimmed,
    '=======',
    theirsTrimmed,
    `>>>>>>> ${theirsLabel}`,
    '',
  ].join('\n');
}

/**
 * Three-way line-level merge for simulated virtual files.
 * Returns either clean merged text or conflict-marked text when both sides diverged.
 */
export function threeWayMergeContent(
  baseContent: string | undefined,
  oursContent: string | undefined,
  theirsContent: string | undefined,
  oursLabel: string,
  theirsLabel: string
): { content: string; hasConflict: boolean } {
  if (oursContent === theirsContent) {
    return { content: oursContent ?? '', hasConflict: false };
  }

  if (oursContent === baseContent && theirsContent !== undefined) {
    return { content: theirsContent, hasConflict: false };
  }

  if (theirsContent === baseContent && oursContent !== undefined) {
    return { content: oursContent, hasConflict: false };
  }

  return {
    content: buildConflictMarkerContent(
      oursContent ?? '',
      theirsContent ?? '',
      oursLabel,
      theirsLabel
    ),
    hasConflict: true,
  };
}

export function resolveConflictInRepository(
  repo: VirtualRepository,
  filePath: string,
  newContent: string
): ConflictResolutionResult {
  const targetFile = repo.files[filePath];
  if (!targetFile) {
    return {
      repository: repo,
      resolved: false,
      error: `Virtual file '${filePath}' not found.`,
    };
  }

  if (hasConflictMarkers(newContent)) {
    return {
      repository: repo,
      resolved: false,
      error:
        'Conflict markers (<<<<<<<, =======, >>>>>>>) must be removed before saving.',
    };
  }

  const nextRepo = cloneRepository(repo);
  nextRepo.files[filePath] = {
    ...nextRepo.files[filePath],
    content: newContent,
    status: 'modified',
  };

  if (nextRepo.conflicts && nextRepo.conflicts[filePath]) {
    nextRepo.conflicts[filePath] = {
      ...nextRepo.conflicts[filePath],
      resolved: true,
    };
  }

  return {
    repository: nextRepo,
    resolved: true,
  };
}

export function getUnresolvedConflictPaths(repo: VirtualRepository): string[] {
  const unresolved = new Set<string>();
  for (const [path, file] of Object.entries(repo.files)) {
    if (file.status === 'conflicted' || hasConflictMarkers(file.content)) {
      unresolved.add(path);
    }
  }
  for (const [path, record] of Object.entries(repo.conflicts ?? {})) {
    if (!record.resolved) {
      unresolved.add(path);
    }
  }
  return Array.from(unresolved);
}

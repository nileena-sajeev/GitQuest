import type {
  ConflictRecord,
  GitCommit,
  StashEntry,
  VirtualFile,
  VirtualPullRequest,
  VirtualRepository,
} from './types';

export const MISSION_01_PROJECT_PATH = '/home/gitquest/first-project';

export const INITIAL_MISSION_01_FILES: ReadonlyArray<{ path: string; content: string }> = [
  {
    path: 'README.md',
    content: '# First Project\n\nSecret developer onboarding workspace.\n',
  },
  {
    path: 'src/app.ts',
    content: "import { formatGreeting } from './utils';\n\nconsole.log(formatGreeting('GitQuest'));\n",
  },
  {
    path: 'src/utils.ts',
    content: "export function formatGreeting(name: string): string {\n  return `Welcome to ${name}`;\n}\n",
  },
];

export function cloneFilesMap(
  files: Record<string, VirtualFile>
): Record<string, VirtualFile> {
  const next: Record<string, VirtualFile> = {};
  for (const [path, file] of Object.entries(files)) {
    next[path] = { ...file };
  }
  return next;
}

export function cloneCommitsList(commits: GitCommit[]): GitCommit[] {
  return commits.map((commit) => ({
    ...commit,
    files: [...commit.files],
    snapshot: commit.snapshot ? { ...commit.snapshot } : undefined,
  }));
}

export function buildSnapshotFromFiles(
  files: Record<string, VirtualFile>
): Record<string, string> {
  const snapshot: Record<string, string> = {};
  for (const [path, file] of Object.entries(files)) {
    if (file.tracked || file.status === 'staged' || file.status === 'committed') {
      snapshot[path] = file.content;
    }
  }
  return snapshot;
}

export function hasConflictMarkers(content: string): boolean {
  return (
    /^<<<<<<<\s?/m.test(content) ||
    /^=======\s*$/m.test(content) ||
    /^>>>>>>>\s?/m.test(content)
  );
}

/**
 * Returns all commits reachable from a branch tip (following both parentId and
 * secondParentId for merge commits), ordered oldest -> newest.
 */
export function getBranchCommits(
  repo: VirtualRepository,
  branchName?: string | null
): GitCommit[] {
  const targetBranch = branchName ?? repo.currentBranch;
  if (!targetBranch) return [];

  const tipCommitId = repo.branches[targetBranch] ?? null;
  return getCommitsReachableFrom(repo.commits, tipCommitId);
}

export function getCommitsReachableFrom(
  commits: readonly GitCommit[],
  tipCommitId: string | null
): GitCommit[] {
  if (!tipCommitId) return [];

  const commitMap = new Map<string, GitCommit>();
  const indexMap = new Map<string, number>();
  commits.forEach((commit, index) => {
    commitMap.set(commit.id, commit);
    indexMap.set(commit.id, index);
  });

  const reachableIds = new Set<string>();
  const queue: string[] = [tipCommitId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (reachableIds.has(currentId)) continue;
    const commit = commitMap.get(currentId);
    if (!commit) continue;

    reachableIds.add(currentId);
    if (commit.parentId) queue.push(commit.parentId);
    if (commit.secondParentId) queue.push(commit.secondParentId);
  }

  return Array.from(reachableIds)
    .sort((a, b) => (indexMap.get(a) ?? 0) - (indexMap.get(b) ?? 0))
    .map((id) => commitMap.get(id)!);
}

export function isAncestorCommit(
  commits: readonly GitCommit[],
  ancestorId: string | null,
  descendantId: string | null
): boolean {
  if (!ancestorId || !descendantId) return false;
  if (ancestorId === descendantId) return true;
  const reachable = getCommitsReachableFrom(commits, descendantId);
  return reachable.some((commit) => commit.id === ancestorId);
}

export function findCommonAncestorCommitId(
  commits: readonly GitCommit[],
  commitAId: string | null,
  commitBId: string | null
): string | null {
  if (!commitAId || !commitBId) return null;
  const ancestorsA = new Set(
    getCommitsReachableFrom(commits, commitAId).map((c) => c.id)
  );
  const ancestorsB = getCommitsReachableFrom(commits, commitBId);
  // Latest common ancestor in chronological order
  for (let i = ancestorsB.length - 1; i >= 0; i--) {
    if (ancestorsA.has(ancestorsB[i].id)) {
      return ancestorsB[i].id;
    }
  }
  return null;
}

export function restoreFilesFromCommitSnapshot(
  commits: readonly GitCommit[],
  targetCommitId: string | null,
  existingFiles?: Record<string, VirtualFile>
): Record<string, VirtualFile> {
  const nextFiles: Record<string, VirtualFile> = {};

  if (existingFiles) {
    for (const [path, file] of Object.entries(existingFiles)) {
      if (file.status === 'untracked') {
        nextFiles[path] = { ...file };
      }
    }
  }

  if (!targetCommitId) return nextFiles;

  const targetCommit = commits.find((c) => c.id === targetCommitId);
  if (targetCommit?.snapshot) {
    for (const [path, content] of Object.entries(targetCommit.snapshot)) {
      nextFiles[path] = {
        path,
        content,
        tracked: true,
        status: 'committed',
      };
    }
    return nextFiles;
  }

  if (existingFiles) {
    for (const [path, file] of Object.entries(existingFiles)) {
      if (file.tracked) {
        nextFiles[path] = { ...file, status: 'committed' };
      }
    }
  }

  return nextFiles;
}

export function createInitialRepository(): VirtualRepository {
  const files: Record<string, VirtualFile> = {};
  for (const file of INITIAL_MISSION_01_FILES) {
    files[file.path] = {
      path: file.path,
      content: file.content,
      tracked: false,
      status: 'untracked',
    };
  }

  return {
    projectPath: MISSION_01_PROJECT_PATH,
    initialized: false,
    files,
    stagingArea: [],
    commits: [],
    branches: {},
    currentBranch: null,
    HEAD: null,
    conflicts: {},
    mergeState: null,
    rebaseState: null,
    stash: [],
    remotes: {},
    remoteBranches: {},
    remoteCommits: {},
    remoteTrackingBranches: {},
    upstreams: {},
    availableRemotes: {},
    pullRequests: [],
  };
}

export function cloneRepository(repo: VirtualRepository): VirtualRepository {
  const conflicts: Record<string, ConflictRecord> = {};
  if (repo.conflicts) {
    for (const [path, record] of Object.entries(repo.conflicts)) {
      conflicts[path] = { ...record };
    }
  }

  const stash: StashEntry[] = (repo.stash ?? []).map((entry) => ({
    ...entry,
    files: cloneFilesMap(entry.files),
    stagingArea: [...entry.stagingArea],
  }));

  const remoteBranches: Record<string, Record<string, string | null>> = {};
  if (repo.remoteBranches) {
    for (const [remoteName, branches] of Object.entries(repo.remoteBranches)) {
      remoteBranches[remoteName] = { ...branches };
    }
  }

  const remoteCommits: Record<string, GitCommit[]> = {};
  if (repo.remoteCommits) {
    for (const [remoteName, list] of Object.entries(repo.remoteCommits)) {
      remoteCommits[remoteName] = cloneCommitsList(list);
    }
  }

  const availableRemotes: VirtualRepository['availableRemotes'] = {};
  if (repo.availableRemotes) {
    for (const [remoteName, seed] of Object.entries(repo.availableRemotes)) {
      availableRemotes[remoteName] = {
        url: seed.url,
        branches: { ...seed.branches },
        commits: cloneCommitsList(seed.commits),
      };
    }
  }

  const pullRequests: VirtualPullRequest[] = (repo.pullRequests ?? []).map((pr) => ({
    ...pr,
    changedFiles: [...pr.changedFiles],
  }));

  return {
    projectPath: repo.projectPath,
    initialized: repo.initialized,
    files: cloneFilesMap(repo.files),
    stagingArea: [...repo.stagingArea],
    commits: cloneCommitsList(repo.commits),
    branches: { ...repo.branches },
    currentBranch: repo.currentBranch,
    HEAD: repo.HEAD,
    conflicts,
    mergeState: repo.mergeState
      ? {
          ...repo.mergeState,
          preMergeFiles: cloneFilesMap(repo.mergeState.preMergeFiles),
          preMergeStagingArea: [...repo.mergeState.preMergeStagingArea],
        }
      : null,
    rebaseState: repo.rebaseState
      ? {
          ...repo.rebaseState,
          remainingCommitIds: [...repo.rebaseState.remainingCommitIds],
          preRebaseFiles: cloneFilesMap(repo.rebaseState.preRebaseFiles),
          preRebaseStagingArea: [...repo.rebaseState.preRebaseStagingArea],
        }
      : null,
    stash,
    remotes: repo.remotes ? { ...repo.remotes } : {},
    remoteBranches,
    remoteCommits,
    remoteTrackingBranches: repo.remoteTrackingBranches
      ? { ...repo.remoteTrackingBranches }
      : {},
    upstreams: repo.upstreams ? { ...repo.upstreams } : {},
    availableRemotes,
    pullRequests,
  };
}

/**
 * Generates a deterministic 7-character hex commit ID from commit metadata.
 */
export function generateCommitId(
  commitIndex: number,
  parentId: string | null,
  message: string,
  files: string[]
): string {
  const seed = `${commitIndex}|${parentId ?? 'root'}|${message}|${files.join(',')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < seed.length; i++) {
    const code = seed.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const hex =
    ((h1 >>> 0).toString(16).padStart(8, '0') +
      (h2 >>> 0).toString(16).padStart(8, '0'));
  return hex.slice(0, 7);
}

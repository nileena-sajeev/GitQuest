export type VirtualFileStatus =
  | 'untracked'
  | 'staged'
  | 'modified'
  | 'committed'
  | 'conflicted';

export interface VirtualFile {
  path: string;
  content: string;
  tracked: boolean;
  status: VirtualFileStatus;
}

export interface GitCommit {
  id: string;
  message: string;
  files: string[];
  parentId: string | null;
  secondParentId?: string | null;
  branch?: string;
  snapshot?: Record<string, string>;
  timestamp: string;
}

export interface ConflictRecord {
  path: string;
  oursLabel: string;
  theirsLabel: string;
  resolved: boolean;
}

export interface MergeState {
  sourceBranch: string;
  sourceCommitId: string;
  targetBranch: string;
  targetHeadId: string | null;
  preMergeFiles: Record<string, VirtualFile>;
  preMergeStagingArea: string[];
}

export interface RebaseState {
  sourceBranch: string;
  ontoBranch: string;
  originalTipId: string;
  currentBaseId: string;
  remainingCommitIds: string[];
  currentCommitId: string | null;
  preRebaseFiles: Record<string, VirtualFile>;
  preRebaseStagingArea: string[];
}

export interface StashEntry {
  id: number;
  indexLabel: string;
  branch: string;
  message: string;
  files: Record<string, VirtualFile>;
  stagingArea: string[];
}

export interface SimulatedRemoteSeed {
  url: string;
  branches: Record<string, string | null>;
  commits: GitCommit[];
}

export interface VirtualPullRequest {
  id: number;
  title: string;
  description: string;
  sourceBranch: string;
  targetBranch: string;
  author: string;
  changedFiles: string[];
  reviewStatus: 'pending' | 'approved';
  status: 'open' | 'merged';
  createdAt: string;
  mergedCommitId?: string;
}

export interface VirtualRepository {
  projectPath: string;
  initialized: boolean;
  files: Record<string, VirtualFile>;
  stagingArea: string[];
  commits: GitCommit[];
  branches: Record<string, string | null>;
  currentBranch: string | null;
  HEAD: string | null;

  // Extended state for Missions 04-08 (optional defaults for backward compatibility)
  conflicts?: Record<string, ConflictRecord>;
  mergeState?: MergeState | null;
  rebaseState?: RebaseState | null;
  stash?: StashEntry[];
  remotes?: Record<string, string>;
  remoteBranches?: Record<string, Record<string, string | null>>;
  remoteCommits?: Record<string, GitCommit[]>;
  remoteTrackingBranches?: Record<string, string | null>;
  upstreams?: Record<string, string>;
  availableRemotes?: Record<string, SimulatedRemoteSeed>;
  pullRequests?: VirtualPullRequest[];
}

export type OutputTone = 'default' | 'green' | 'cyan' | 'muted' | 'error' | 'warning';

export interface TerminalOutputLine {
  text: string;
  tone?: OutputTone;
}

export interface CommandResult {
  repository: VirtualRepository;
  lines: TerminalOutputLine[];
  success: boolean;
  executedCommand?: string;
}

export interface ParsedCommand {
  raw: string;
  program: string;
  subcommand: string | null;
  args: string[];
  error?: string;
}

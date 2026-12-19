import {
  buildSnapshotFromFiles,
  generateCommitId,
  getBranchCommits,
  INITIAL_MISSION_01_FILES,
  isAncestorCommit,
} from '../engine/repository';
import type { GitCommit, VirtualFile, VirtualRepository } from '../engine/types';
import type {
  MissionDefinition,
  MissionEvaluation,
  MissionEvaluationContext,
  MissionObjectiveStatus,
} from './mission01';

export function createMission08InitialRepository(): VirtualRepository {
  const baseFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: INITIAL_MISSION_01_FILES[0].content,
      tracked: true,
      status: 'committed',
    },
    'src/app.js': {
      path: 'src/app.js',
      content: "export function boot() {\n  return 'GitQuest v2';\n}\n",
      tracked: true,
      status: 'committed',
    },
  };

  const m1Id = generateCommitId(1, null, 'Initial core architecture', [
    'README.md',
    'src/app.js',
  ]);
  const m1: GitCommit = {
    id: m1Id,
    message: 'Initial core architecture',
    files: ['README.md', 'src/app.js'],
    parentId: null,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(baseFiles),
    timestamp: '2026-01-01T00:00:00.000Z',
  };

  // Updated commit on main (for rebasing onto)
  const mainUpdatedFiles: Record<string, VirtualFile> = {
    ...baseFiles,
    'src/config.js': {
      path: 'src/config.js',
      content: "export const CONFIG = { env: 'production' };\n",
      tracked: true,
      status: 'committed',
    },
  };
  const m2Id = generateCommitId(2, m1Id, 'Add production config on main', [
    'src/config.js',
  ]);
  const m2: GitCommit = {
    id: m2Id,
    message: 'Add production config on main',
    files: ['src/config.js'],
    parentId: m1Id,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(mainUpdatedFiles),
    timestamp: '2026-01-02T00:00:00.000Z',
  };

  // Bugfix branch base (includes a pre-staged/uncommitted fix? No, clean working tree!)
  const bugfixFiles: Record<string, VirtualFile> = {
    ...baseFiles,
    'src/header.js': {
      path: 'src/header.js',
      content: "export function header() {\n  return 'GitQuest Header';\n}\n",
      tracked: true,
      status: 'committed',
    },
  };
  const b1Id = generateCommitId(3, m1Id, 'Add header component', ['src/header.js']);
  const b1: GitCommit = {
    id: b1Id,
    message: 'Add header component',
    files: ['src/header.js'],
    parentId: m1Id,
    branch: 'bugfix/header',
    snapshot: buildSnapshotFromFiles(bugfixFiles),
    timestamp: '2026-01-03T00:00:00.000Z',
  };

  // Feature branch commit
  const featureFiles: Record<string, VirtualFile> = {
    ...baseFiles,
    'src/search-utils.js': {
      path: 'src/search-utils.js',
      content: "export function normalizeQuery(q) {\n  return q.trim().toLowerCase();\n}\n",
      tracked: true,
      status: 'committed',
    },
  };
  const f1Id = generateCommitId(4, m1Id, 'Add search query helpers', [
    'src/search-utils.js',
  ]);
  const f1: GitCommit = {
    id: f1Id,
    message: 'Add search query helpers',
    files: ['src/search-utils.js'],
    parentId: m1Id,
    branch: 'feature/search',
    snapshot: buildSnapshotFromFiles(featureFiles),
    timestamp: '2026-01-04T00:00:00.000Z',
  };

  return {
    projectPath: '/home/gitquest/advanced-ops',
    initialized: true,
    files: featureFiles,
    stagingArea: [],
    commits: [m1, m2, b1, f1],
    branches: {
      main: m2Id,
      'bugfix/header': b1Id,
      'feature/search': f1Id,
    },
    currentBranch: 'feature/search',
    HEAD: f1Id,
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

export function evaluateMission08(
  repo: VirtualRepository,
  context?: MissionEvaluationContext
): MissionEvaluation {
  const mainTipId = repo.branches.main ?? null;
  const featureTipId = repo.branches['feature/search'] ?? null;

  const bugfixCommits = getBranchCommits(repo, 'bugfix/header');
  const bugfixCommitted = bugfixCommits.some(
    (commit) =>
      commit.branch === 'bugfix/header' &&
      commit.message !== 'Add header component'
  );

  const createdSearchFile =
    Boolean(context?.createdSearchFile) || Boolean(repo.files['src/search.js']);
  const stashedChanges =
    Boolean(context?.stashedChanges) || (repo.stash?.length ?? 0) > 0;
  const visitedBugfix =
    Boolean(context?.visitedBugfixBranch) ||
    repo.currentBranch === 'bugfix/header' ||
    bugfixCommitted;
  const returnedToFeature =
    Boolean(context?.returnedToFeatureSearch) ||
    (visitedBugfix && repo.currentBranch === 'feature/search');
  const restoredStash = Boolean(context?.restoredStash);

  const rebasedOntoMain =
    Boolean(mainTipId && featureTipId) &&
    isAncestorCommit(repo.commits, mainTipId, featureTipId) &&
    repo.currentBranch === 'feature/search' &&
    !repo.rebaseState;

  const hasDirtyFiles = Object.values(repo.files).some(
    (file) =>
      file.status === 'modified' ||
      file.status === 'untracked' ||
      file.status === 'conflicted'
  );

  const workingTreeClean =
    rebasedOntoMain &&
    bugfixCommitted &&
    restoredStash &&
    Boolean(repo.files['src/search.js']?.tracked) &&
    repo.files['src/search.js']?.status === 'committed' &&
    repo.stagingArea.length === 0 &&
    !hasDirtyFiles;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'create-search',
      label: 'Make changes to src/search.js',
      completed: createdSearchFile,
    },
    {
      id: 'stash-work',
      label: 'Stash your unfinished changes',
      completed: stashedChanges,
    },
    {
      id: 'switch-bugfix',
      label: 'Switch to the bug-fix branch',
      completed: visitedBugfix,
    },
    {
      id: 'commit-bugfix',
      label: 'Commit the bug fix',
      completed: bugfixCommitted,
    },
    {
      id: 'return-feature',
      label: 'Return to feature/search',
      completed: returnedToFeature,
    },
    {
      id: 'restore-stash',
      label: 'Restore your stashed changes',
      completed: restoredStash,
    },
    {
      id: 'rebase-main',
      label: 'Rebase your feature branch onto updated main',
      completed: rebasedOntoMain,
    },
    {
      id: 'clean-tree',
      label: 'Ensure working tree is clean',
      completed: workingTreeClean,
    },
  ];

  const completedCount = objectives.filter((obj) => obj.completed).length;
  const isCompleted = completedCount === objectives.length;

  return {
    objectives,
    completedCount,
    totalCount: objectives.length,
    isCompleted,
    xpEarned: isCompleted ? 250 : 0,
  };
}

export const MISSION_08: MissionDefinition = {
  id: 'mission-08',
  shortLabel: 'Mission 08',
  route: '/play/mission-08',
  worldLabel: 'World 06 — Advanced Operations',
  title: 'Advanced Operations',
  difficulty: 'Advanced',
  xpReward: 250,
  requiredMissionId: 'mission-07',
  story:
    'You are working on a feature when an urgent bug fix arrives. You must temporarily save your unfinished changes, fix the bug, restore your feature work, and clean up your commit history.',
  hints: [
    'Create and stage src/search.js (touch src/search.js, git add src/search.js), then save it with git stash.',
    'Switch with git checkout bugfix/header, create/stage a fix (touch src/header-fix.js, git add .), and run git commit -m "Fix header bug".',
    'Return with git checkout feature/search, run git stash pop, commit src/search.js (git commit -m "Add search feature"), and run git rebase main.',
  ],
  commandsLearned: [
    { command: 'git stash / pop / list', summary: 'Save and restore unfinished work on a stack' },
    { command: 'git reset --soft|--mixed|--hard', summary: 'Move HEAD with controlled index & tree behavior' },
    { command: 'git rebase main', summary: 'Replay feature commits linearly onto updated main' },
    { command: 'git rebase --abort|--continue', summary: 'Safely recover or finish conflicted rebases' },
  ],
  createInitialRepository: createMission08InitialRepository,
  evaluate: evaluateMission08,
};

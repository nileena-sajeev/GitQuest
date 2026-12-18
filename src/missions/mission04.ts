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

export function createMission04InitialRepository(): VirtualRepository {
  const baseFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: INITIAL_MISSION_01_FILES[0].content,
      tracked: true,
      status: 'committed',
    },
    'src/app.js': {
      path: 'src/app.js',
      content: "console.log('GitQuest App v1');\n",
      tracked: true,
      status: 'committed',
    },
  };

  const c1Snapshot = buildSnapshotFromFiles(baseFiles);
  const c1Id = generateCommitId(1, null, 'Initial project setup', ['README.md', 'src/app.js']);
  const c1: GitCommit = {
    id: c1Id,
    message: 'Initial project setup',
    files: ['README.md', 'src/app.js'],
    parentId: null,
    branch: 'main',
    snapshot: c1Snapshot,
    timestamp: '2026-01-01T00:00:00.000Z',
  };

  // Diverged commit on main
  const mainFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: '# First Project\n\nSecret developer onboarding workspace.\n\n## Status\nActive\n',
      tracked: true,
      status: 'committed',
    },
    'src/app.js': { ...baseFiles['src/app.js'] },
  };
  const c2Id = generateCommitId(2, c1Id, 'Update README on main', ['README.md']);
  const c2: GitCommit = {
    id: c2Id,
    message: 'Update README on main',
    files: ['README.md'],
    parentId: c1Id,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(mainFiles),
    timestamp: '2026-01-02T00:00:00.000Z',
  };

  // Diverged commit on feature/profile
  const featureFiles: Record<string, VirtualFile> = {
    ...baseFiles,
    'src/profile.js': {
      path: 'src/profile.js',
      content: "export function getProfile() {\n  return { rank: 'Rookie', xp: 300 };\n}\n",
      tracked: true,
      status: 'committed',
    },
  };
  const c3Id = generateCommitId(3, c1Id, 'Add user profile module', ['src/profile.js']);
  const c3: GitCommit = {
    id: c3Id,
    message: 'Add user profile module',
    files: ['src/profile.js'],
    parentId: c1Id,
    branch: 'feature/profile',
    snapshot: buildSnapshotFromFiles(featureFiles),
    timestamp: '2026-01-03T00:00:00.000Z',
  };

  return {
    projectPath: '/home/gitquest/merge-the-paths',
    initialized: true,
    files: mainFiles,
    stagingArea: [],
    commits: [c1, c2, c3],
    branches: {
      main: c2Id,
      'feature/profile': c3Id,
    },
    currentBranch: 'main',
    HEAD: c2Id,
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

export function evaluateMission04(
  repo: VirtualRepository,
  context?: MissionEvaluationContext
): MissionEvaluation {
  const mainTipId = repo.branches.main ?? null;
  const featureTipId = repo.branches['feature/profile'] ?? null;

  const mergedFeatureIntoMain =
    Boolean(mainTipId && featureTipId) &&
    isAncestorCommit(repo.commits, featureTipId, mainTipId) &&
    Boolean(repo.files['src/profile.js']?.tracked);

  const mainCommits = getBranchCommits(repo, 'main');
  const hasMergeCommit = mainCommits.some((commit) => Boolean(commit.secondParentId));

  const inspectedBranches = Boolean(context?.branchesInspected) || mergedFeatureIntoMain;
  const verifiedHistory =
    mergedFeatureIntoMain && (Boolean(context?.logInspected) || hasMergeCommit);

  const hasDirtyFiles = Object.values(repo.files).some(
    (file) =>
      file.status === 'modified' ||
      file.status === 'untracked' ||
      file.status === 'conflicted'
  );
  const workingTreeClean =
    mergedFeatureIntoMain &&
    repo.currentBranch === 'main' &&
    repo.stagingArea.length === 0 &&
    !hasDirtyFiles;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'inspect-branches',
      label: 'Inspect available branches',
      completed: inspectedBranches,
    },
    {
      id: 'merge-feature',
      label: 'Merge feature/profile into main',
      completed: mergedFeatureIntoMain,
    },
    {
      id: 'verify-history',
      label: 'Verify merge history',
      completed: verifiedHistory,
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
    xpEarned: isCompleted ? 100 : 0,
  };
}

export const MISSION_04: MissionDefinition = {
  id: 'mission-04',
  shortLabel: 'Mission 04',
  route: '/play/mission-04',
  worldLabel: 'World 03 — Branching Paths',
  title: 'Merge the Paths',
  difficulty: 'Beginner',
  xpReward: 100,
  requiredMissionId: 'mission-03',
  nextMissionId: 'mission-05',
  story:
    'A feature has been developed on a separate branch. The team now wants it integrated into the main project.',
  hints: [
    'Start by listing all branches with git branch to confirm main and feature/profile exist.',
    'Ensure you are on main (git checkout main) and run git merge feature/profile.',
    'Inspect the combined merge history with git log and confirm cleanliness with git status.',
  ],
  commandsLearned: [
    { command: 'git branch', summary: 'Inspect local branches before merging' },
    { command: 'git merge feature/profile', summary: 'Integrate diverged feature branch into main' },
    { command: 'git log', summary: 'Inspect merge commit and both parent branches' },
    { command: 'git status', summary: 'Verify the working tree is clean after merge' },
  ],
  createInitialRepository: createMission04InitialRepository,
  evaluate: evaluateMission04,
};

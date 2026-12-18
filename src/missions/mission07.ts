import {
  buildSnapshotFromFiles,
  generateCommitId,
  getBranchCommits,
  INITIAL_MISSION_01_FILES,
} from '../engine/repository';
import type { GitCommit, VirtualFile, VirtualRepository } from '../engine/types';
import type {
  MissionDefinition,
  MissionEvaluation,
  MissionObjectiveStatus,
} from './mission01';

export const MISSION_07_REMOTE_URL = 'https://github.com/gitquest/hq-portal.git';

export function createMission07InitialRepository(): VirtualRepository {
  const baseFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: INITIAL_MISSION_01_FILES[0].content,
      tracked: true,
      status: 'committed',
    },
    'src/app.js': {
      path: 'src/app.js',
      content: "export function initPortal() {\n  return 'GitQuest HQ';\n}\n",
      tracked: true,
      status: 'committed',
    },
  };

  const c1Id = generateCommitId(1, null, 'Initialize GitHub HQ portal', [
    'README.md',
    'src/app.js',
  ]);
  const c1: GitCommit = {
    id: c1Id,
    message: 'Initialize GitHub HQ portal',
    files: ['README.md', 'src/app.js'],
    parentId: null,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(baseFiles),
    timestamp: '2026-01-01T00:00:00.000Z',
  };

  return {
    projectPath: '/home/gitquest/github-hq',
    initialized: true,
    files: baseFiles,
    stagingArea: [],
    commits: [c1],
    branches: { main: c1Id },
    currentBranch: 'main',
    HEAD: c1Id,
    conflicts: {},
    mergeState: null,
    rebaseState: null,
    stash: [],
    remotes: { origin: MISSION_07_REMOTE_URL },
    remoteBranches: { origin: { main: c1Id } },
    remoteCommits: { origin: [c1] },
    remoteTrackingBranches: { 'origin/main': c1Id },
    upstreams: { main: 'origin/main' },
    availableRemotes: {
      origin: {
        url: MISSION_07_REMOTE_URL,
        branches: { main: c1Id },
        commits: [c1],
      },
    },
    pullRequests: [],
  };
}

export function evaluateMission07(repo: VirtualRepository): MissionEvaluation {
  const featureBranchExists = Object.prototype.hasOwnProperty.call(
    repo.branches,
    'feature/dashboard'
  );

  const featureCommits = featureBranchExists
    ? getBranchCommits(repo, 'feature/dashboard')
    : [];

  const featureCommitExists = featureCommits.some(
    (commit) =>
      commit.branch === 'feature/dashboard' &&
      commit.files.includes('src/dashboard.js')
  );

  const dashboardFileExists =
    Boolean(repo.files['src/dashboard.js']) || featureCommitExists;

  const featureBranchPushed =
    Boolean(repo.remoteBranches?.origin?.['feature/dashboard']) &&
    repo.remoteBranches?.origin?.['feature/dashboard'] ===
      repo.branches['feature/dashboard'];

  const dashboardPr = (repo.pullRequests ?? []).find(
    (pr) =>
      pr.sourceBranch === 'feature/dashboard' && pr.targetBranch === 'main'
  );

  const prCreated = Boolean(dashboardPr);
  const prReviewedAndMerged =
    dashboardPr?.reviewStatus === 'approved' &&
    dashboardPr?.status === 'merged';

  const hasDirtyFiles = Object.values(repo.files).some(
    (file) =>
      file.status === 'modified' ||
      file.status === 'untracked' ||
      file.status === 'conflicted'
  );

  const localMainSynchronized =
    prReviewedAndMerged &&
    repo.currentBranch === 'main' &&
    repo.branches.main === repo.remoteBranches?.origin?.main &&
    Boolean(repo.files['src/dashboard.js']?.tracked) &&
    repo.stagingArea.length === 0 &&
    !hasDirtyFiles;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'create-feature-branch',
      label: 'Create a branch named feature/dashboard',
      completed: featureBranchExists,
    },
    {
      id: 'add-dashboard-file',
      label: 'Add a new file src/dashboard.js',
      completed: dashboardFileExists,
    },
    {
      id: 'commit-feature',
      label: 'Commit the feature',
      completed: featureCommitExists,
    },
    {
      id: 'push-feature',
      label: 'Push the feature branch to origin',
      completed: featureBranchPushed,
    },
    {
      id: 'create-pr',
      label: 'Create a simulated pull request',
      completed: prCreated,
    },
    {
      id: 'review-merge-pr',
      label: 'Review and merge the pull request',
      completed: prReviewedAndMerged,
    },
    {
      id: 'sync-main',
      label: 'Synchronize local main',
      completed: localMainSynchronized,
    },
  ];

  const completedCount = objectives.filter((obj) => obj.completed).length;
  const isCompleted = completedCount === objectives.length;

  return {
    objectives,
    completedCount,
    totalCount: objectives.length,
    isCompleted,
    xpEarned: isCompleted ? 200 : 0,
  };
}

export const MISSION_07: MissionDefinition = {
  id: 'mission-07',
  shortLabel: 'Mission 07',
  route: '/play/mission-07',
  worldLabel: 'World 06 — GitHub Headquarters',
  title: 'GitHub Headquarters',
  difficulty: 'Intermediate',
  xpReward: 200,
  requiredMissionId: 'mission-06',
  nextMissionId: 'mission-08',
  story:
    'Your feature is ready. Your team follows a collaboration workflow where developers push feature branches and submit pull requests for review.',
  hints: [
    'Create and switch to feature/dashboard (git checkout -b feature/dashboard), run touch src/dashboard.js, git add ., and commit.',
    'Push the branch with git push -u origin feature/dashboard, then open, approve, and merge the PR in the GitHub HQ panel.',
    'Finally switch back to main (git checkout main) and pull the merged PR with git pull origin main.',
  ],
  commandsLearned: [
    { command: 'git push -u origin feature/dashboard', summary: 'Publish feature branch for code review' },
    { command: 'Pull Request Workflow', summary: 'Open, review, approve, and merge a PR on GitHub HQ' },
    { command: 'git checkout main', summary: 'Return to the main integration branch' },
    { command: 'git pull origin main', summary: 'Pull remote merge commit into local main' },
  ],
  createInitialRepository: createMission07InitialRepository,
  evaluate: evaluateMission07,
};

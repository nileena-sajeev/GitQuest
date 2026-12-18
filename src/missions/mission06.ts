import {
  buildSnapshotFromFiles,
  generateCommitId,
  INITIAL_MISSION_01_FILES,
} from '../engine/repository';
import type { GitCommit, VirtualFile, VirtualRepository } from '../engine/types';
import type {
  MissionDefinition,
  MissionEvaluation,
  MissionEvaluationContext,
  MissionObjectiveStatus,
} from './mission01';

export const MISSION_06_REMOTE_URL = 'https://github.com/gitquest/student-project.git';

export function createMission06InitialRepository(): VirtualRepository {
  const baseFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: INITIAL_MISSION_01_FILES[0].content,
      tracked: true,
      status: 'committed',
    },
  };

  const c1Id = generateCommitId(1, null, 'Initial remote commit', ['README.md']);
  const c1: GitCommit = {
    id: c1Id,
    message: 'Initial remote commit',
    files: ['README.md'],
    parentId: null,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(baseFiles),
    timestamp: '2026-01-01T00:00:00.000Z',
  };

  const localFiles: Record<string, VirtualFile> = {
    'README.md': { ...baseFiles['README.md'] },
    'src/app.js': {
      path: 'src/app.js',
      content: "console.log('Ready to sync with origin');\n",
      tracked: true,
      status: 'committed',
    },
  };
  const c2Id = generateCommitId(2, c1Id, 'Add student project app', ['src/app.js']);
  const c2: GitCommit = {
    id: c2Id,
    message: 'Add student project app',
    files: ['src/app.js'],
    parentId: c1Id,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(localFiles),
    timestamp: '2026-01-02T00:00:00.000Z',
  };

  return {
    projectPath: '/home/gitquest/remote-network',
    initialized: true,
    files: localFiles,
    stagingArea: [],
    commits: [c1, c2],
    branches: { main: c2Id },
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
    availableRemotes: {
      origin: {
        url: MISSION_06_REMOTE_URL,
        branches: { main: c1Id },
        commits: [c1],
      },
    },
    pullRequests: [],
  };
}

export function evaluateMission06(
  repo: VirtualRepository,
  context?: MissionEvaluationContext
): MissionEvaluation {
  const hasOrigin = Boolean(repo.remotes?.origin);
  const localMainTip = repo.branches.main ?? null;
  const remoteMainTip = repo.remoteBranches?.origin?.main ?? null;
  const trackingMainTip = repo.remoteTrackingBranches?.['origin/main'] ?? null;

  const pushedMain =
    hasOrigin &&
    Boolean(localMainTip && remoteMainTip) &&
    remoteMainTip === localMainTip;

  const verifiedRemote = Boolean(context?.remoteVerified) || pushedMain;
  const fetchedRemote =
    Boolean(context?.fetchedRemote) ||
    (pushedMain && trackingMainTip === localMainTip);

  const hasDirtyFiles = Object.values(repo.files).some(
    (file) =>
      file.status === 'modified' ||
      file.status === 'untracked' ||
      file.status === 'conflicted'
  );

  const synchronized =
    hasOrigin &&
    pushedMain &&
    fetchedRemote &&
    trackingMainTip === localMainTip &&
    repo.stagingArea.length === 0 &&
    !hasDirtyFiles;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'add-origin',
      label: 'Add a remote named origin',
      completed: hasOrigin,
    },
    {
      id: 'verify-remote',
      label: 'Verify the remote connection',
      completed: verifiedRemote,
    },
    {
      id: 'push-main',
      label: 'Push the local branch to the remote repository',
      completed: pushedMain,
    },
    {
      id: 'fetch-origin',
      label: 'Fetch remote updates',
      completed: fetchedRemote,
    },
    {
      id: 'sync-complete',
      label: 'Ensure local and remote branches are synchronized',
      completed: synchronized,
    },
  ];

  const completedCount = objectives.filter((obj) => obj.completed).length;
  const isCompleted = completedCount === objectives.length;

  return {
    objectives,
    completedCount,
    totalCount: objectives.length,
    isCompleted,
    xpEarned: isCompleted ? 150 : 0,
  };
}

export const MISSION_06: MissionDefinition = {
  id: 'mission-06',
  shortLabel: 'Mission 06',
  route: '/play/mission-06',
  worldLabel: 'World 04 — Remote Network',
  title: 'Remote Network',
  difficulty: 'Intermediate',
  xpReward: 150,
  requiredMissionId: 'mission-05',
  nextMissionId: 'mission-07',
  story:
    'Your project is ready to be shared with your teammates. Connect your local repository to a simulated remote GitHub repository and synchronize your work.',
  hints: [
    `Connect your repo with: git remote add origin ${MISSION_06_REMOTE_URL}`,
    'Verify the remote URL with git remote -v, then push with git push -u origin main.',
    'Run git fetch origin and git status to confirm local and origin/main are synchronized.',
  ],
  commandsLearned: [
    { command: 'git remote add origin', summary: 'Connect local repo to a simulated remote URL' },
    { command: 'git remote -v', summary: 'Verify configured fetch and push remote URLs' },
    { command: 'git push -u origin main', summary: 'Upload local commits and set upstream tracking' },
    { command: 'git fetch / git pull', summary: 'Retrieve and integrate remote branch updates' },
  ],
  createInitialRepository: createMission06InitialRepository,
  evaluate: evaluateMission06,
};

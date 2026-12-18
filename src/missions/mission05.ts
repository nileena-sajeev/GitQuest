import {
  buildSnapshotFromFiles,
  generateCommitId,
  hasConflictMarkers,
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

export function createMission05InitialRepository(): VirtualRepository {
  const baseFiles: Record<string, VirtualFile> = {
    'README.md': {
      path: 'README.md',
      content: INITIAL_MISSION_01_FILES[0].content,
      tracked: true,
      status: 'committed',
    },
    'src/app.js': {
      path: 'src/app.js',
      content: 'function renderHeader() {\n  return "GitQuest";\n}\n',
      tracked: true,
      status: 'committed',
    },
  };

  const c1Id = generateCommitId(1, null, 'Initial app header', ['README.md', 'src/app.js']);
  const c1: GitCommit = {
    id: c1Id,
    message: 'Initial app header',
    files: ['README.md', 'src/app.js'],
    parentId: null,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(baseFiles),
    timestamp: '2026-01-01T00:00:00.000Z',
  };

  const mainFiles: Record<string, VirtualFile> = {
    'README.md': { ...baseFiles['README.md'] },
    'src/app.js': {
      path: 'src/app.js',
      content: 'function renderHeader() {\n  return "Welcome to GitQuest";\n}\n',
      tracked: true,
      status: 'committed',
    },
  };
  const c2Id = generateCommitId(2, c1Id, 'Update header greeting on main', ['src/app.js']);
  const c2: GitCommit = {
    id: c2Id,
    message: 'Update header greeting on main',
    files: ['src/app.js'],
    parentId: c1Id,
    branch: 'main',
    snapshot: buildSnapshotFromFiles(mainFiles),
    timestamp: '2026-01-02T00:00:00.000Z',
  };

  const featureFiles: Record<string, VirtualFile> = {
    'README.md': { ...baseFiles['README.md'] },
    'src/app.js': {
      path: 'src/app.js',
      content: 'function renderHeader() {\n  return "Master Git with GitQuest";\n}\n',
      tracked: true,
      status: 'committed',
    },
  };
  const c3Id = generateCommitId(3, c1Id, 'Update header tagline in feature', ['src/app.js']);
  const c3: GitCommit = {
    id: c3Id,
    message: 'Update header tagline in feature',
    files: ['src/app.js'],
    parentId: c1Id,
    branch: 'feature/header',
    snapshot: buildSnapshotFromFiles(featureFiles),
    timestamp: '2026-01-03T00:00:00.000Z',
  };

  return {
    projectPath: '/home/gitquest/conflict-zone',
    initialized: true,
    files: mainFiles,
    stagingArea: [],
    commits: [c1, c2, c3],
    branches: {
      main: c2Id,
      'feature/header': c3Id,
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

export function evaluateMission05(
  repo: VirtualRepository,
  context?: MissionEvaluationContext
): MissionEvaluation {
  const mainTipId = repo.branches.main ?? null;
  const featureTipId = repo.branches['feature/header'] ?? null;

  const mergeCompletedIntoMain =
    Boolean(mainTipId && featureTipId) &&
    isAncestorCommit(repo.commits, featureTipId, mainTipId) &&
    !repo.mergeState;

  const mergeInitiated = Boolean(repo.mergeState) || mergeCompletedIntoMain;

  const appJs = repo.files['src/app.js'];
  const hasActiveConflict =
    Boolean(repo.mergeState) &&
    (appJs?.status === 'conflicted' ||
      Object.keys(repo.conflicts ?? {}).length > 0);

  const conflictDetected =
    hasActiveConflict ||
    Boolean(context?.conflictDetected) ||
    mergeCompletedIntoMain;

  const conflictResolved =
    mergeCompletedIntoMain ||
    (Boolean(repo.mergeState) &&
      Boolean(appJs) &&
      !hasConflictMarkers(appJs.content) &&
      repo.conflicts?.['src/app.js']?.resolved === true);

  const hasDirtyFiles = Object.values(repo.files).some(
    (file) =>
      file.status === 'modified' ||
      file.status === 'untracked' ||
      file.status === 'conflicted'
  );

  const workingTreeClean =
    mergeCompletedIntoMain &&
    repo.stagingArea.length === 0 &&
    !hasDirtyFiles &&
    !hasConflictMarkers(appJs?.content ?? '');

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'start-merge',
      label: 'Merge feature/header into main',
      completed: mergeInitiated,
    },
    {
      id: 'detect-conflict',
      label: 'Detect the merge conflict',
      completed: conflictDetected,
    },
    {
      id: 'resolve-conflict',
      label: 'Resolve the conflict in the virtual file editor',
      completed: conflictResolved,
    },
    {
      id: 'complete-merge-commit',
      label: 'Stage the resolved file and complete the merge commit',
      completed: mergeCompletedIntoMain,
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
    xpEarned: isCompleted ? 150 : 0,
  };
}

export const MISSION_05: MissionDefinition = {
  id: 'mission-05',
  shortLabel: 'Mission 05',
  route: '/play/mission-05',
  worldLabel: 'World 05 — Conflict Zone',
  title: 'Conflict Zone',
  difficulty: 'Intermediate',
  xpReward: 150,
  requiredMissionId: 'mission-04',
  nextMissionId: 'mission-06',
  story:
    'Two developers edited the same part of a file. Git cannot automatically combine their changes.',
  hints: [
    'Run git merge feature/header while on main to trigger and inspect the merge conflict.',
    'Click Resolve Conflict in the Repository Inspector to edit src/app.js and remove all conflict markers.',
    'After saving the clean file, run git add src/app.js and git commit -m "Resolve header merge conflict".',
  ],
  commandsLearned: [
    { command: 'git merge feature/header', summary: 'Trigger 3-way merge and detect line conflicts' },
    { command: 'Resolve Conflict UI', summary: 'Remove <<<<<<<, =======, >>>>>>> markers cleanly' },
    { command: 'git add src/app.js', summary: 'Mark resolved conflict file ready for merge commit' },
    { command: 'git merge --abort', summary: 'Safely cancel a conflicted merge if needed' },
  ],
  createInitialRepository: createMission05InitialRepository,
  evaluate: evaluateMission05,
};

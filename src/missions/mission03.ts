import {
  generateCommitId,
  getBranchCommits,
  INITIAL_MISSION_01_FILES,
} from '../engine/repository';
import type { VirtualFile, VirtualRepository } from '../engine/types';
import type {
  MissionDefinition,
  MissionEvaluation,
  MissionObjectiveStatus,
} from './mission01';

export const MISSION_03_TARGET_BRANCH = 'feature/login';
export const MISSION_03_TARGET_FILE = 'login.js';
export const MISSION_03_TARGET_MESSAGE = 'Add login feature';

export function createMission03InitialRepository(): VirtualRepository {
  const files: Record<string, VirtualFile> = {};
  const snapshot: Record<string, string> = {};

  for (const file of INITIAL_MISSION_01_FILES) {
    snapshot[file.path] = file.content;
    files[file.path] = {
      path: file.path,
      content: file.content,
      tracked: true,
      status: 'committed',
    };
  }

  const initialFilesList = INITIAL_MISSION_01_FILES.map((f) => f.path);
  const firstCommitId = generateCommitId(1, null, 'Initial commit', initialFilesList);

  return {
    projectPath: '/home/gitquest/branch-out',
    initialized: true,
    files,
    stagingArea: [],
    commits: [
      {
        id: firstCommitId,
        message: 'Initial commit',
        files: initialFilesList,
        parentId: null,
        branch: 'main',
        snapshot,
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    ],
    branches: { main: firstCommitId },
    currentBranch: 'main',
    HEAD: firstCommitId,
  };
}

export function evaluateMission03(repo: VirtualRepository): MissionEvaluation {
  const branchExists = Object.prototype.hasOwnProperty.call(
    repo.branches,
    MISSION_03_TARGET_BRANCH
  );

  const onFeatureBranch = repo.currentBranch === MISSION_03_TARGET_BRANCH;

  const featureCommits = branchExists
    ? getBranchCommits(repo, MISSION_03_TARGET_BRANCH)
    : [];

  const committedOnFeatureBranch = featureCommits.some(
    (commit) =>
      commit.branch === MISSION_03_TARGET_BRANCH &&
      commit.message === MISSION_03_TARGET_MESSAGE &&
      commit.files.includes(MISSION_03_TARGET_FILE)
  );

  const loginFileExists =
    Boolean(repo.files[MISSION_03_TARGET_FILE]) ||
    featureCommits.some((commit) => commit.files.includes(MISSION_03_TARGET_FILE));

  const loginFileCommitted =
    onFeatureBranch &&
    committedOnFeatureBranch &&
    repo.files[MISSION_03_TARGET_FILE]?.status === 'committed';

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'create-branch',
      label: `Create a branch named ${MISSION_03_TARGET_BRANCH}`,
      completed: branchExists,
    },
    {
      id: 'switch-branch',
      label: `Switch to ${MISSION_03_TARGET_BRANCH}`,
      completed: onFeatureBranch,
    },
    {
      id: 'create-file',
      label: `Create a file named ${MISSION_03_TARGET_FILE}`,
      completed: loginFileExists,
    },
    {
      id: 'commit-feature',
      label: `Commit the file with message "${MISSION_03_TARGET_MESSAGE}"`,
      completed: loginFileCommitted,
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

export const MISSION_03: MissionDefinition = {
  id: 'mission-03',
  shortLabel: 'Mission 03',
  route: '/play/mission-03',
  worldLabel: 'World 01 — Branching Paths',
  title: 'Branch Out',
  difficulty: 'Beginner',
  xpReward: 100,
  requiredMissionId: 'mission-02',
  nextMissionId: 'mission-04',
  story:
    'Never build new features directly on main. Spin up an isolated feature/login branch, create login.js in the workspace, and commit your work cleanly on the new branch.',
  hints: [
    'Create and switch to a branch using git branch feature/login + git checkout feature/login (or git checkout -b feature/login).',
    'Create the new virtual file with: touch login.js.',
    'Stage login.js with git add login.js (or git add .) and commit with: git commit -m "Add login feature".',
  ],
  commandsLearned: [
    { command: 'git branch', summary: 'List branches or create a new feature branch' },
    { command: 'git checkout', summary: 'Switch branches and restore branch working trees' },
    { command: 'touch login.js', summary: 'Create a new virtual file inside the workspace' },
    { command: 'git commit -m', summary: 'Commit feature work independently from main' },
  ],
  createInitialRepository: createMission03InitialRepository,
  evaluate: evaluateMission03,
};

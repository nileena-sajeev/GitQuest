import { generateCommitId, INITIAL_MISSION_01_FILES } from '../engine/repository';
import type { VirtualFile, VirtualRepository } from '../engine/types';
import type {
  MissionDefinition,
  MissionEvaluation,
  MissionEvaluationContext,
  MissionObjectiveStatus,
} from './mission01';

export const MISSION_02_TARGET_MESSAGE = 'Update project documentation';

export function createMission02InitialRepository(): VirtualRepository {
  const files: Record<string, VirtualFile> = {};
  const snapshot: Record<string, string> = {};

  for (const file of INITIAL_MISSION_01_FILES) {
    snapshot[file.path] = file.content;
    files[file.path] = {
      path: file.path,
      content:
        file.path === 'README.md'
          ? `${file.content}\n## Setup\nRun \`npm install\` to install dependencies.\n`
          : file.content,
      tracked: true,
      status: file.path === 'README.md' ? 'modified' : 'committed',
    };
  }

  const initialFilesList = INITIAL_MISSION_01_FILES.map((f) => f.path);
  const firstCommitId = generateCommitId(1, null, 'Initial commit', initialFilesList);

  return {
    projectPath: '/home/gitquest/save-your-progress',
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

export function evaluateMission02(
  repo: VirtualRepository,
  context?: MissionEvaluationContext
): MissionEvaluation {
  const readmeFile = repo.files['README.md'];
  const commitsAfterInitial = repo.commits.slice(1);

  const validDocumentationCommit = commitsAfterInitial.some(
    (commit) =>
      commit.message === MISSION_02_TARGET_MESSAGE &&
      commit.files.length === 1 &&
      commit.files[0] === 'README.md'
  );

  const readmeCommittedAfterInitial = commitsAfterInitial.some((commit) =>
    commit.files.includes('README.md')
  );

  const detectedModifiedReadme =
    Boolean(context?.statusChecked) ||
    readmeFile?.status === 'staged' ||
    readmeCommittedAfterInitial;

  const stagedOnlyReadme =
    (repo.stagingArea.length === 1 && repo.stagingArea[0] === 'README.md') ||
    validDocumentationCommit;

  const hasUntrackedOrModified = Object.values(repo.files).some(
    (file) => file.status === 'modified' || file.status === 'untracked'
  );

  const workingTreeClean =
    repo.initialized &&
    validDocumentationCommit &&
    repo.stagingArea.length === 0 &&
    !hasUntrackedOrModified;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'detect-modified',
      label: 'Detect the modified README.md',
      completed: detectedModifiedReadme,
    },
    {
      id: 'stage-readme',
      label: 'Stage only README.md',
      completed: stagedOnlyReadme,
    },
    {
      id: 'commit-docs',
      label: 'Create a commit with message "Update project documentation"',
      completed: validDocumentationCommit,
    },
    {
      id: 'clean-tree',
      label: 'Ensure the working tree is clean',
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

export const MISSION_02: MissionDefinition = {
  id: 'mission-02',
  shortLabel: 'Mission 02',
  route: '/play/mission-02',
  worldLabel: 'World 01 — The Beginning',
  title: 'Save Your Progress',
  difficulty: 'Beginner',
  xpReward: 100,
  requiredMissionId: 'mission-01',
  nextMissionId: 'mission-03',
  story:
    'Your team updated the project documentation in README.md before deployment. Inspect the workspace, stage only the modified file, and record a clear commit message.',
  hints: [
    'Use git status to inspect which tracked file has unstaged modifications.',
    'Stage only README.md by specifying its filename directly with git add.',
    'Commit your staged change with the exact message: "Update project documentation".',
  ],
  commandsLearned: [
    { command: 'git status', summary: 'Spot modified tracked files before staging' },
    { command: 'git add README.md', summary: 'Selectively stage a single modified file' },
    { command: 'git commit -m', summary: 'Save targeted updates with a descriptive message' },
    { command: 'git log', summary: 'Verify the new commit in repository history' },
  ],
  createInitialRepository: createMission02InitialRepository,
  evaluate: evaluateMission02,
};

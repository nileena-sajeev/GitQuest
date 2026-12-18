import type { Difficulty } from '../data/curriculum';
import { createInitialRepository } from '../engine/repository';
import type { VirtualRepository } from '../engine/types';

export interface MissionObjectiveStatus {
  id: string;
  label: string;
  completed: boolean;
}

export interface MissionEvaluation {
  objectives: MissionObjectiveStatus[];
  completedCount: number;
  totalCount: number;
  isCompleted: boolean;
  xpEarned: number;
}

export interface MissionEvaluationContext {
  statusChecked?: boolean;
  branchesInspected?: boolean;
  logInspected?: boolean;
  conflictDetected?: boolean;
  remoteVerified?: boolean;
  fetchedRemote?: boolean;
  createdSearchFile?: boolean;
  stashedChanges?: boolean;
  visitedBugfixBranch?: boolean;
  returnedToFeatureSearch?: boolean;
  restoredStash?: boolean;
}

export interface MissionDefinition {
  id: string;
  shortLabel: string;
  route: string;
  worldLabel: string;
  title: string;
  difficulty: Difficulty;
  xpReward: number;
  story: string;
  hints: readonly string[];
  requiredMissionId?: string;
  nextMissionId?: string;
  commandsLearned: ReadonlyArray<{
    command: string;
    summary: string;
  }>;
  createInitialRepository: () => VirtualRepository;
  evaluate: (
    repo: VirtualRepository,
    context?: MissionEvaluationContext
  ) => MissionEvaluation;
}

const REQUIRED_PROJECT_FILES = ['README.md', 'src/app.ts', 'src/utils.ts'] as const;

export function evaluateMission01(repo: VirtualRepository): MissionEvaluation {
  const isInitialized = repo.initialized && repo.currentBranch !== null;

  const allFilesStagedOrCommitted = REQUIRED_PROJECT_FILES.every((filePath) => {
    const file = repo.files[filePath];
    if (!file) return false;
    return file.status === 'staged' || (file.tracked && file.status === 'committed');
  });

  const hasFirstCommit = repo.commits.length >= 1;

  const hasUntrackedOrModified = Object.values(repo.files).some(
    (file) => file.status === 'untracked' || file.status === 'modified'
  );
  const isWorkingTreeClean =
    isInitialized &&
    hasFirstCommit &&
    repo.stagingArea.length === 0 &&
    !hasUntrackedOrModified;

  const objectives: MissionObjectiveStatus[] = [
    {
      id: 'init-repo',
      label: 'Initialize the repository',
      completed: isInitialized,
    },
    {
      id: 'stage-files',
      label: 'Stage all three project files',
      completed: allFilesStagedOrCommitted,
    },
    {
      id: 'first-commit',
      label: 'Create the first commit',
      completed: hasFirstCommit,
    },
    {
      id: 'clean-tree',
      label: 'Ensure the working tree is clean',
      completed: isWorkingTreeClean,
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

export const MISSION_01: MissionDefinition = {
  id: 'mission-01',
  shortLabel: 'Mission 01',
  route: '/play/mission-01',
  worldLabel: 'World 01 — The Beginning',
  title: 'Repository Foundations',
  difficulty: 'Beginner',
  xpReward: 100,
  nextMissionId: 'mission-02',
  story:
    "You've joined a secret developer organization. Your first assignment is to initialize a project repository, stage your files, and create your first commit. Complete the mission without making mistakes.",
  hints: [
    'Every Git project begins with repository initialization.',
    'Git needs to know which files you want to include in your next commit.',
    'Once your files are staged, save them permanently in the repository history.',
  ],
  commandsLearned: [
    { command: 'git init', summary: 'Initialize a new local Git repository and main branch' },
    { command: 'git status', summary: 'Inspect branch state, untracked files, and staged changes' },
    { command: 'git add', summary: 'Move files from the working tree into the staging area' },
    { command: 'git commit -m', summary: 'Record staged snapshots permanently in commit history' },
  ],
  createInitialRepository,
  evaluate: evaluateMission01,
};

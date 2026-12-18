export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface StatItem {
  id: string;
  value: string;
  label: string;
  scopeNote: string;
}

export interface World {
  id: number;
  level: string;
  title: string;
  description: string;
  tags: string[];
  tagType: 'Commands' | 'Topics';
  difficulty: Difficulty;
  locked: boolean;
}

export interface WorkflowStep {
  number: string;
  title: string;
  description: string;
  iconName: 'book' | 'terminal' | 'check' | 'trophy';
}

export const NAV_LINKS = [
  { label: 'Home', targetId: 'home' },
  { label: 'Worlds', targetId: 'worlds' },
  { label: 'How It Works', targetId: 'how-it-works' },
  { label: 'About', targetId: 'about' },
] as const;

export const MVP_STATS: StatItem[] = [
  {
    id: 'worlds',
    value: '8',
    label: 'Learning Worlds',
    scopeNote: 'Planned MVP curriculum',
  },
  {
    id: 'missions',
    value: '12',
    label: 'Initial Missions',
    scopeNote: 'Story-driven launch quests',
  },
  {
    id: 'hands-on',
    value: '100%',
    label: 'Hands-on Learning',
    scopeNote: 'Simulated CLI workflows',
  },
  {
    id: 'risk',
    value: '0',
    label: 'Risk to Real Repositories',
    scopeNote: 'Isolated sandbox environment',
  },
];

export const LEARNING_WORLDS: World[] = [
  {
    id: 1,
    level: '01',
    title: 'Repository Foundations',
    description: 'Initialize your first repository, track untracked files, and record clean snapshots.',
    tags: ['git init', 'git status', 'git add', 'git commit'],
    tagType: 'Commands',
    difficulty: 'Beginner',
    locked: false,
  },
  {
    id: 2,
    level: '02',
    title: 'Commit Chronicles',
    description: 'Inspect repository timelines, audit code changes, and trace bug origins.',
    tags: ['git log', 'git show', 'git diff'],
    tagType: 'Commands',
    difficulty: 'Beginner',
    locked: true,
  },
  {
    id: 3,
    level: '03',
    title: 'Branching Paths',
    description: 'Isolate features cleanly, switch contexts safely, and merge completed work.',
    tags: ['git branch', 'git switch', 'git merge'],
    tagType: 'Commands',
    difficulty: 'Beginner',
    locked: true,
  },
  {
    id: 4,
    level: '04',
    title: 'Remote Network',
    description: 'Synchronize local repositories with remote servers and collaborate across teams.',
    tags: ['git clone', 'git push', 'git pull', 'git fetch'],
    tagType: 'Commands',
    difficulty: 'Intermediate',
    locked: true,
  },
  {
    id: 5,
    level: '05',
    title: 'Conflict Zone',
    description: 'Stash work in progress, rewrite clean commit histories, and resolve merge conflicts.',
    tags: ['git stash', 'git rebase', 'merge conflicts'],
    tagType: 'Commands',
    difficulty: 'Intermediate',
    locked: true,
  },
  {
    id: 6,
    level: '06',
    title: 'GitHub Headquarters',
    description: 'Navigate open-source collaboration workflows from forks to peer code reviews.',
    tags: ['Forks', 'Pull Requests', 'Issues', 'Code Reviews'],
    tagType: 'Topics',
    difficulty: 'Intermediate',
    locked: true,
  },
  {
    id: 7,
    level: '07',
    title: 'Advanced Operations',
    description: 'Recover lost commits, undo production mistakes safely, and cherry-pick hotfixes.',
    tags: ['git reset', 'git revert', 'git cherry-pick', 'git reflog'],
    tagType: 'Commands',
    difficulty: 'Advanced',
    locked: true,
  },
  {
    id: 8,
    level: '08',
    title: 'Final Mission',
    description: 'Ship a production release end-to-end under realistic team collaboration constraints.',
    tags: ['Complete developer workflow'],
    tagType: 'Topics',
    difficulty: 'Expert',
    locked: true,
  },
];

export const HOW_IT_WORKS_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Enter the Mission',
    description: 'Read a story-driven developer challenge.',
    iconName: 'book',
  },
  {
    number: '02',
    title: 'Execute Commands',
    description: 'Type Git commands in the simulated terminal.',
    iconName: 'terminal',
  },
  {
    number: '03',
    title: 'Solve the Challenge',
    description: 'Complete mission objectives.',
    iconName: 'check',
  },
  {
    number: '04',
    title: 'Earn XP & Level Up',
    description: 'Unlock new missions and master Git.',
    iconName: 'trophy',
  },
];

export type GitCommandCategory =
  | 'Git Basics'
  | 'Branching'
  | 'Merging'
  | 'Remote Repositories'
  | 'GitHub Pull Requests'
  | 'Stashing'
  | 'Reset and Undo'
  | 'Rebasing'
  | 'Tags'
  | 'Git Configuration'
  | 'Advanced Git';

export interface GitCommandEntry {
  id: string;
  category: GitCommandCategory;
  name: string;
  syntax: string;
  explanation: string;
  example: string;
  whenToUse: string;
  note?: string;
  isWarning?: boolean;
}

export interface GitWorkflowGuide {
  id: string;
  code: string;
  title: string;
  summary: string;
  steps: ReadonlyArray<{
    label: string;
    command: string;
  }>;
}

export const GIT_COMMAND_CATEGORIES: readonly GitCommandCategory[] = [
  'Git Basics',
  'Branching',
  'Merging',
  'Remote Repositories',
  'GitHub Pull Requests',
  'Stashing',
  'Reset and Undo',
  'Rebasing',
  'Tags',
  'Git Configuration',
  'Advanced Git',
];

export const GIT_COMMANDS: readonly GitCommandEntry[] = [
  // 1. Git Basics
  {
    id: 'git-init',
    category: 'Git Basics',
    name: 'git init',
    syntax: 'git init [directory]',
    explanation:
      'Creates a brand new empty Git repository by adding a hidden .git tracking folder.',
    example: 'git init',
    whenToUse: 'Run once when starting version control inside a new local project folder.',
    note: 'Safe to re-run inside an existing repo; it will not overwrite committed history.',
  },
  {
    id: 'git-clone',
    category: 'Git Basics',
    name: 'git clone',
    syntax: 'git clone <repository-url> [folder]',
    explanation:
      'Downloads a full copy of a remote repository, including its commit history and branches.',
    example: 'git clone https://github.com/gitquest/starter-repo.git',
    whenToUse: 'When joining an existing project hosted on GitHub or copying a remote repo locally.',
    note: 'Automatically configures the remote repository as "origin".',
  },
  {
    id: 'git-status',
    category: 'Git Basics',
    name: 'git status',
    syntax: 'git status',
    explanation:
      'Shows your active branch, staged files ready to commit, modified files, and untracked files.',
    example: 'git status',
    whenToUse: 'Run frequently before staging or committing so you always know what Git sees.',
  },
  {
    id: 'git-add',
    category: 'Git Basics',
    name: 'git add',
    syntax: 'git add <file> | git add .',
    explanation:
      'Moves new or modified files from your working directory into the staging area for the next commit.',
    example: 'git add README.md',
    whenToUse: 'Before running git commit to choose exactly which changes belong in the next snapshot.',
    note: 'Use "git add <file>" for targeted commits or "git add ." to stage all changes in the directory.',
  },
  {
    id: 'git-commit',
    category: 'Git Basics',
    name: 'git commit',
    syntax: 'git commit -m "<message>"',
    explanation:
      'Saves a permanent snapshot of everything currently in the staging area to repository history.',
    example: 'git commit -m "Add user authentication"',
    whenToUse: 'After staging logical, complete units of work with git add.',
    note: 'Write clear, imperative commit messages describing why or what changed.',
  },
  {
    id: 'git-log',
    category: 'Git Basics',
    name: 'git log',
    syntax: 'git log [--oneline]',
    explanation:
      'Displays the commit history of the current branch in reverse chronological order.',
    example: 'git log --oneline',
    whenToUse: 'To inspect past commits, find commit hashes, or verify branch merges.',
  },
  {
    id: 'git-diff',
    category: 'Git Basics',
    name: 'git diff',
    syntax: 'git diff [--staged]',
    explanation:
      'Shows exact line-by-line changes that have not yet been staged (or staged changes with --staged).',
    example: 'git diff',
    whenToUse: 'Before staging or committing to double-check your edits and catch debug code.',
  },
  {
    id: 'git-show',
    category: 'Git Basics',
    name: 'git show',
    syntax: 'git show <commit-id>',
    explanation:
      'Displays the metadata and full diff introduced by a specific commit.',
    example: 'git show a4f9c21',
    whenToUse: 'When inspecting what a particular past commit changed.',
  },

  // 2. Branching
  {
    id: 'git-branch',
    category: 'Branching',
    name: 'git branch',
    syntax: 'git branch [branch-name]',
    explanation:
      'Lists all local branches (marking the current one with *) or creates a new branch without switching to it.',
    example: 'git branch feature/login',
    whenToUse: 'To inspect existing branches or create a new branch pointer at your current commit.',
  },
  {
    id: 'git-checkout',
    category: 'Branching',
    name: 'git checkout',
    syntax: 'git checkout <branch-name>',
    explanation:
      'Switches your active HEAD and working directory files to another existing branch.',
    example: 'git checkout feature/login',
    whenToUse: 'To move between existing branches; in newer Git versions, git switch is preferred for clarity.',
    note: 'Commit or stash local changes first if they conflict with the target branch.',
  },
  {
    id: 'git-switch',
    category: 'Branching',
    name: 'git switch',
    syntax: 'git switch <branch-name>',
    explanation:
      'Modern, dedicated command introduced in Git 2.23 specifically for switching branches cleanly.',
    example: 'git switch main',
    whenToUse: 'Whenever moving between branches without risking file checkout confusion.',
  },
  {
    id: 'git-checkout-b',
    category: 'Branching',
    name: 'git checkout -b',
    syntax: 'git checkout -b <new-branch>',
    explanation:
      'Creates a new branch and immediately switches to it in a single command.',
    example: 'git checkout -b feature/dashboard',
    whenToUse: 'When starting a new feature or bug fix from your current branch.',
  },
  {
    id: 'git-switch-c',
    category: 'Branching',
    name: 'git switch -c',
    syntax: 'git switch -c <new-branch>',
    explanation:
      'Modern equivalent of "git checkout -b" that creates a new branch and switches to it.',
    example: 'git switch -c feature/search',
    whenToUse: 'Preferred modern shortcut to create and switch to a feature branch.',
  },
  {
    id: 'git-branch-d',
    category: 'Branching',
    name: 'git branch -d',
    syntax: 'git branch -d <branch-name>',
    explanation:
      'Safely deletes a local branch only if its commits have already been merged.',
    example: 'git branch -d feature/login',
    whenToUse: 'To clean up old local feature branches after merging a pull request.',
    note: 'Git blocks deletion if unmerged work would be lost.',
  },
  {
    id: 'git-branch-D',
    category: 'Branching',
    name: 'git branch -D',
    syntax: 'git branch -D <branch-name>',
    explanation:
      'Force-deletes a local branch immediately even if it contains unmerged commits.',
    example: 'git branch -D experiment/old-ui',
    whenToUse: 'Only when permanently discarding an abandoned experimental branch.',
    note: 'Warning: Unmerged commits on a force-deleted branch can be hard to recover (only via reflog temporarily).',
    isWarning: true,
  },

  // 3. Merging
  {
    id: 'git-merge',
    category: 'Merging',
    name: 'git merge',
    syntax: 'git merge <branch-name>',
    explanation:
      'Combines commits from the specified branch into your currently checked-out branch.',
    example: 'git merge feature/profile',
    whenToUse: 'When integrating a completed feature branch back into main.',
    note: 'Performs a fast-forward if main has not diverged, or creates a merge commit if both branches evolved.',
  },
  {
    id: 'git-merge-abort',
    category: 'Merging',
    name: 'git merge --abort',
    syntax: 'git merge --abort',
    explanation:
      'Cancels an in-progress conflicted merge and restores the working tree to its pre-merge state.',
    example: 'git merge --abort',
    whenToUse: 'When a merge produces unexpected conflicts and you want to safely step back.',
  },
  {
    id: 'git-merge-continue',
    category: 'Merging',
    name: 'git merge --continue',
    syntax: 'git merge --continue',
    explanation:
      'Finishes creating the merge commit after you have resolved and staged all conflicted files.',
    example: 'git merge --continue',
    whenToUse: 'After fixing conflicts and running git add on resolved files (equivalent to running git commit).',
  },
  {
    id: 'merge-conflict-workflow',
    category: 'Merging',
    name: 'Merge conflict resolution workflow',
    syntax: 'Edit file -> remove markers -> git add <file> -> git commit',
    explanation:
      'When two branches edit the same lines, Git inserts <<<<<<<, =======, and >>>>>>> markers so you can choose the final code.',
    example: 'git add src/app.js && git commit -m "Resolve header merge conflict"',
    whenToUse: 'Whenever git merge reports CONFLICT (content) in one or more files.',
    note: 'Conflict markers must be completely removed before staging with git add.',
  },

  // 4. Remote Repositories
  {
    id: 'git-remote',
    category: 'Remote Repositories',
    name: 'git remote',
    syntax: 'git remote',
    explanation:
      'Lists the short names of configured remote repositories (usually "origin").',
    example: 'git remote',
    whenToUse: 'To quickly check which remote aliases exist in your local repository.',
  },
  {
    id: 'git-remote-add',
    category: 'Remote Repositories',
    name: 'git remote add',
    syntax: 'git remote add <name> <url>',
    explanation:
      'Connects your local Git repository to a remote server URL under a memorable name.',
    example: 'git remote add origin https://github.com/gitquest/student-project.git',
    whenToUse: 'After initializing a local repo with git init when linking it to a new GitHub repo.',
  },
  {
    id: 'git-remote-v',
    category: 'Remote Repositories',
    name: 'git remote -v',
    syntax: 'git remote -v',
    explanation:
      'Displays all configured remotes alongside their full fetch and push URLs.',
    example: 'git remote -v',
    whenToUse: 'To verify your local repo points to the right GitHub URL before pushing.',
  },
  {
    id: 'git-fetch',
    category: 'Remote Repositories',
    name: 'git fetch',
    syntax: 'git fetch [remote]',
    explanation:
      'Downloads new commits and branch pointers from the remote without changing your local branches or files.',
    example: 'git fetch origin',
    whenToUse: 'When you want to safely inspect what teammates pushed before merging into your work.',
    note: 'Updates remote tracking branches like origin/main without modifying your working tree.',
  },
  {
    id: 'git-pull',
    category: 'Remote Repositories',
    name: 'git pull',
    syntax: 'git pull [remote] [branch]',
    explanation:
      'Fetches remote updates and immediately merges them into your current local branch.',
    example: 'git pull origin main',
    whenToUse: 'To bring your local branch up to date with teammates or merged GitHub PRs.',
  },
  {
    id: 'git-push',
    category: 'Remote Repositories',
    name: 'git push',
    syntax: 'git push [remote] [branch]',
    explanation:
      'Uploads your local branch commits to the remote repository.',
    example: 'git push',
    whenToUse: 'Once your upstream tracking branch is already set and you want to publish new commits.',
    note: 'Rejected if the remote branch contains commits you have not pulled yet.',
  },
  {
    id: 'git-push-u',
    category: 'Remote Repositories',
    name: 'git push -u origin main',
    syntax: 'git push -u <remote> <branch>',
    explanation:
      'Pushes a branch to the remote and sets the upstream tracking link (-u) for future push/pull commands.',
    example: 'git push -u origin main',
    whenToUse: 'The very first time you push a newly created local branch.',
  },
  {
    id: 'git-push-branch',
    category: 'Remote Repositories',
    name: 'git push origin branch-name',
    syntax: 'git push origin <branch-name>',
    explanation:
      'Pushes a specific named feature branch directly to the origin remote.',
    example: 'git push origin feature/dashboard',
    whenToUse: 'When sharing a feature branch on GitHub so you can open a Pull Request.',
  },

  // 5. GitHub Pull Requests
  {
    id: 'pr-create-branch',
    category: 'GitHub Pull Requests',
    name: 'Creating a feature branch',
    syntax: 'git checkout -b feature/<name>',
    explanation:
      'Isolates your new feature commits away from main so main always stays deployable.',
    example: 'git checkout -b feature/dashboard',
    whenToUse: 'At the start of every new task or issue in a collaborative repo.',
    note: 'Pull Requests are primarily managed in GitHub’s web UI rather than a built-in Git CLI command.',
  },
  {
    id: 'pr-push-branch',
    category: 'GitHub Pull Requests',
    name: 'Pushing a feature branch',
    syntax: 'git push -u origin feature/<name>',
    explanation:
      'Publishes your local feature branch to GitHub so teammates and CI checks can access it.',
    example: 'git push -u origin feature/dashboard',
    whenToUse: 'After committing your feature locally and before opening a Pull Request on GitHub.',
  },
  {
    id: 'pr-create',
    category: 'GitHub Pull Requests',
    name: 'Creating a Pull Request',
    syntax: 'GitHub UI: Pull requests -> New pull request',
    explanation:
      'Opens a formal proposal in GitHub’s web interface asking to merge your feature branch into main.',
    example: 'Base: main  <-  Compare: feature/dashboard',
    whenToUse: 'Once your feature branch is pushed and ready for teammate review.',
    note: 'Pull Requests are a GitHub platform feature, not a core Git CLI command.',
  },
  {
    id: 'pr-review-approve',
    category: 'GitHub Pull Requests',
    name: 'Reviewing and approving a PR',
    syntax: 'GitHub UI: Files changed -> Review changes -> Approve',
    explanation:
      'Teammates inspect your diff line-by-line, leave comments, and click Approve when code quality passes.',
    example: 'Review Status: Approved (1 approval)',
    whenToUse: 'Before merging to catch bugs, enforce conventions, and share context across the team.',
  },
  {
    id: 'pr-merge',
    category: 'GitHub Pull Requests',
    name: 'Merging a PR',
    syntax: 'GitHub UI: Merge pull request -> Confirm merge',
    explanation:
      'Combines the approved feature branch into the remote main branch directly on GitHub.',
    example: 'Merged pull request #1 into origin/main',
    whenToUse: 'After required code reviews and automated checks are green.',
  },
  {
    id: 'pr-sync-main',
    category: 'GitHub Pull Requests',
    name: 'Synchronizing local main after PR merge',
    syntax: 'git checkout main && git pull origin main',
    explanation:
      'Switches back to your local main branch and downloads the newly merged PR commit from GitHub.',
    example: 'git checkout main && git pull origin main',
    whenToUse: 'Immediately after merging a Pull Request on GitHub so your local main matches origin/main.',
  },

  // 6. Stashing
  {
    id: 'git-stash',
    category: 'Stashing',
    name: 'git stash',
    syntax: 'git stash [-u]',
    explanation:
      'Temporarily shelves staged and modified changes onto a stack and restores a clean working directory.',
    example: 'git stash',
    whenToUse: 'When you need to switch branches urgently without committing half-finished code.',
    note: 'Use -u to also include brand-new untracked files.',
  },
  {
    id: 'git-stash-list',
    category: 'Stashing',
    name: 'git stash list',
    syntax: 'git stash list',
    explanation:
      'Displays all saved entries on the stash stack along with their stack indexes (stash@{0}, stash@{1}...).',
    example: 'git stash list',
    whenToUse: 'To check what temporary work is saved in your stash stack.',
  },
  {
    id: 'git-stash-apply',
    category: 'Stashing',
    name: 'git stash apply',
    syntax: 'git stash apply [stash@{n}]',
    explanation:
      'Restores stashed changes to your working tree while KEEPING the entry inside the stash list.',
    example: 'git stash apply',
    whenToUse: 'When you want to reuse stashed changes on multiple branches or keep a backup copy.',
    note: 'Difference vs pop: apply keeps the stash entry; pop applies and removes it.',
  },
  {
    id: 'git-stash-pop',
    category: 'Stashing',
    name: 'git stash pop',
    syntax: 'git stash pop',
    explanation:
      'Applies the most recent stash (stash@{0}) back to your working tree and REMOVES it from the stack.',
    example: 'git stash pop',
    whenToUse: 'Standard way to resume unfinished work once you return to your feature branch.',
    note: 'Difference vs apply: pop deletes the stash entry after applying cleanly.',
  },
  {
    id: 'git-stash-drop',
    category: 'Stashing',
    name: 'git stash drop',
    syntax: 'git stash drop [stash@{n}]',
    explanation:
      'Deletes a single saved entry from the stash stack without applying it.',
    example: 'git stash drop stash@{0}',
    whenToUse: 'When you no longer need a specific stashed change.',
  },
  {
    id: 'git-stash-clear',
    category: 'Stashing',
    name: 'git stash clear',
    syntax: 'git stash clear',
    explanation:
      'Removes every single entry from the stash stack permanently.',
    example: 'git stash clear',
    whenToUse: 'Only when cleaning out all obsolete stashes.',
    note: 'Warning: Empties the entire stash stack; dropped stash entries cannot be easily recovered.',
    isWarning: true,
  },

  // 7. Reset and Undo
  {
    id: 'git-reset-soft',
    category: 'Reset and Undo',
    name: 'git reset --soft HEAD~1',
    syntax: 'git reset --soft HEAD~1',
    explanation:
      'Moves the branch pointer back one commit while keeping all changes STAGED in the index.',
    example: 'git reset --soft HEAD~1',
    whenToUse: 'To fix a commit message or combine the last commit with more staged edits.',
    note: 'Safe for uncommitted edits: preserves both staging area and working directory.',
  },
  {
    id: 'git-reset-mixed',
    category: 'Reset and Undo',
    name: 'git reset --mixed HEAD~1',
    syntax: 'git reset --mixed HEAD~1',
    explanation:
      'Default reset mode: moves HEAD back one commit, clears the staging area, and keeps edits in your working files.',
    example: 'git reset --mixed HEAD~1',
    whenToUse: 'When you want to re-select which files from the last commit should be staged.',
  },
  {
    id: 'git-reset-hard',
    category: 'Reset and Undo',
    name: 'git reset --hard HEAD~1',
    syntax: 'git reset --hard HEAD~1',
    explanation:
      'Moves HEAD back one commit AND resets both the staging area and working directory files to match that commit.',
    example: 'git reset --hard HEAD~1',
    whenToUse: 'Only when you are 100% sure you want to wipe the last commit and any local edits.',
    note: 'DANGER: Permanently discards uncommitted changes in tracked files. Never run on shared remote commits.',
    isWarning: true,
  },
  {
    id: 'git-revert',
    category: 'Reset and Undo',
    name: 'git revert',
    syntax: 'git revert <commit-id>',
    explanation:
      'Creates a brand new commit that applies the exact inverse of an earlier commit without rewriting history.',
    example: 'git revert a4f9c21',
    whenToUse: 'Safest way to undo a commit that has already been pushed to a shared branch like main.',
  },
  {
    id: 'git-restore',
    category: 'Reset and Undo',
    name: 'git restore',
    syntax: 'git restore <file>',
    explanation:
      'Discards unstaged local edits in a file, restoring it to the last committed or staged snapshot.',
    example: 'git restore src/app.js',
    whenToUse: 'When you experimented in a file and want to throw away those unstaged edits.',
    note: 'Warning: Overwrites uncommitted local edits in that file.',
    isWarning: true,
  },
  {
    id: 'git-restore-staged',
    category: 'Reset and Undo',
    name: 'git restore --staged',
    syntax: 'git restore --staged <file>',
    explanation:
      'Removes a file from the staging area while keeping your local modifications intact in the file.',
    example: 'git restore --staged README.md',
    whenToUse: 'When you accidentally ran git add on a file you are not ready to commit.',
  },

  // 8. Rebasing
  {
    id: 'git-rebase',
    category: 'Rebasing',
    name: 'git rebase',
    syntax: 'git rebase <base-branch>',
    explanation:
      'Replays your current branch commits one by one on top of another branch, producing a linear commit history.',
    example: 'git rebase main',
    whenToUse: 'To bring a private feature branch up to date with main without creating extra merge commits.',
    note: 'Unlike merge (which preserves two parent branches with a merge commit), rebase rewrites commit base pointers into a straight line. Never rebase shared public branches.',
    isWarning: true,
  },
  {
    id: 'git-rebase-main',
    category: 'Rebasing',
    name: 'git rebase main',
    syntax: 'git rebase main',
    explanation:
      'Moves your current feature branch commits onto the latest tip of main.',
    example: 'git rebase main',
    whenToUse: 'While checked out on a local feature branch after main received new updates.',
  },
  {
    id: 'git-rebase-continue',
    category: 'Rebasing',
    name: 'git rebase --continue',
    syntax: 'git rebase --continue',
    explanation:
      'Resumes replaying the remaining commits after you resolve and stage a rebase conflict.',
    example: 'git rebase --continue',
    whenToUse: 'After fixing conflict markers and running git add on the conflicted file during a rebase.',
  },
  {
    id: 'git-rebase-abort',
    category: 'Rebasing',
    name: 'git rebase --abort',
    syntax: 'git rebase --abort',
    explanation:
      'Cancels an in-progress rebase and restores your branch to its exact state before rebase started.',
    example: 'git rebase --abort',
    whenToUse: 'If a rebase runs into complex conflicts and you want to return safely to the original branch.',
  },

  // 9. Tags
  {
    id: 'git-tag',
    category: 'Tags',
    name: 'git tag',
    syntax: 'git tag [tag-name]',
    explanation:
      'Lists existing version tags or creates a lightweight tag pointing to the current commit.',
    example: 'git tag',
    whenToUse: 'To view release milestones or quickly mark a specific commit.',
  },
  {
    id: 'git-tag-a',
    category: 'Tags',
    name: 'git tag -a',
    syntax: 'git tag -a <version> -m "<message>"',
    explanation:
      'Creates an annotated tag storing tagger metadata, date, and a release message.',
    example: 'git tag -a v1.0.0 -m "Initial production release"',
    whenToUse: 'Recommended way to mark official software releases (e.g., v1.0.0).',
  },
  {
    id: 'git-tag-d',
    category: 'Tags',
    name: 'git tag -d',
    syntax: 'git tag -d <tag-name>',
    explanation:
      'Deletes a tag from your local repository.',
    example: 'git tag -d v1.0.0-beta',
    whenToUse: 'When removing an accidental or outdated local release tag.',
  },
  {
    id: 'git-push-tags',
    category: 'Tags',
    name: 'git push origin --tags',
    syntax: 'git push origin --tags',
    explanation:
      'Uploads all local tags to the remote repository (standard git push does not push tags automatically).',
    example: 'git push origin --tags',
    whenToUse: 'After creating release tags locally so GitHub Releases and teammates receive them.',
  },

  // 10. Git Configuration
  {
    id: 'git-config-name',
    category: 'Git Configuration',
    name: 'git config --global user.name',
    syntax: 'git config --global user.name "<Your Name>"',
    explanation:
      'Sets the author name attached to every commit you create across all repositories on your machine.',
    example: 'git config --global user.name "Alex Developer"',
    whenToUse: 'First-time Git setup before making your first local commit.',
  },
  {
    id: 'git-config-email',
    category: 'Git Configuration',
    name: 'git config --global user.email',
    syntax: 'git config --global user.email "<you@example.com>"',
    explanation:
      'Sets the author email attached to commits so GitHub links your commits to your account.',
    example: 'git config --global user.email "alex@example.com"',
    whenToUse: 'First-time setup; match your GitHub account email for contribution attribution.',
  },
  {
    id: 'git-config-list',
    category: 'Git Configuration',
    name: 'git config --list',
    syntax: 'git config --list',
    explanation:
      'Prints all active local and global Git configuration settings.',
    example: 'git config --list',
    whenToUse: 'To verify your configured user.name, user.email, default branch, or aliases.',
  },

  // 11. Advanced Git
  {
    id: 'git-cherry-pick',
    category: 'Advanced Git',
    name: 'git cherry-pick',
    syntax: 'git cherry-pick <commit-id>',
    explanation:
      'Copies a single specific commit from another branch and applies it as a new commit on your current branch.',
    example: 'git cherry-pick c924000',
    whenToUse: 'When you need one urgent bug fix commit on main without merging the entire feature branch.',
  },
  {
    id: 'git-reflog',
    category: 'Advanced Git',
    name: 'git reflog',
    syntax: 'git reflog',
    explanation:
      'Shows a local log of every movement of HEAD—even after resets, rebases, or branch deletions.',
    example: 'git reflog',
    whenToUse: 'Your emergency safety net to find and recover "lost" commits after a bad reset or rebase.',
  },
  {
    id: 'git-blame',
    category: 'Advanced Git',
    name: 'git blame',
    syntax: 'git blame <file>',
    explanation:
      'Annotates every line in a file with the commit hash, author, and timestamp that last modified it.',
    example: 'git blame src/app.js',
    whenToUse: 'To understand why a specific line of code exists and inspect the commit context behind it.',
  },
  {
    id: 'git-bisect',
    category: 'Advanced Git',
    name: 'git bisect',
    syntax: 'git bisect start | bad | good <commit>',
    explanation:
      'Uses binary search across commit history to pinpoint the exact commit that introduced a bug.',
    example: 'git bisect start && git bisect bad && git bisect good v1.0.0',
    whenToUse: 'When a bug exists in a large history and you want to find the culprit in O(log n) steps.',
  },
  {
    id: 'git-clean-n',
    category: 'Advanced Git',
    name: 'git clean -n',
    syntax: 'git clean -n',
    explanation:
      'Performs a safe dry-run showing which untracked files would be deleted without removing anything.',
    example: 'git clean -n',
    whenToUse: 'Always run -n before -f to preview what untracked files will be removed.',
  },
  {
    id: 'git-clean-f',
    category: 'Advanced Git',
    name: 'git clean -f',
    syntax: 'git clean -f',
    explanation:
      'Permanently deletes all untracked files from your working directory.',
    example: 'git clean -f',
    whenToUse: 'Only after checking git clean -n when clearing generated build artifacts or temp files.',
    note: 'DANGER: Permanently deletes untracked files (they are not in Git history and cannot be recovered with Git).',
    isWarning: true,
  },
];

export const GIT_WORKFLOW_CHEATSHEETS: readonly GitWorkflowGuide[] = [
  {
    id: 'workflow-a',
    code: 'Workflow A',
    title: 'Start a new project',
    summary: 'Initialize version control, stage initial files, and save your first snapshot.',
    steps: [
      { label: 'Initialize repository', command: 'git init' },
      { label: 'Stage files', command: 'git add .' },
      { label: 'Create initial commit', command: 'git commit -m "Initial commit"' },
    ],
  },
  {
    id: 'workflow-b',
    code: 'Workflow B',
    title: 'Work on a feature',
    summary: 'Isolate changes on a dedicated branch and share it with origin.',
    steps: [
      { label: 'Create feature branch', command: 'git checkout -b feature/login' },
      { label: 'Make changes & stage', command: 'git add .' },
      { label: 'Commit work', command: 'git commit -m "Add login feature"' },
      { label: 'Push branch to remote', command: 'git push -u origin feature/login' },
    ],
  },
  {
    id: 'workflow-c',
    code: 'Workflow C',
    title: 'Merge a feature',
    summary: 'Integrate a completed branch into main and resolve conflicts if needed.',
    steps: [
      { label: 'Switch to main', command: 'git checkout main' },
      { label: 'Merge feature branch', command: 'git merge feature/profile' },
      { label: 'If conflict: edit markers, stage & commit', command: 'git add . && git commit -m "Resolve merge conflict"' },
    ],
  },
  {
    id: 'workflow-d',
    code: 'Workflow D',
    title: 'GitHub Pull Request',
    summary: 'Collaborate through code review on GitHub and sync local main afterward.',
    steps: [
      { label: 'Create feature branch', command: 'git checkout -b feature/dashboard' },
      { label: 'Commit changes', command: 'git add . && git commit -m "Add dashboard"' },
      { label: 'Push branch', command: 'git push -u origin feature/dashboard' },
      { label: 'Create, review & merge PR on GitHub', command: 'GitHub UI -> New PR -> Approve -> Merge' },
      { label: 'Pull merged changes into local main', command: 'git checkout main && git pull origin main' },
    ],
  },
  {
    id: 'workflow-e',
    code: 'Workflow E',
    title: 'Undo mistakes safely',
    summary: 'Pick the right undo command depending on whether changes are staged, local, or pushed.',
    steps: [
      { label: 'Unstage an accidentally added file', command: 'git restore --staged <file>' },
      { label: 'Discard unstaged edits in a file', command: 'git restore <file>' },
      { label: 'Redo last local commit keeping edits staged', command: 'git reset --soft HEAD~1' },
      { label: 'Safely undo an already-pushed commit', command: 'git revert <commit-id>' },
      { label: 'Recover lost commits after reset/rebase', command: 'git reflog' },
    ],
  },
];

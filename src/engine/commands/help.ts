import type { CommandResult, VirtualRepository } from '../types';

export function executeHelp(repo: VirtualRepository): CommandResult {
  return {
    repository: repo,
    success: true,
    executedCommand: 'help',
    lines: [
      { text: 'Available GitQuest simulated commands:', tone: 'cyan' },
      { text: '  git init                     Initialize a new Git repository', tone: 'default' },
      { text: '  git status                   Show working tree and staging status', tone: 'default' },
      { text: '  git add <file> | .           Stage specific files or all changes', tone: 'default' },
      { text: '  git commit -m "<msg>"        Commit staged changes with a message', tone: 'default' },
      { text: '  git log                      Show commit history for current branch', tone: 'default' },
      { text: '  git branch [name]            List branches or create a new branch', tone: 'default' },
      { text: '  git checkout [-b] <branch>   Switch or create & switch branches', tone: 'default' },
      { text: '  git merge <branch> [--abort] Merge a branch into current branch', tone: 'default' },
      { text: '  git remote [-v|add|remove]   Manage simulated remote repositories', tone: 'default' },
      { text: '  git push [-u] [remote] [br]  Push branch commits to remote', tone: 'default' },
      { text: '  git fetch [remote]           Fetch remote branches without merging', tone: 'default' },
      { text: '  git pull [remote] [branch]   Fetch and integrate remote updates', tone: 'default' },
      { text: '  git stash [list|pop|apply|drop] Temporarily save or restore work', tone: 'default' },
      { text: '  git reset [--soft|--mixed|--hard] HEAD~N  Reset branch pointer', tone: 'default' },
      { text: '  git rebase <branch> [--continue|--abort]  Reapply commits onto branch', tone: 'default' },
      { text: '  touch <file>                 Create a virtual file in the workspace', tone: 'default' },
      { text: '  help                         Display this command reference', tone: 'default' },
    ],
  };
}

import { describe, expect, it } from 'vitest';
import { filterGitCommands } from '../../components/commands/GitCommandHub';
import {
  GIT_COMMAND_CATEGORIES,
  GIT_COMMANDS,
  GIT_WORKFLOW_CHEATSHEETS,
} from '../gitCommands';

describe('Git Command Library & Workflow Cheat Sheets', () => {
  it('includes all 11 categories and all 5 workflow cheat sheets', () => {
    expect(GIT_COMMAND_CATEGORIES).toHaveLength(11);
    for (const category of GIT_COMMAND_CATEGORIES) {
      const items = GIT_COMMANDS.filter((c) => c.category === category);
      expect(items.length).toBeGreaterThanOrEqual(3);
    }

    expect(GIT_WORKFLOW_CHEATSHEETS).toHaveLength(5);
    expect(GIT_WORKFLOW_CHEATSHEETS.map((w) => w.code)).toEqual([
      'Workflow A',
      'Workflow B',
      'Workflow C',
      'Workflow D',
      'Workflow E',
    ]);
  });

  it('includes required explanations and safety warnings across commands', () => {
    const resetHard = GIT_COMMANDS.find((c) => c.id === 'git-reset-hard');
    expect(resetHard?.isWarning).toBe(true);
    expect(resetHard?.note?.toLowerCase()).toContain('permanently discards');

    const stashApply = GIT_COMMANDS.find((c) => c.id === 'git-stash-apply');
    const stashPop = GIT_COMMANDS.find((c) => c.id === 'git-stash-pop');
    expect(stashApply?.note?.toLowerCase()).toContain('keeps');
    expect(stashPop?.note?.toLowerCase()).toContain('deletes');

    const prCreate = GIT_COMMANDS.find((c) => c.id === 'pr-create');
    expect(prCreate?.note?.toLowerCase()).toContain('github');

    const rebase = GIT_COMMANDS.find((c) => c.id === 'git-rebase');
    expect(rebase?.note?.toLowerCase()).toContain('merge');
  });

  it('filters commands accurately by search query and category', () => {
    const all = filterGitCommands(GIT_COMMANDS, '', 'All');
    expect(all).toHaveLength(GIT_COMMANDS.length);

    const stashingOnly = filterGitCommands(GIT_COMMANDS, '', 'Stashing');
    expect(stashingOnly).toHaveLength(6);
    expect(stashingOnly.every((c) => c.category === 'Stashing')).toBe(true);

    const rebaseSearch = filterGitCommands(GIT_COMMANDS, 'rebase', 'All');
    expect(rebaseSearch.some((c) => c.name === 'git rebase --abort')).toBe(true);
    expect(rebaseSearch.some((c) => c.name === 'git rebase --continue')).toBe(true);

    const combinedFilter = filterGitCommands(GIT_COMMANDS, 'reflog', 'Advanced Git');
    expect(combinedFilter).toHaveLength(1);
    expect(combinedFilter[0].name).toBe('git reflog');

    const noMatch = filterGitCommands(GIT_COMMANDS, 'nonexistent-xyz', 'All');
    expect(noMatch).toHaveLength(0);
  });
});

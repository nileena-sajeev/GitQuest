import { parseCommand } from './parser';
import { executeInit } from './commands/init';
import { executeStatus } from './commands/status';
import { executeAdd } from './commands/add';
import { executeCommit } from './commands/commit';
import { executeLog } from './commands/log';
import { executeBranch } from './commands/branch';
import { executeCheckout } from './commands/checkout';
import { executeMerge } from './commands/merge';
import { executeRemote } from './commands/remote';
import { executePush } from './commands/push';
import { executeFetch } from './commands/fetch';
import { executePull } from './commands/pull';
import { executeStash } from './commands/stash';
import { executeReset } from './commands/reset';
import { executeRebase } from './commands/rebase';
import { executeTouch } from './commands/touch';
import { executeHelp } from './commands/help';
import type { CommandResult, VirtualRepository } from './types';

export const UNKNOWN_COMMAND_MESSAGE =
  "Command not recognized. Type 'help' to see available commands.";

export function dispatchCommand(
  repo: VirtualRepository,
  rawInput: string
): CommandResult {
  const parsed = parseCommand(rawInput);

  if (parsed.error) {
    return {
      repository: repo,
      success: false,
      lines: [{ text: parsed.error, tone: 'error' }],
    };
  }

  if (!parsed.program) {
    return {
      repository: repo,
      success: true,
      lines: [],
    };
  }

  if (parsed.program === 'help' && parsed.args.length === 0) {
    return executeHelp(repo);
  }

  if (parsed.program === 'touch') {
    return executeTouch(repo, parsed.args);
  }

  if (parsed.program === 'git') {
    switch (parsed.subcommand) {
      case 'init':
        return executeInit(repo);
      case 'status':
        return executeStatus(repo);
      case 'add':
        return executeAdd(repo, parsed.args);
      case 'commit':
        return executeCommit(repo, parsed.args);
      case 'log':
        return executeLog(repo);
      case 'branch':
        return executeBranch(repo, parsed.args);
      case 'checkout':
        return executeCheckout(repo, parsed.args);
      case 'merge':
        return executeMerge(repo, parsed.args);
      case 'remote':
        return executeRemote(repo, parsed.args);
      case 'push':
        return executePush(repo, parsed.args);
      case 'fetch':
        return executeFetch(repo, parsed.args);
      case 'pull':
        return executePull(repo, parsed.args);
      case 'stash':
        return executeStash(repo, parsed.args);
      case 'reset':
        return executeReset(repo, parsed.args);
      case 'rebase':
        return executeRebase(repo, parsed.args);
      default:
        return {
          repository: repo,
          success: false,
          lines: [{ text: UNKNOWN_COMMAND_MESSAGE, tone: 'error' }],
        };
    }
  }

  return {
    repository: repo,
    success: false,
    lines: [{ text: UNKNOWN_COMMAND_MESSAGE, tone: 'error' }],
  };
}

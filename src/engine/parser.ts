import type { ParsedCommand } from './types';

/**
 * Safely tokenizes a command string, preserving single- and double-quoted segments.
 * Does not execute or interpret shell expansions.
 */
export function tokenizeCommand(input: string): { tokens: string[]; error?: string } {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let hasToken = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (quote) {
      if (ch === '\\' && quote === '"' && i + 1 < input.length) {
        current += input[i + 1];
        i++;
        continue;
      }
      if (ch === quote) {
        quote = null;
        hasToken = true;
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
      continue;
    }

    if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
      continue;
    }

    current += ch;
    hasToken = true;
  }

  if (quote !== null) {
    return { tokens: [], error: 'Syntax error: unclosed quote in command.' };
  }

  if (hasToken) {
    tokens.push(current);
  }

  return { tokens };
}

export function parseCommand(rawInput: string): ParsedCommand {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      raw: rawInput,
      program: '',
      subcommand: null,
      args: [],
    };
  }

  const { tokens, error } = tokenizeCommand(trimmed);
  if (error) {
    return {
      raw: rawInput,
      program: '',
      subcommand: null,
      args: [],
      error,
    };
  }

  const program = tokens[0]?.toLowerCase() ?? '';
  if (program === 'git') {
    const subcommand = tokens[1]?.toLowerCase() ?? null;
    return {
      raw: rawInput,
      program,
      subcommand,
      args: tokens.slice(2),
    };
  }

  return {
    raw: rawInput,
    program,
    subcommand: null,
    args: tokens.slice(1),
  };
}

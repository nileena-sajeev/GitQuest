import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  GIT_COMMAND_CATEGORIES,
  GIT_COMMANDS,
  type GitCommandCategory,
  type GitCommandEntry,
} from '../../data/gitCommands';
import { CommandCard } from './CommandCard';
import { WorkflowCheatSheets } from './WorkflowCheatSheets';

export type CategoryFilterValue = 'All' | GitCommandCategory;

export function filterGitCommands(
  commands: readonly GitCommandEntry[],
  searchQuery: string,
  category: CategoryFilterValue
): GitCommandEntry[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return commands.filter((cmd) => {
    if (category !== 'All' && cmd.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    return (
      cmd.name.toLowerCase().includes(normalizedQuery) ||
      cmd.syntax.toLowerCase().includes(normalizedQuery) ||
      cmd.explanation.toLowerCase().includes(normalizedQuery) ||
      cmd.example.toLowerCase().includes(normalizedQuery) ||
      cmd.whenToUse.toLowerCase().includes(normalizedQuery) ||
      cmd.category.toLowerCase().includes(normalizedQuery)
    );
  });
}

interface GitCommandHubProps {
  mode?: 'preview' | 'full';
}

const PREVIEW_INITIAL_LIMIT = 6;

export function GitCommandHub({ mode = 'preview' }: GitCommandHubProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilterValue>('All');
  const [showAllInPreview, setShowAllInPreview] = useState(false);

  const filteredCommands = useMemo(
    () => filterGitCommands(GIT_COMMANDS, searchQuery, selectedCategory),
    [searchQuery, selectedCategory]
  );

  const isFiltered = searchQuery.trim().length > 0 || selectedCategory !== 'All';
  const shouldTruncate =
    mode === 'preview' &&
    !isFiltered &&
    !showAllInPreview &&
    filteredCommands.length > PREVIEW_INITIAL_LIMIT;

  const displayedCommands = shouldTruncate
    ? filteredCommands.slice(0, PREVIEW_INITIAL_LIMIT)
    : filteredCommands;

  return (
    <section
      id="git-command-library"
      aria-labelledby="git-command-library-heading"
      className="border-b border-[#263244]/80 bg-[#111827] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Command Reference</span>
            </div>
            <h2
              id="git-command-library-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
            >
              Git Command Library
            </h2>
            <p className="mt-2 text-base text-[#94A3B8]">
              Everything you need to master Git, in one place.
            </p>
          </div>

          {mode === 'preview' && (
            <Link
              to="/commands"
              className="inline-flex items-center gap-2 self-start rounded-lg border border-[#06B6D4]/40 bg-[#151D2E] px-4 py-2 font-mono text-xs font-semibold text-[#06B6D4] transition-colors hover:border-[#22C55E]/60 hover:text-[#22C55E] md:self-auto"
            >
              <span>Full Command Library ({GIT_COMMANDS.length})</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {/* Search & Category Filters */}
        <div className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                aria-hidden="true"
              />
              <label htmlFor="git-command-search" className="sr-only">
                Search Git commands
              </label>
              <input
                id="git-command-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search commands (e.g. rebase, stash, reset, merge)..."
                className="w-full rounded-xl border border-[#263244] bg-[#0B1120] py-2.5 pr-10 pl-10 text-sm text-[#F9FAFB] placeholder-[#94A3B8]/60 focus:border-[#06B6D4] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear command search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:text-[#F9FAFB] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="font-mono text-xs text-[#94A3B8]">
              Showing <span className="text-[#22C55E]">{displayedCommands.length}</span>{' '}
              of {filteredCommands.length} matching commands
            </p>
          </div>

          {/* Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter commands by category"
            className="flex flex-wrap gap-2"
          >
            {(['All', ...GIT_COMMAND_CATEGORIES] as const).map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#22C55E]/60 bg-[#22C55E]/15 text-[#22C55E]'
                      : 'border-[#263244] bg-[#151D2E] text-[#94A3B8] hover:border-[#06B6D4]/50 hover:text-[#F9FAFB]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Command Cards Grid */}
        {displayedCommands.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#263244] bg-[#151D2E] p-10 text-center">
            <p className="font-mono text-sm text-[#F9FAFB]">
              No commands matched &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-4 rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-4 py-2 font-mono text-xs font-semibold text-[#06B6D4] hover:bg-[#06B6D4]/20 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {displayedCommands.map((command) => (
              <CommandCard key={command.id} command={command} />
            ))}
          </div>
        )}

        {/* Expand / Collapse in Preview Mode */}
        {mode === 'preview' && !isFiltered && filteredCommands.length > PREVIEW_INITIAL_LIMIT && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowAllInPreview((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#263244] bg-[#151D2E] px-5 py-2.5 font-mono text-xs font-semibold text-[#F9FAFB] transition-colors hover:border-[#22C55E]/50 hover:text-[#22C55E] cursor-pointer"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  showAllInPreview ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {showAllInPreview
                ? 'Collapse Command Preview'
                : `Show All ${filteredCommands.length} Commands`}
            </button>

            <Link
              to="/commands"
              className="inline-flex items-center gap-2 rounded-lg bg-[#22C55E] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A]"
            >
              <span>Open Dedicated Reference Page</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Quick Workflow Cheat Sheets */}
        <WorkflowCheatSheets />
      </div>
    </section>
  );
}

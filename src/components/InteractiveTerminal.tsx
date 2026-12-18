import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { RotateCcw, Terminal as TerminalIcon } from 'lucide-react';

interface TerminalEntry {
  id: number;
  command?: string;
  lines: Array<{
    text: string;
    tone?: 'default' | 'green' | 'cyan' | 'muted' | 'error';
  }>;
}

const SUPPORTED_COMMANDS = [
  'help',
  'git status',
  'git log',
  'git branch',
  'git init',
] as const;

const INITIAL_HISTORY: TerminalEntry[] = [
  {
    id: 1,
    lines: [
      {
        text: 'Welcome to the GitQuest Sandbox Preview (isolated simulation mode).',
        tone: 'cyan',
      },
      {
        text: "Type 'help' and press Enter to view supported preview commands.",
        tone: 'muted',
      },
    ],
  },
];

function evaluatePreviewCommand(rawInput: string): TerminalEntry['lines'] {
  const normalized = rawInput.trim().replace(/\s+/g, ' ').toLowerCase();

  switch (normalized) {
    case 'help':
      return [
        { text: 'Available preview commands:', tone: 'cyan' },
        { text: '  help        List supported sandbox commands', tone: 'default' },
        { text: '  git init    Initialize a simulated Git repository', tone: 'default' },
        { text: '  git status  Inspect working tree and staged changes', tone: 'default' },
        { text: '  git branch  List local branches and active HEAD', tone: 'default' },
        { text: '  git log     Show recent simulated commit history', tone: 'default' },
      ];

    case 'git init':
      return [
        {
          text: 'Initialized empty Git repository in /home/rookie/gitquest-lab/.git/',
          tone: 'green',
        },
        {
          text: "Hint: Try running 'git status' next to inspect your branch.",
          tone: 'muted',
        },
      ];

    case 'git status':
      return [
        { text: 'On branch main', tone: 'cyan' },
        { text: "Your branch is up to date with 'origin/main'.", tone: 'muted' },
        { text: 'Changes not staged for commit:', tone: 'default' },
        { text: '  modified:   src/mission-01.ts', tone: 'green' },
        { text: 'Untracked files:', tone: 'default' },
        { text: '  README.md', tone: 'error' },
      ];

    case 'git branch':
      return [
        { text: '* main', tone: 'green' },
        { text: '  quest/branching-paths', tone: 'default' },
        { text: '  quest/conflict-zone', tone: 'default' },
      ];

    case 'git log':
      return [
        { text: 'commit a4f9c21 (HEAD -> main)', tone: 'cyan' },
        { text: 'Author: rookie <rookie@gitquest.dev>', tone: 'muted' },
        { text: '    feat: complete Repository Foundations mission (+100 XP)', tone: 'default' },
        { text: 'commit 7e2d108', tone: 'cyan' },
        { text: 'Author: rookie <rookie@gitquest.dev>', tone: 'muted' },
        { text: '    chore: initialize first-repository workspace', tone: 'default' },
      ];

    default:
      return [
        {
          text: "Command not recognized. Type 'help' to see available commands.",
          tone: 'error',
        },
      ];
  }
}

const TONE_CLASS: Record<NonNullable<TerminalEntry['lines'][number]['tone']>, string> = {
  default: 'text-[#F9FAFB]',
  green: 'text-[#22C55E]',
  cyan: 'text-[#06B6D4]',
  muted: 'text-[#94A3B8]',
  error: 'text-[#F87171]',
};

export function InteractiveTerminal() {
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_HISTORY);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const nextIdRef = useRef(2);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputContainerRef = useRef<HTMLDivElement>(null);

  const scrollOutputToBottom = () => {
    requestAnimationFrame(() => {
      if (outputContainerRef.current) {
        outputContainerRef.current.scrollTop = outputContainerRef.current.scrollHeight;
      }
    });
  };

  const runCommand = (rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const entryId = nextIdRef.current++;
    const outputLines = evaluatePreviewCommand(trimmed);

    setEntries((prev) => [
      ...prev,
      {
        id: entryId,
        command: trimmed,
        lines: outputLines,
      },
    ]);
    setCommandHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);
    setInputValue('');
    scrollOutputToBottom();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(inputValue);
  };

  const handleClear = () => {
    setEntries([]);
    setInputValue('');
    setHistoryIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      if (commandHistory.length === 0) return;
      event.preventDefault();
      const nextIndex = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(nextIndex);
      setInputValue(commandHistory[nextIndex]);
    } else if (event.key === 'ArrowDown') {
      if (historyIndex === -1) return;
      event.preventDefault();
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setInputValue(nextIndex === -1 ? '' : commandHistory[nextIndex]);
    }
  };

  return (
    <section
      id="terminal-preview"
      aria-labelledby="terminal-preview-heading"
      className="border-b border-[#263244]/80 bg-[#0B1120] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
            <TerminalIcon className="h-4 w-4" aria-hidden="true" />
            <span>Interactive Terminal Preview</span>
          </div>
          <h2
            id="terminal-preview-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
          >
            Test the Simulated CLI
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-base text-[#94A3B8]">
            Try a handful of simulated Git commands directly in your browser. Nothing
            touches your filesystem.
          </p>
        </div>

        {/* Quick Command Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <span className="font-mono text-xs text-[#94A3B8]">Quick try:</span>
          {SUPPORTED_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => {
                runCommand(cmd);
                inputRef.current?.focus();
              }}
              className="rounded-md border border-[#263244] bg-[#151D2E] px-2.5 py-1 font-mono text-xs text-[#06B6D4] transition-colors hover:border-[#22C55E]/60 hover:text-[#22C55E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Interactive Terminal Shell */}
        <div className="mt-5 overflow-hidden rounded-xl border border-[#263244] bg-[#0D1424] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-[#263244] bg-[#151D2E] px-4 py-3">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#EF4444]/85" />
              <span className="h-3 w-3 rounded-full bg-[#F59E0B]/85" />
              <span className="h-3 w-3 rounded-full bg-[#22C55E]/85" />
            </div>

            <span className="truncate px-2 font-mono text-xs text-[#94A3B8]">
              gitquest@sandbox:~/preview-repo
            </span>

            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear terminal output"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#263244] bg-[#0B1120] px-2.5 py-1 font-mono text-xs text-[#94A3B8] transition-colors hover:border-[#22C55E]/50 hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          </div>

          {/* Scrollable Output Area */}
          <div
            ref={outputContainerRef}
            onClick={() => inputRef.current?.focus()}
            className="terminal-scroll h-80 cursor-text overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-6 sm:text-[13px]"
          >
            {entries.length === 0 ? (
              <p className="text-[#94A3B8]">
                Terminal cleared. Type <span className="text-[#06B6D4]">help</span> to
                see supported commands.
              </p>
            ) : (
              <div className="space-y-4">
                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-1">
                    {entry.command && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[#06B6D4] select-none">
                          gitquest@sandbox
                        </span>
                        <span className="text-[#22C55E] select-none">$</span>
                        <span className="break-all text-[#F9FAFB]">
                          {entry.command}
                        </span>
                      </div>
                    )}
                    <div className="space-y-0.5 pl-0 sm:pl-2">
                      {entry.lines.map((line, index) => (
                        <pre
                          key={index}
                          className={`font-mono whitespace-pre-wrap break-words ${
                            TONE_CLASS[line.tone ?? 'default']
                          }`}
                        >
                          {line.text}
                        </pre>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Command Prompt Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#263244] bg-[#111827]/90 px-4 py-3 font-mono text-xs sm:px-6 sm:text-[13px]"
          >
            <label
              htmlFor="gitquest-terminal-input"
              className="flex shrink-0 items-center gap-1.5 select-none"
            >
              <span className="hidden text-[#06B6D4] sm:inline">
                gitquest@sandbox
              </span>
              <span className="text-[#22C55E]">$</span>
            </label>
            <input
              id="gitquest-terminal-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command (e.g. git status) and press Enter..."
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-[#F9FAFB] placeholder-[#94A3B8]/60 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-md border border-[#22C55E]/40 bg-[#22C55E]/15 px-3 py-1 font-mono text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E] hover:text-[#0B1120] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
            >
              Run
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

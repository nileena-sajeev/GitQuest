import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import type { OutputTone } from '../../engine/types';
import type { MissionTerminalEntry } from '../../hooks/useMissionProgress';

interface MissionTerminalPanelProps {
  projectPath: string;
  entries: MissionTerminalEntry[];
  commandHistory: string[];
  currentBranch: string | null;
  onExecute: (command: string) => void;
  onClear: () => void;
}

const TONE_CLASS: Record<OutputTone, string> = {
  default: 'text-[#F9FAFB]',
  green: 'text-[#22C55E]',
  cyan: 'text-[#06B6D4]',
  muted: 'text-[#94A3B8]',
  error: 'text-[#F87171]',
  warning: 'text-[#F59E0B]',
};

export function MissionTerminalPanel({
  projectPath,
  entries,
  commandHistory,
  currentBranch,
  onExecute,
  onClear,
}: MissionTerminalPanelProps) {
  const [inputValue, setInputValue] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const shortDir = projectPath.replace('/home/gitquest/', '~/');

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!inputValue.trim()) return;
    onExecute(inputValue);
    setInputValue('');
    setHistoryIndex(-1);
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
      aria-label="Mission Git terminal"
      className="flex min-h-[460px] flex-col overflow-hidden rounded-xl border border-[#263244] bg-[#0D1424] shadow-[0_20px_50px_rgba(0,0,0,0.45)] lg:min-h-[600px]"
    >
      {/* Terminal Window Header */}
      <div className="flex items-center justify-between border-b border-[#263244] bg-[#151D2E] px-4 py-3">
        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#EF4444]/85" />
          <span className="h-3 w-3 rounded-full bg-[#F59E0B]/85" />
          <span className="h-3 w-3 rounded-full bg-[#22C55E]/85" />
        </div>

        <div className="flex min-w-0 items-center gap-2 px-2">
          <TerminalIcon className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" aria-hidden="true" />
          <span className="truncate font-mono text-xs text-[#94A3B8]">
            gitquest@rookie:{shortDir}
          </span>
          {currentBranch && (
            <span className="hidden rounded border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#06B6D4] sm:inline">
              ({currentBranch})
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onClear();
            inputRef.current?.focus();
          }}
          aria-label="Clear terminal output"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#263244] bg-[#0B1120] px-2.5 py-1 font-mono text-xs text-[#94A3B8] transition-colors hover:border-[#22C55E]/50 hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Clear
        </button>
      </div>

      {/* Terminal Output */}
      <div
        ref={outputRef}
        onClick={() => inputRef.current?.focus()}
        className="terminal-scroll flex-1 cursor-text overflow-y-auto p-4 font-mono text-xs leading-relaxed sm:p-5 sm:text-[13px]"
      >
        {entries.length === 0 ? (
          <p className="text-[#94A3B8]">
            Terminal cleared. Type <span className="text-[#06B6D4]">help</span> to view
            supported commands.
          </p>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.command && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#06B6D4] select-none">
                      gitquest@rookie:{shortDir}
                    </span>
                    <span className="text-[#22C55E] select-none">$</span>
                    <span className="break-all text-[#F9FAFB]">{entry.command}</span>
                  </div>
                )}

                {entry.lines.length > 0 && (
                  <div className="space-y-0.5 pl-0 sm:pl-1">
                    {entry.lines.map((line, idx) => (
                      <pre
                        key={idx}
                        className={`font-mono whitespace-pre-wrap break-words ${
                          TONE_CLASS[line.tone ?? 'default']
                        }`}
                      >
                        {line.text || ' '}
                      </pre>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[#263244] bg-[#111827]/95 px-4 py-3 font-mono text-xs sm:px-5 sm:text-[13px]"
      >
        <label
          htmlFor="mission-terminal-input"
          className="flex shrink-0 items-center gap-1.5 select-none"
        >
          <span className="hidden text-[#06B6D4] sm:inline">{shortDir}</span>
          <span className="text-[#22C55E]">$</span>
        </label>

        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            id="mission-terminal-input"
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter Git command (type 'help' for options)..."
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="w-full bg-transparent font-mono text-[#F9FAFB] placeholder-[#94A3B8]/55 focus:outline-none"
          />
          {inputValue.length === 0 && (
            <span
              aria-hidden="true"
              className="animate-cursor-blink pointer-events-none ml-1 inline-block h-4 w-2 shrink-0 bg-[#22C55E]"
            />
          )}
        </div>

        <button
          type="submit"
          className="shrink-0 rounded-md border border-[#22C55E]/40 bg-[#22C55E]/15 px-3 py-1 font-mono text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E] hover:text-[#0B1120] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] cursor-pointer"
        >
          Run
        </button>
      </form>
    </section>
  );
}

import { useState } from 'react';
import { BookMarked, Check, Copy } from 'lucide-react';
import { GIT_WORKFLOW_CHEATSHEETS } from '../../data/gitCommands';
import { copyCommandText } from './CommandCard';

export function WorkflowCheatSheets() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyStep = async (key: string, command: string) => {
    const ok = await copyCommandText(command);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  return (
    <div className="mt-14 border-t border-[#263244] pt-12">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
          <BookMarked className="h-4 w-4" aria-hidden="true" />
          <span>Quick Reference</span>
        </div>
        <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-3xl">
          Git Workflow Cheat Sheets
        </h3>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Step-by-step command recipes for everyday engineering workflows.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {GIT_WORKFLOW_CHEATSHEETS.map((workflow) => (
          <section
            key={workflow.id}
            aria-labelledby={`${workflow.id}-title`}
            className="rounded-xl border border-[#263244] bg-[#151D2E] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md border border-[#22C55E]/35 bg-[#22C55E]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#22C55E]">
                {workflow.code}
              </span>
            </div>

            <h4
              id={`${workflow.id}-title`}
              className="mt-2.5 text-lg font-bold text-[#F9FAFB]"
            >
              {workflow.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              {workflow.summary}
            </p>

            <ol className="mt-4 space-y-2.5">
              {workflow.steps.map((step, index) => {
                const key = `${workflow.id}-${index}`;
                const isCopied = copiedKey === key;

                return (
                  <li
                    key={key}
                    className="rounded-lg border border-[#263244] bg-[#0B1120] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#F9FAFB]">
                        <span className="mr-1.5 font-mono text-[#06B6D4]">
                          {index + 1}.
                        </span>
                        {step.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyStep(key, step.command)}
                        aria-label={`Copy ${step.label} command`}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#263244] bg-[#151D2E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8] hover:border-[#22C55E]/50 hover:text-[#22C55E] cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                            <span className="text-[#22C55E]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="terminal-scroll mt-1.5 overflow-x-auto font-mono text-xs text-[#22C55E]">
                      <code>{step.command}</code>
                    </pre>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

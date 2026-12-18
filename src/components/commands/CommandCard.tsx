import { useState } from 'react';
import { AlertTriangle, Check, Copy, Info } from 'lucide-react';
import type { GitCommandEntry } from '../../data/gitCommands';

interface CommandCardProps {
  command: GitCommandEntry;
}

export async function copyCommandText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CommandCard({ command }: CommandCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyCommandText(command.example);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-[#263244] bg-[#151D2E] p-5 transition-all duration-200 hover:border-[#06B6D4]/50">
      <div>
        {/* Category & Name */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md border border-[#263244] bg-[#0B1120] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#06B6D4]">
            {command.category}
          </span>
        </div>

        <h3 className="mt-3 font-mono text-base font-bold text-[#F9FAFB]">
          {command.name}
        </h3>

        <p className="mt-1.5 font-mono text-[11px] text-[#94A3B8]">
          Syntax: <code className="text-[#22C55E]">{command.syntax}</code>
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
          {command.explanation}
        </p>

        {/* Terminal Example Block with Copy Button */}
        <div className="mt-4 overflow-hidden rounded-lg border border-[#263244] bg-[#0B1120]">
          <div className="flex items-center justify-between border-b border-[#263244]/80 bg-[#111827] px-3 py-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Example
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy command ${command.name}`}
              className="inline-flex items-center gap-1 rounded border border-[#263244] bg-[#151D2E] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8] transition-colors hover:border-[#22C55E]/50 hover:text-[#22C55E] cursor-pointer"
            >
              {copied ? (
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
          <pre className="terminal-scroll overflow-x-auto p-3 font-mono text-xs text-[#22C55E]">
            <code>$ {command.example}</code>
          </pre>
        </div>
      </div>

      {/* When to Use & Note */}
      <div className="mt-4 space-y-2.5 border-t border-[#263244]/80 pt-3.5 text-xs">
        <p className="leading-relaxed text-[#94A3B8]">
          <span className="font-semibold text-[#F9FAFB]">When to use: </span>
          {command.whenToUse}
        </p>

        {command.note && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs leading-relaxed ${
              command.isWarning
                ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FDE68A]'
                : 'border-[#06B6D4]/25 bg-[#06B6D4]/8 text-[#94A3B8]'
            }`}
          >
            {command.isWarning ? (
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#06B6D4]"
                aria-hidden="true"
              />
            )}
            <span>{command.note}</span>
          </div>
        )}
      </div>
    </article>
  );
}

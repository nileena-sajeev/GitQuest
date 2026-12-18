import { useEffect } from 'react';
import { ShieldAlert, Terminal, X } from 'lucide-react';

interface HardResetConfirmModalProps {
  open: boolean;
  command: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function HardResetConfirmModal({
  open,
  command,
  onCancel,
  onConfirm,
}: HardResetConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open || !command) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hard-reset-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/85 p-4 backdrop-blur-sm"
    >
      <div className="animate-fade-up relative w-full max-w-md rounded-2xl border border-[#F87171]/50 bg-[#151D2E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel virtual hard reset"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] text-[#94A3B8] transition-colors hover:text-[#F9FAFB] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-3 pr-9">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 text-[#F87171]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F87171]">
              Simulated Destructive Action
            </p>
            <h2
              id="hard-reset-title"
              className="mt-0.5 text-lg font-bold text-[#F9FAFB]"
            >
              Confirm Virtual Hard Reset
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
              Running{' '}
              <code className="rounded bg-[#0B1120] px-1.5 py-0.5 font-mono text-xs text-[#F87171]">
                {command}
              </code>{' '}
              will permanently discard uncommitted staged and working-tree edits inside
              this virtual repository. Your real computer files are never affected.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EF4444] px-4 py-2 text-sm font-semibold text-[#F9FAFB] transition-colors hover:bg-[#DC2626] cursor-pointer"
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            Confirm Hard Reset
          </button>
        </div>
      </div>
    </div>
  );
}

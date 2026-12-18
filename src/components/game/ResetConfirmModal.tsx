import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';

interface ResetConfirmModalProps {
  open: boolean;
  missionLabel: string;
  description?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({
  open,
  missionLabel,
  description,
  onCancel,
  onConfirm,
}: ResetConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/80 p-4 backdrop-blur-sm"
    >
      <div className="animate-fade-up relative w-full max-w-md rounded-2xl border border-[#263244] bg-[#151D2E] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel reset"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] text-[#94A3B8] transition-colors hover:text-[#F9FAFB] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-3 pr-9">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="reset-confirm-title"
              className="text-lg font-bold text-[#F9FAFB]"
            >
              Reset {missionLabel}?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
              {description ??
                'This will restore the virtual repository, terminal output, hints, and objectives for this mission back to their initial state. Previously earned XP is preserved without duplicate rewards.'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EF4444] px-4 py-2 text-sm font-semibold text-[#F9FAFB] transition-colors hover:bg-[#DC2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Confirm Reset
          </button>
        </div>
      </div>
    </div>
  );
}

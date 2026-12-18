import { useEffect, useState } from 'react';
import { AlertTriangle, Check, FileWarning, X } from 'lucide-react';
import { hasConflictMarkers } from '../../engine/repository';

interface ConflictEditorModalProps {
  open: boolean;
  filePath: string | null;
  initialContent: string;
  onCancel: () => void;
  onSave: (filePath: string, content: string) => { resolved: boolean; error?: string };
}

export function ConflictEditorModal({
  open,
  filePath,
  initialContent,
  onCancel,
  onSave,
}: ConflictEditorModalProps) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setContent(initialContent);
      setError(null);
    }
  }, [open, initialContent, filePath]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open || !filePath) return null;

  const markersStillPresent = hasConflictMarkers(content);

  const handleSave = () => {
    const result = onSave(filePath, content);
    if (!result.resolved) {
      setError(
        result.error ??
          'Conflict markers (<<<<<<<, =======, >>>>>>>) must be removed before saving.'
      );
      return;
    }
    onCancel();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="conflict-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/85 p-4 backdrop-blur-sm"
    >
      <div className="animate-fade-up relative flex w-full max-w-2xl flex-col rounded-2xl border border-[#F59E0B]/45 bg-[#151D2E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close conflict editor"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] text-[#94A3B8] transition-colors hover:text-[#F9FAFB] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-3 pr-9">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]">
            <FileWarning className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
              Virtual Conflict Editor
            </p>
            <h2
              id="conflict-editor-title"
              className="mt-0.5 font-mono text-lg font-bold text-[#F9FAFB]"
            >
              {filePath}
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Edit the file below and remove all conflict markers (
              <code className="text-[#F87171]">&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>,{' '}
              <code className="text-[#F87171]">=======</code>,{' '}
              <code className="text-[#F87171]">&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>)
              to resolve the conflict.
            </p>
          </div>
        </div>

        <label htmlFor="conflict-editor-textarea" className="sr-only">
          Edit conflicted virtual file {filePath}
        </label>
        <textarea
          id="conflict-editor-textarea"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError(null);
          }}
          rows={11}
          spellCheck={false}
          className="mt-4 w-full rounded-xl border border-[#263244] bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-[#F9FAFB] focus:border-[#06B6D4] focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs">
            {markersStillPresent ? (
              <span className="inline-flex items-center gap-1.5 text-[#F59E0B]">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Unresolved conflict markers detected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#22C55E]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Conflict markers removed — ready to save
              </span>
            )}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-2 rounded-lg border border-[#F87171]/40 bg-[#F87171]/10 px-3 py-2 font-mono text-xs text-[#F87171]"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#22C55E] px-5 py-2 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] cursor-pointer"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Save Resolution
          </button>
        </div>
      </div>
    </div>
  );
}

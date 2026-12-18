import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileCode2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { computeChangedFilesBetweenCommits } from '../../engine/github';
import type { VirtualPullRequest, VirtualRepository } from '../../engine/types';

interface GitHubSimulatorPanelProps {
  repository: VirtualRepository;
  onCreatePr: (input: {
    title: string;
    description: string;
    sourceBranch: string;
    targetBranch?: string;
  }) => { success: boolean; error?: string; pullRequest?: VirtualPullRequest };
  onApprovePr: (prId: number) => { success: boolean; error?: string };
  onMergePr: (prId: number) => { success: boolean; error?: string };
}

export function GitHubSimulatorPanel({
  repository,
  onCreatePr,
  onApprovePr,
  onMergePr,
}: GitHubSimulatorPanelProps) {
  const originBranches = repository.remoteBranches?.origin ?? {};
  const originCommits = repository.remoteCommits?.origin ?? [];
  const pullRequests = repository.pullRequests ?? [];

  const availableSourceBranches = Object.keys(originBranches).filter(
    (branch) => branch !== 'main'
  );

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [sourceBranch, setSourceBranch] = useState(
    availableSourceBranches[0] ?? 'feature/dashboard'
  );
  const [prTitle, setPrTitle] = useState('Add dashboard feature');
  const [prDescription, setPrDescription] = useState(
    'Implements the dashboard module on feature/dashboard.'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedPrId, setSelectedPrId] = useState<number | null>(null);
  const [mergeConfirmPrId, setMergeConfirmPrId] = useState<number | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const activePr =
    pullRequests.find((pr) => pr.id === selectedPrId) ??
    pullRequests[pullRequests.length - 1] ??
    null;

  const previewChangedFiles = originBranches[sourceBranch]
    ? computeChangedFilesBetweenCommits(
        originCommits,
        originBranches.main ?? null,
        originBranches[sourceBranch] ?? null
      )
    : [];

  const handleOpenCreateModal = () => {
    setSourceBranch(availableSourceBranches[0] ?? 'feature/dashboard');
    setFormError(null);
    setCreateModalOpen(true);
  };

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const res = onCreatePr({
      title: prTitle,
      description: prDescription,
      sourceBranch,
      targetBranch: 'main',
    });

    if (!res.success) {
      setFormError(res.error ?? 'Failed to open Pull Request.');
      return;
    }

    setCreateModalOpen(false);
    setFormError(null);
    if (res.pullRequest) {
      setSelectedPrId(res.pullRequest.id);
    }
    setActionFeedback(
      `Pull Request #${res.pullRequest?.id ?? 1} created. Review and approve it below.`
    );
  };

  const handleApprove = (prId: number) => {
    const res = onApprovePr(prId);
    if (!res.success) {
      setActionFeedback(res.error ?? 'Unable to approve PR.');
      return;
    }
    setActionFeedback(`Pull Request #${prId} approved. Ready to merge.`);
  };

  const handleMergeConfirm = (prId: number) => {
    const res = onMergePr(prId);
    setMergeConfirmPrId(null);
    if (!res.success) {
      setActionFeedback(res.error ?? 'Unable to merge PR.');
      return;
    }
    setActionFeedback(
      `Pull Request #${prId} merged into origin/main! Run 'git checkout main' and 'git pull origin main' in the terminal.`
    );
  };

  return (
    <section
      id="github-hq-panel"
      aria-labelledby="github-hq-heading"
      className="rounded-xl border border-[#263244] bg-[#151D2E] p-5"
    >
      {/* Top Repository Overview Header */}
      <div className="flex flex-col gap-3 border-b border-[#263244] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
              <GitPullRequest className="h-4 w-4" aria-hidden="true" />
              Simulated GitHub HQ
            </span>
            <span className="rounded border border-[#263244] bg-[#0B1120] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
              Offline Simulation
            </span>
          </div>
          <h2
            id="github-hq-heading"
            className="mt-1 font-mono text-lg font-bold text-[#F9FAFB]"
          >
            gitquest / hq-portal
          </h2>
          <p className="font-mono text-xs text-[#94A3B8]">
            {repository.remotes?.origin ?? 'No origin configured'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          disabled={availableSourceBranches.length === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#22C55E] px-4 py-2 text-xs font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Pull Request
        </button>
      </div>

      {actionFeedback && (
        <div className="mt-4 rounded-lg border border-[#06B6D4]/35 bg-[#06B6D4]/10 px-3.5 py-2.5 font-mono text-xs text-[#06B6D4]">
          {actionFeedback}
        </div>
      )}

      {/* Remote Branch List */}
      <div className="mt-4">
        <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          Remote Branches on origin ({Object.keys(originBranches).length})
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(originBranches).map(([branch, tipId]) => (
            <span
              key={branch}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#263244] bg-[#0B1120] px-2.5 py-1 font-mono text-xs text-[#F9FAFB]"
            >
              <GitBranch className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              <span>{branch}</span>
              <span className="text-[#94A3B8]">({tipId ?? 'empty'})</span>
            </span>
          ))}
        </div>
        {availableSourceBranches.length === 0 && (
          <p className="mt-2 font-mono text-xs text-[#94A3B8]">
            Push <code className="text-[#06B6D4]">feature/dashboard</code> to origin
            first to open a Pull Request.
          </p>
        )}
      </div>

      {/* Pull Requests List & Detail Split */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pull Request List */}
        <div className="rounded-xl border border-[#263244] bg-[#0B1120] p-4 lg:col-span-5">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Pull Requests ({pullRequests.length})
          </h3>
          {pullRequests.length === 0 ? (
            <p className="mt-3 font-mono text-xs text-[#94A3B8]">
              No pull requests opened yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pullRequests.map((pr) => {
                const isSelected = activePr?.id === pr.id;
                return (
                  <li key={pr.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedPrId(pr.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#06B6D4]/60 bg-[#151D2E]'
                          : 'border-[#263244] bg-[#0D1424] hover:border-[#22C55E]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#F9FAFB]">
                          #{pr.id} {pr.title}
                        </span>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            pr.status === 'merged'
                              ? 'bg-[#A855F7]/20 text-[#C084FC]'
                              : 'bg-[#22C55E]/15 text-[#22C55E]'
                          }`}
                        >
                          {pr.status}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                        {pr.sourceBranch} → {pr.targetBranch}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Pull Request Detail View */}
        <div className="rounded-xl border border-[#263244] bg-[#0B1120] p-4 lg:col-span-7">
          {!activePr ? (
            <div className="flex h-full min-h-[160px] flex-col items-center justify-center text-center">
              <GitPullRequest
                className="h-7 w-7 text-[#94A3B8]/50"
                aria-hidden="true"
              />
              <p className="mt-2 font-mono text-xs text-[#94A3B8]">
                Select or create a Pull Request to review changed files and merge.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#263244] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#F9FAFB]">
                      #{activePr.id} {activePr.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                        activePr.status === 'merged'
                          ? 'border-[#A855F7]/45 bg-[#A855F7]/15 text-[#C084FC]'
                          : 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                      }`}
                    >
                      {activePr.status === 'merged' ? (
                        <>
                          <GitMerge className="h-3 w-3" aria-hidden="true" />
                          Merged
                        </>
                      ) : (
                        'Open'
                      )}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#94A3B8]">
                    {activePr.author} wants to merge{' '}
                    <code className="text-[#06B6D4]">{activePr.sourceBranch}</code> into{' '}
                    <code className="text-[#06B6D4]">{activePr.targetBranch}</code>
                  </p>
                </div>

                {/* Review Status Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                    activePr.reviewStatus === 'approved'
                      ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                      : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {activePr.reviewStatus === 'approved'
                    ? 'Approved'
                    : 'Pending Review'}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#94A3B8]">
                {activePr.description}
              </p>

              {/* Changed Files Section */}
              <div>
                <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Changed Files ({activePr.changedFiles.length})
                </p>
                <ul className="space-y-1.5">
                  {activePr.changedFiles.map((filePath) => (
                    <li
                      key={filePath}
                      className="flex items-center gap-2 rounded-md border border-[#263244] bg-[#151D2E] px-3 py-1.5 font-mono text-xs text-[#22C55E]"
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{filePath}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              {activePr.status === 'merged' ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#A855F7]/40 bg-[#A855F7]/10 px-3.5 py-2.5 font-mono text-xs text-[#C084FC]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Merged into origin/{activePr.targetBranch} (commit{' '}
                    {activePr.mergedCommitId}). Switch to main and run git pull origin
                    main.
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {activePr.reviewStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(activePr.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#06B6D4]/45 bg-[#06B6D4]/15 px-3.5 py-2 text-xs font-semibold text-[#06B6D4] transition-colors hover:bg-[#06B6D4]/25 cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Approve Pull Request
                    </button>
                  )}

                  {mergeConfirmPrId === activePr.id ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#22C55E]/40 bg-[#151D2E] px-3 py-1.5">
                      <span className="font-mono text-xs text-[#F9FAFB]">
                        Confirm merge into {activePr.targetBranch}?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMergeConfirm(activePr.id)}
                        className="rounded-md bg-[#22C55E] px-3 py-1 text-xs font-semibold text-[#0B1120] hover:bg-[#16A34A] cursor-pointer"
                      >
                        Confirm Merge
                      </button>
                      <button
                        type="button"
                        onClick={() => setMergeConfirmPrId(null)}
                        className="rounded-md border border-[#263244] px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#F9FAFB] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={activePr.reviewStatus !== 'approved'}
                      onClick={() => setMergeConfirmPrId(activePr.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] px-4 py-2 text-xs font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                    >
                      <GitMerge className="h-4 w-4" aria-hidden="true" />
                      Merge Pull Request
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Pull Request Modal */}
      {createModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-pr-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/85 p-4 backdrop-blur-sm"
        >
          <div className="animate-fade-up relative w-full max-w-lg rounded-2xl border border-[#263244] bg-[#151D2E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              aria-label="Close pull request modal"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] bg-[#0B1120] text-[#94A3B8] hover:text-[#F9FAFB] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <h3
              id="create-pr-modal-title"
              className="text-lg font-bold text-[#F9FAFB]"
            >
              Open Pull Request
            </h3>
            <p className="mt-1 font-mono text-xs text-[#94A3B8]">
              Compare changes before merging into main
            </p>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="pr-source-branch"
                  className="block font-mono text-xs font-semibold text-[#94A3B8]"
                >
                  Source Branch
                </label>
                <select
                  id="pr-source-branch"
                  value={sourceBranch}
                  onChange={(e) => setSourceBranch(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-2 font-mono text-xs text-[#F9FAFB] focus:border-[#06B6D4] focus:outline-none"
                >
                  {availableSourceBranches.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch} → main
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pr-title-input"
                  className="block font-mono text-xs font-semibold text-[#94A3B8]"
                >
                  Title
                </label>
                <input
                  id="pr-title-input"
                  type="text"
                  value={prTitle}
                  onChange={(e) => setPrTitle(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pr-description-input"
                  className="block font-mono text-xs font-semibold text-[#94A3B8]"
                >
                  Description
                </label>
                <textarea
                  id="pr-description-input"
                  rows={3}
                  value={prDescription}
                  onChange={(e) => setPrDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-3">
                <p className="font-mono text-[11px] font-semibold text-[#94A3B8]">
                  Changed Files Preview ({previewChangedFiles.length})
                </p>
                <ul className="mt-1.5 space-y-1 font-mono text-xs text-[#22C55E]">
                  {previewChangedFiles.map((file) => (
                    <li key={file}>+ {file}</li>
                  ))}
                </ul>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#F87171]/40 bg-[#F87171]/10 px-3 py-2 font-mono text-xs text-[#F87171]"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-lg border border-[#263244] bg-[#0B1120] px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-[#F9FAFB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#22C55E] px-4 py-2 text-sm font-semibold text-[#0B1120] hover:bg-[#16A34A] cursor-pointer"
                >
                  Create Pull Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

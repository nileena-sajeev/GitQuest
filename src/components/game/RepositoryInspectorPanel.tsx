import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Database,
  FileCode2,
  FolderGit2,
  GitBranch,
  GitCommitHorizontal,
  Globe,
  Layers,
  Wrench,
} from 'lucide-react';
import { getBranchCommits } from '../../engine/repository';
import type { VirtualFileStatus, VirtualRepository } from '../../engine/types';

interface RepositoryInspectorPanelProps {
  repository: VirtualRepository;
  onResolveConflict?: (filePath: string) => void;
}

const FILE_STATUS_BADGE: Record<VirtualFileStatus, string> = {
  untracked: 'border-[#F87171]/35 bg-[#F87171]/10 text-[#F87171]',
  staged: 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]',
  modified: 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]',
  committed: 'border-[#06B6D4]/35 bg-[#06B6D4]/10 text-[#06B6D4]',
  conflicted: 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#F87171]',
};

export function RepositoryInspectorPanel({
  repository,
  onResolveConflict,
}: RepositoryInspectorPanelProps) {
  const fileList = Object.values(repository.files);
  const branchNames = Object.keys(repository.branches);
  const activeBranchCommits = getBranchCommits(repository, repository.currentBranch);
  const commitsNewestFirst = [...activeBranchCommits].reverse();

  const conflictedFiles = fileList.filter((f) => f.status === 'conflicted');
  const remoteEntries = Object.entries(repository.remotes ?? {});
  const remoteBranches = Object.entries(repository.remoteBranches?.origin ?? {});
  const stashList = repository.stash ?? [];

  const currentBranch = repository.currentBranch ?? 'main';
  const localHeadTip = repository.branches[currentBranch] ?? null;
  const remoteOriginMainTip = repository.remoteBranches?.origin?.[currentBranch] ?? null;
  const trackingMainTip =
    repository.remoteTrackingBranches?.[`origin/${currentBranch}`] ?? null;

  const syncStatusLabel =
    remoteEntries.length === 0
      ? 'No Remote'
      : remoteOriginMainTip &&
          localHeadTip === remoteOriginMainTip &&
          trackingMainTip === localHeadTip
        ? 'Synchronized'
        : remoteOriginMainTip && localHeadTip !== remoteOriginMainTip
          ? 'Out of Sync'
          : 'Connected (Unpushed)';

  const headDisplay = !repository.initialized
    ? 'Unborn (no .git)'
    : activeBranchCommits.length === 0
      ? `refs/heads/${currentBranch} (no commits)`
      : `${repository.HEAD} -> ${currentBranch}`;

  return (
    <aside
      aria-labelledby="inspector-heading"
      className="flex flex-col gap-5 rounded-xl border border-[#263244] bg-[#151D2E] p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderGit2 className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
          <h2
            id="inspector-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F9FAFB]"
          >
            Repository Inspector
          </h2>
        </div>

        <span
          className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
            repository.initialized
              ? 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]'
              : 'border-[#263244] bg-[#0B1120] text-[#94A3B8]'
          }`}
        >
          {repository.initialized ? 'Initialized' : 'Not Initialized'}
        </span>
      </div>

      {/* Conflict / Merge / Rebase Banner */}
      {(conflictedFiles.length > 0 || repository.mergeState || repository.rebaseState) && (
        <div
          role="status"
          className="rounded-lg border border-[#F59E0B]/45 bg-[#F59E0B]/10 p-3"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#F59E0B]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {conflictedFiles.length > 0
                ? 'Merge Conflict Detected'
                : repository.rebaseState
                  ? 'Rebase in Progress'
                  : 'Merge Ready to Commit'}
            </span>
          </div>
          {conflictedFiles.length > 0 && onResolveConflict && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {conflictedFiles.map((file) => (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => onResolveConflict(file.path)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-3 py-1.5 font-mono text-xs font-semibold text-[#0B1120] transition-colors hover:bg-[#D97706] cursor-pointer"
                >
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  Resolve Conflict ({file.path})
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Repo Metadata Grid */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
        <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
            <GitBranch className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            <span>Current Branch</span>
          </div>
          <p className="mt-1 font-mono text-sm font-semibold text-[#F9FAFB]">
            {repository.currentBranch ?? 'None'}
          </p>
        </div>

        <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
            <Database className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Local HEAD</span>
          </div>
          <p className="mt-1 truncate font-mono text-xs font-semibold text-[#06B6D4]">
            {headDisplay}
          </p>
        </div>
      </div>

      {/* Branches */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Local Branches
          </span>
          <span className="font-mono text-[11px] text-[#94A3B8]">
            {branchNames.length}
          </span>
        </div>

        <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-2.5">
          {branchNames.length === 0 ? (
            <p className="font-mono text-xs text-[#94A3B8]">No branches yet.</p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {branchNames.map((branchName) => {
                const isActive = branchName === repository.currentBranch;
                return (
                  <li
                    key={branchName}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] ${
                      isActive
                        ? 'border-[#22C55E]/45 bg-[#22C55E]/15 font-semibold text-[#22C55E]'
                        : 'border-[#263244] bg-[#151D2E] text-[#94A3B8]'
                    }`}
                  >
                    <GitBranch className="h-3 w-3" aria-hidden="true" />
                    <span>{isActive ? `* ${branchName}` : branchName}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Remote Network Status (shown when remotes configured or availableRemotes present) */}
      {(remoteEntries.length > 0 ||
        Object.keys(repository.availableRemotes ?? {}).length > 0) && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Globe className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              <span>Remote Network</span>
            </div>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                syncStatusLabel === 'Synchronized'
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                  : syncStatusLabel === 'Out of Sync'
                    ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                    : 'border-[#263244] bg-[#0B1120] text-[#94A3B8]'
              }`}
            >
              {syncStatusLabel}
            </span>
          </div>

          <div className="space-y-2 rounded-lg border border-[#263244] bg-[#0B1120] p-3 font-mono text-xs">
            {remoteEntries.length === 0 ? (
              <p className="text-[#94A3B8]">No remotes connected yet.</p>
            ) : (
              <>
                {remoteEntries.map(([name, url]) => (
                  <div key={name} className="truncate">
                    <span className="text-[#22C55E]">{name}</span>
                    <span className="text-[#94A3B8]"> • </span>
                    <span className="text-[#06B6D4]">{url}</span>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263244]/80 pt-2 text-[11px]">
                  <span className="text-[#94A3B8]">
                    Remote HEAD:{' '}
                    <span className="text-[#F9FAFB]">
                      {remoteOriginMainTip ?? 'None'}
                    </span>
                  </span>
                  <span className="text-[#94A3B8]">
                    Tracking:{' '}
                    <span className="text-[#06B6D4]">
                      {trackingMainTip ?? 'None'}
                    </span>
                  </span>
                </div>
                {remoteBranches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {remoteBranches.map(([branch, tip]) => (
                      <span
                        key={branch}
                        className="rounded border border-[#263244] bg-[#151D2E] px-1.5 py-0.5 text-[10px] text-[#06B6D4]"
                      >
                        origin/{branch} ({tip ?? '—'})
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Project Files */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Working Tree Files
          </span>
          <span className="font-mono text-[11px] text-[#94A3B8]">
            {fileList.length} files
          </span>
        </div>
        <ul className="space-y-2">
          {fileList.map((file) => (
            <li
              key={file.path}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#263244] bg-[#0B1120] px-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileCode2
                  className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <span className="truncate font-mono text-xs text-[#F9FAFB]">
                  {file.path}
                </span>
              </div>
              <span
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${FILE_STATUS_BADGE[file.status]}`}
              >
                {file.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Staging Area */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            <Layers className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>Staging Area</span>
          </div>
          <span className="font-mono text-[11px] text-[#06B6D4]">
            {repository.stagingArea.length} staged
          </span>
        </div>

        <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-3">
          {repository.stagingArea.length === 0 ? (
            <p className="font-mono text-xs text-[#94A3B8]">
              Staging area is empty.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {repository.stagingArea.map((path) => (
                <li
                  key={path}
                  className="flex items-center gap-2 font-mono text-xs text-[#22C55E]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{path}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Stash Stack (shown when stash entries exist) */}
      {stashList.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Archive className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>Stash Stack</span>
            </div>
            <span className="font-mono text-[11px] text-[#F59E0B]">
              {stashList.length} saved
            </span>
          </div>
          <ul className="space-y-1.5 rounded-lg border border-[#263244] bg-[#0B1120] p-3 font-mono text-xs">
            {stashList.map((entry) => (
              <li key={entry.id} className="truncate text-[#F59E0B]">
                {entry.indexLabel}: {entry.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Commit History */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            <GitCommitHorizontal className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
            <span>
              Commit History
              {repository.currentBranch ? ` (${repository.currentBranch})` : ''}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#94A3B8]">
            {activeBranchCommits.length} total
          </span>
        </div>

        <div className="rounded-lg border border-[#263244] bg-[#0B1120] p-3">
          {commitsNewestFirst.length === 0 ? (
            <p className="font-mono text-xs text-[#94A3B8]">No commits yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {commitsNewestFirst.map((commit, index) => (
                <li
                  key={commit.id}
                  className="rounded-md border border-[#263244]/80 bg-[#151D2E]/60 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#06B6D4]">
                      {commit.id}
                    </span>
                    <div className="flex items-center gap-1">
                      {commit.secondParentId && (
                        <span className="rounded border border-[#A855F7]/40 bg-[#A855F7]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#C084FC]">
                          MERGE
                        </span>
                      )}
                      {index === 0 && (
                        <span className="rounded border border-[#22C55E]/35 bg-[#22C55E]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#22C55E]">
                          HEAD
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#F9FAFB]">
                    {commit.message}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#94A3B8]">
                    {commit.files.length} file{commit.files.length === 1 ? '' : 's'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}

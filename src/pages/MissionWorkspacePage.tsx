import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConflictEditorModal } from '../components/game/ConflictEditorModal';
import { GitHubSimulatorPanel } from '../components/game/GitHubSimulatorPanel';
import { HardResetConfirmModal } from '../components/game/HardResetConfirmModal';
import { LockedMissionCard } from '../components/game/LockedMissionCard';
import { MissionBriefPanel } from '../components/game/MissionBriefPanel';
import { MissionHeader } from '../components/game/MissionHeader';
import { MissionSuccessModal } from '../components/game/MissionSuccessModal';
import { MissionTerminalPanel } from '../components/game/MissionTerminalPanel';
import { RepositoryInspectorPanel } from '../components/game/RepositoryInspectorPanel';
import { ResetConfirmModal } from '../components/game/ResetConfirmModal';
import { useMissionProgress } from '../hooks/useMissionProgress';
import type { MissionDefinition } from '../missions/mission01';
import { isGitQuestCompleted } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

interface MissionWorkspacePageProps {
  mission: MissionDefinition;
}

export function MissionWorkspacePage({ mission }: MissionWorkspacePageProps) {
  const {
    repository,
    evaluation,
    playerProgress,
    unlocked,
    terminalEntries,
    commandHistory,
    revealedHints,
    xpNewlyAwarded,
    showSuccessModal,
    showResetConfirm,
    pendingHardResetCommand,
    executeCommand,
    confirmHardReset,
    cancelHardReset,
    resolveConflict,
    openPullRequest,
    approvePr,
    mergePr,
    clearTerminal,
    revealNextHint,
    dismissCompletionModal,
    reopenCompletionModal,
    requestReset,
    cancelReset,
    confirmReset,
  } = useMissionProgress(mission);

  const navigate = useNavigate();
  const [editingConflictPath, setEditingConflictPath] = useState<string | null>(null);
  const conflictFile = editingConflictPath ? repository.files[editingConflictPath] : null;
  const allMissionsCompleted = isGitQuestCompleted(
    PLAYABLE_MISSIONS,
    playerProgress.completedMissionIds
  );
  const shouldShowFinalCelebration =
    mission.id === 'mission-08' && allMissionsCompleted && evaluation.isCompleted;

  useEffect(() => {
    if (unlocked && showSuccessModal && shouldShowFinalCelebration) {
      dismissCompletionModal();
      navigate('/completed');
    }
  }, [
    unlocked,
    showSuccessModal,
    shouldShowFinalCelebration,
    dismissCompletionModal,
    navigate,
  ]);

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F9FAFB]">
      <MissionHeader
        mission={mission}
        xpEarned={evaluation.xpEarned}
        totalXp={playerProgress.totalXp}
        completedMissionIds={playerProgress.completedMissionIds}
        isCompleted={evaluation.isCompleted}
        onReset={requestReset}
        onOpenSummary={reopenCompletionModal}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {!unlocked ? (
          <div className="py-12">
            <LockedMissionCard mission={mission} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              {/* LEFT PANEL — MISSION BRIEF */}
              <div className="lg:col-span-3">
                <MissionBriefPanel
                  mission={mission}
                  evaluation={evaluation}
                  completedMissionIds={playerProgress.completedMissionIds}
                  revealedHints={revealedHints}
                  onRevealHint={revealNextHint}
                />
              </div>

              {/* CENTER PANEL — TERMINAL */}
              <div className="lg:col-span-5">
                <MissionTerminalPanel
                  projectPath={repository.projectPath}
                  entries={terminalEntries}
                  commandHistory={commandHistory}
                  currentBranch={repository.currentBranch}
                  onExecute={executeCommand}
                  onClear={clearTerminal}
                />
              </div>

              {/* RIGHT PANEL — REPOSITORY INSPECTOR */}
              <div className="lg:col-span-4">
                <RepositoryInspectorPanel
                  repository={repository}
                  onResolveConflict={(path) => setEditingConflictPath(path)}
                />
              </div>
            </div>

            {mission.id === 'mission-07' && (
              <GitHubSimulatorPanel
                repository={repository}
                onCreatePr={openPullRequest}
                onApprovePr={approvePr}
                onMergePr={mergePr}
              />
            )}
          </div>
        )}
      </main>

      <MissionSuccessModal
        mission={mission}
        open={unlocked && showSuccessModal && !shouldShowFinalCelebration}
        xpNewlyAwarded={xpNewlyAwarded}
        totalXp={playerProgress.totalXp}
        onClose={dismissCompletionModal}
        onReset={requestReset}
      />

      <ResetConfirmModal
        open={showResetConfirm}
        missionLabel={mission.shortLabel}
        onCancel={cancelReset}
        onConfirm={confirmReset}
      />

      <HardResetConfirmModal
        open={Boolean(pendingHardResetCommand)}
        command={pendingHardResetCommand}
        onCancel={cancelHardReset}
        onConfirm={confirmHardReset}
      />

      <ConflictEditorModal
        open={Boolean(editingConflictPath && conflictFile)}
        filePath={editingConflictPath}
        initialContent={conflictFile?.content ?? ''}
        onCancel={() => setEditingConflictPath(null)}
        onSave={resolveConflict}
      />
    </div>
  );
}

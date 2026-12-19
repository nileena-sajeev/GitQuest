import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveConflictInRepository } from '../engine/conflicts';
import { dispatchCommand } from '../engine/dispatcher';
import {
  approvePullRequest,
  createPullRequest,
  mergePullRequest,
} from '../engine/github';
import { parseCommand } from '../engine/parser';
import type { TerminalOutputLine, VirtualRepository } from '../engine/types';
import {
  MISSION_01,
  type MissionDefinition,
  type MissionEvaluationContext,
} from '../missions/mission01';
import {
  awardMissionCompletion,
  isMissionUnlocked,
  loadPlayerProgress,
  savePlayerProgress,
  type PlayerProgressState,
} from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

export interface MissionTerminalEntry {
  id: number;
  command?: string;
  lines: TerminalOutputLine[];
}

interface PersistedMissionState {
  repository: VirtualRepository;
  commandHistory: string[];
  revealedHints: number;
  completionDismissed: boolean;
  contextFlags: MissionEvaluationContext;
}

function getStorageKey(missionId: string): string {
  return `gitquest.${missionId}.state.v1`;
}

function createWelcomeEntries(mission: MissionDefinition): MissionTerminalEntry[] {
  return [
    {
      id: 1,
      lines: [
        {
          text: `${mission.shortLabel} initialized: ${mission.title} (${mission.worldLabel})`,
          tone: 'cyan',
        },
        {
          text: "Type 'help' to see available Git commands in this simulated workspace.",
          tone: 'muted',
        },
      ],
    },
  ];
}

function loadPersistedMissionState(mission: MissionDefinition): PersistedMissionState | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(getStorageKey(mission.id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedMissionState> & {
      statusChecked?: boolean;
    };
    if (!parsed.repository || typeof parsed.repository.initialized !== 'boolean') {
      return null;
    }
    return {
      repository: parsed.repository,
      commandHistory: Array.isArray(parsed.commandHistory) ? parsed.commandHistory : [],
      revealedHints:
        typeof parsed.revealedHints === 'number'
          ? Math.min(Math.max(parsed.revealedHints, 0), mission.hints.length)
          : 0,
      completionDismissed: Boolean(parsed.completionDismissed),
      contextFlags: parsed.contextFlags ?? {
        statusChecked: Boolean(parsed.statusChecked),
      },
    };
  } catch {
    return null;
  }
}

function isHardResetCommand(rawInput: string): boolean {
  const parsed = parseCommand(rawInput);
  return (
    parsed.program === 'git' &&
    parsed.subcommand === 'reset' &&
    parsed.args.includes('--hard')
  );
}

function computeNextContextFlags(
  prevFlags: MissionEvaluationContext,
  prevRepo: VirtualRepository,
  nextRepo: VirtualRepository,
  executedCommand: string | undefined,
  commandSuccess: boolean,
  rawInput: string
): MissionEvaluationContext {
  const next = { ...prevFlags };
  const parsed = parseCommand(rawInput);

  if (executedCommand === 'git status' && commandSuccess) {
    next.statusChecked = true;
  }
  if (executedCommand === 'git branch' && commandSuccess) {
    next.branchesInspected = true;
  }
  if (executedCommand === 'git log' && commandSuccess) {
    next.logInspected = true;
  }
  if (
    (executedCommand === 'git remote -v' || executedCommand === 'git remote') &&
    commandSuccess &&
    Object.keys(nextRepo.remotes ?? {}).length > 0
  ) {
    next.remoteVerified = true;
  }
  if (executedCommand === 'git fetch' && commandSuccess) {
    next.fetchedRemote = true;
  }
  if (nextRepo.mergeState && Object.keys(nextRepo.conflicts ?? {}).length > 0) {
    next.conflictDetected = true;
  }

  // Mission 08 context milestones
  if (
    (executedCommand === 'touch' && parsed.args.some((a) => a.includes('search.js'))) ||
    Boolean(nextRepo.files['src/search.js'])
  ) {
    next.createdSearchFile = true;
  }
  if (
    executedCommand === 'git stash' &&
    commandSuccess &&
    (nextRepo.stash?.length ?? 0) > (prevRepo.stash?.length ?? 0)
  ) {
    next.stashedChanges = true;
  }
  if (nextRepo.currentBranch === 'bugfix/header') {
    next.visitedBugfixBranch = true;
  }
  if (
    prevFlags.visitedBugfixBranch &&
    executedCommand === 'git checkout' &&
    commandSuccess &&
    nextRepo.currentBranch === 'feature/search'
  ) {
    next.returnedToFeatureSearch = true;
  }
  if (
    (executedCommand === 'git stash pop' || executedCommand === 'git stash apply') &&
    commandSuccess
  ) {
    next.restoredStash = true;
  }

  return next;
}

export function useMissionProgress(mission: MissionDefinition) {
  const [playerProgress, setPlayerProgress] = useState<PlayerProgressState>(() =>
    loadPlayerProgress()
  );

  const [repository, setRepository] = useState<VirtualRepository>(
    () => loadPersistedMissionState(mission)?.repository ?? mission.createInitialRepository()
  );
  const [terminalEntries, setTerminalEntries] = useState<MissionTerminalEntry[]>(() =>
    createWelcomeEntries(mission)
  );
  const [commandHistory, setCommandHistory] = useState<string[]>(
    () => loadPersistedMissionState(mission)?.commandHistory ?? []
  );
  const [revealedHints, setRevealedHints] = useState<number>(
    () => loadPersistedMissionState(mission)?.revealedHints ?? 0
  );
  const [completionDismissed, setCompletionDismissed] = useState<boolean>(
    () => loadPersistedMissionState(mission)?.completionDismissed ?? false
  );
  const [contextFlags, setContextFlags] = useState<MissionEvaluationContext>(
    () => loadPersistedMissionState(mission)?.contextFlags ?? {}
  );
  const [xpNewlyAwarded, setXpNewlyAwarded] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [pendingHardResetCommand, setPendingHardResetCommand] = useState<string | null>(
    null
  );

  const nextEntryIdRef = useRef(2);
  const prevMissionIdRef = useRef(mission.id);

  // Reload isolated state when switching between missions
  useEffect(() => {
    if (prevMissionIdRef.current === mission.id) return;
    prevMissionIdRef.current = mission.id;

    const loaded = loadPersistedMissionState(mission);
    setPlayerProgress(loadPlayerProgress());
    setRepository(loaded?.repository ?? mission.createInitialRepository());
    setTerminalEntries(createWelcomeEntries(mission));
    setCommandHistory(loaded?.commandHistory ?? []);
    setRevealedHints(loaded?.revealedHints ?? 0);
    setCompletionDismissed(loaded?.completionDismissed ?? false);
    setContextFlags(loaded?.contextFlags ?? {});
    setXpNewlyAwarded(false);
    setShowResetConfirm(false);
    setPendingHardResetCommand(null);
  }, [mission]);

  const evaluation = useMemo(
    () => mission.evaluate(repository, contextFlags),
    [mission, repository, contextFlags]
  );

  const unlocked = useMemo(
    () =>
      isMissionUnlocked(
        mission,
        playerProgress.completedMissionIds,
        PLAYABLE_MISSIONS
      ),
    [mission, playerProgress.completedMissionIds]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stateToSave: PersistedMissionState = {
        repository,
        commandHistory,
        revealedHints,
        completionDismissed,
        contextFlags,
      };
      window.localStorage.setItem(getStorageKey(mission.id), JSON.stringify(stateToSave));
    } catch {
      // Ignore storage errors cleanly
    }
  }, [
    mission.id,
    repository,
    commandHistory,
    revealedHints,
    completionDismissed,
    contextFlags,
  ]);

  const handleCompletionTransition = useCallback(
    (nextRepo: VirtualRepository, nextFlags: MissionEvaluationContext) => {
      const nextEvaluation = mission.evaluate(nextRepo, nextFlags);
      if (nextEvaluation.isCompleted && !evaluation.isCompleted) {
        setCompletionDismissed(false);
        setPlayerProgress((prev) => {
          const { progress, xpNewlyAwarded: newlyAwarded } = awardMissionCompletion(
            prev,
            mission.id,
            mission.xpReward
          );
          savePlayerProgress(progress);
          setXpNewlyAwarded(newlyAwarded);
          return progress;
        });
      }
    },
    [mission, evaluation.isCompleted]
  );

  useEffect(() => {
    if (!evaluation.isCompleted) return;
    setPlayerProgress((prev) => {
      const { progress } = awardMissionCompletion(prev, mission.id, mission.xpReward);
      if (progress !== prev) {
        savePlayerProgress(progress);
      }
      return progress;
    });
  }, [evaluation.isCompleted, mission.id, mission.xpReward]);

  const runDispatchNow = useCallback(
    (trimmed: string) => {
      if (trimmed.toLowerCase() === 'clear') {
        setTerminalEntries([]);
        setCommandHistory((prev) => [trimmed, ...prev]);
        return;
      }

      const result = dispatchCommand(repository, trimmed);
      const nextFlags = computeNextContextFlags(
        contextFlags,
        repository,
        result.repository,
        result.executedCommand,
        result.success,
        trimmed
      );

      setRepository(result.repository);
      setContextFlags(nextFlags);
      setCommandHistory((prev) => [trimmed, ...prev]);
      setTerminalEntries((prev) => [
        ...prev,
        {
          id: nextEntryIdRef.current++,
          command: trimmed,
          lines: result.lines,
        },
      ]);

      handleCompletionTransition(result.repository, nextFlags);
    },
    [repository, contextFlags, handleCompletionTransition]
  );

  const executeCommand = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      if (isHardResetCommand(trimmed)) {
        setPendingHardResetCommand(trimmed);
        return;
      }

      runDispatchNow(trimmed);
    },
    [runDispatchNow]
  );

  const confirmHardReset = useCallback(() => {
    if (!pendingHardResetCommand) return;
    const cmd = pendingHardResetCommand;
    setPendingHardResetCommand(null);
    runDispatchNow(cmd);
  }, [pendingHardResetCommand, runDispatchNow]);

  const cancelHardReset = useCallback(() => {
    setPendingHardResetCommand(null);
  }, []);

  const resolveConflict = useCallback(
    (filePath: string, newContent: string) => {
      const result = resolveConflictInRepository(repository, filePath, newContent);
      if (!result.resolved) {
        return { resolved: false, error: result.error };
      }

      setRepository(result.repository);
      setTerminalEntries((prev) => [
        ...prev,
        {
          id: nextEntryIdRef.current++,
          lines: [
            {
              text: `Resolved conflict markers in ${filePath}. Run 'git add ${filePath}' to stage the resolution.`,
              tone: 'green',
            },
          ],
        },
      ]);
      handleCompletionTransition(result.repository, contextFlags);
      return { resolved: true };
    },
    [repository, contextFlags, handleCompletionTransition]
  );

  const openPullRequest = useCallback(
    (input: {
      title: string;
      description: string;
      sourceBranch: string;
      targetBranch?: string;
    }) => {
      const res = createPullRequest(repository, input);
      if (res.success) {
        setRepository(res.repository);
        handleCompletionTransition(res.repository, contextFlags);
      }
      return res;
    },
    [repository, contextFlags, handleCompletionTransition]
  );

  const approvePr = useCallback(
    (prId: number) => {
      const res = approvePullRequest(repository, prId);
      if (res.success) {
        setRepository(res.repository);
        handleCompletionTransition(res.repository, contextFlags);
      }
      return res;
    },
    [repository, contextFlags, handleCompletionTransition]
  );

  const mergePr = useCallback(
    (prId: number) => {
      const res = mergePullRequest(repository, prId);
      if (res.success) {
        setRepository(res.repository);
        handleCompletionTransition(res.repository, contextFlags);
      }
      return res;
    },
    [repository, contextFlags, handleCompletionTransition]
  );

  const clearTerminal = useCallback(() => {
    setTerminalEntries([]);
  }, []);

  const revealNextHint = useCallback(() => {
    setRevealedHints((prev) => Math.min(prev + 1, mission.hints.length));
  }, [mission.hints.length]);

  const dismissCompletionModal = useCallback(() => {
    setCompletionDismissed(true);
  }, []);

  const reopenCompletionModal = useCallback(() => {
    setCompletionDismissed(false);
  }, []);

  const requestReset = useCallback(() => {
    setShowResetConfirm(true);
  }, []);

  const cancelReset = useCallback(() => {
    setShowResetConfirm(false);
  }, []);

  const confirmReset = useCallback(() => {
    setRepository(mission.createInitialRepository());
    setTerminalEntries([
      {
        id: nextEntryIdRef.current++,
        lines: [
          {
            text: `${mission.shortLabel} workspace reset to initial state.`,
            tone: 'cyan',
          },
          {
            text: "Type 'help' to begin.",
            tone: 'muted',
          },
        ],
      },
    ]);
    setCommandHistory([]);
    setRevealedHints(0);
    setCompletionDismissed(false);
    setContextFlags({});
    setXpNewlyAwarded(false);
    setShowResetConfirm(false);
    setPendingHardResetCommand(null);

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(getStorageKey(mission.id));
      } catch {
        // Ignore storage errors
      }
    }
  }, [mission]);

  return {
    repository,
    evaluation,
    playerProgress,
    unlocked,
    terminalEntries,
    commandHistory,
    revealedHints,
    xpNewlyAwarded,
    showSuccessModal: evaluation.isCompleted && !completionDismissed,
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
  };
}

export function useMission01Progress() {
  return useMissionProgress(MISSION_01);
}

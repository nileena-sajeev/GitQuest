import { describe, expect, it } from 'vitest';
import { resolveConflictInRepository } from '../../engine/conflicts';
import { dispatchCommand } from '../../engine/dispatcher';
import {
  createMission05InitialRepository,
  evaluateMission05,
  MISSION_05,
} from '../mission05';
import {
  awardMissionCompletion,
  createInitialPlayerProgress,
} from '../progress';

describe('Mission 05 — Conflict Zone', () => {
  it('detects merge conflict with standard conflict markers in src/app.js', () => {
    const initial = createMission05InitialRepository();
    const mergeRes = dispatchCommand(initial, 'git merge feature/header');

    expect(mergeRes.success).toBe(false);
    expect(mergeRes.lines.map((l) => l.text).join('\n')).toContain('CONFLICT (content)');

    const conflictedRepo = mergeRes.repository;
    expect(conflictedRepo.mergeState).not.toBeNull();
    expect(conflictedRepo.files['src/app.js'].status).toBe('conflicted');
    expect(conflictedRepo.files['src/app.js'].content).toContain('<<<<<<< HEAD');
    expect(conflictedRepo.files['src/app.js'].content).toContain('=======');
    expect(conflictedRepo.files['src/app.js'].content).toContain('>>>>>>> feature/header');
  });

  it('rejects saving, staging, and committing while conflict markers remain', () => {
    const conflicted = dispatchCommand(
      createMission05InitialRepository(),
      'git merge feature/header'
    ).repository;

    const badSave = resolveConflictInRepository(
      conflicted,
      'src/app.js',
      '<<<<<<< HEAD\nbroken\n=======\n>>>>>>> feature/header'
    );
    expect(badSave.resolved).toBe(false);
    expect(badSave.error).toContain('Conflict markers');

    const badAdd = dispatchCommand(conflicted, 'git add src/app.js');
    expect(badAdd.success).toBe(false);
    expect(badAdd.lines[0].text).toContain('unresolved conflict markers');

    const badCommit = dispatchCommand(conflicted, 'git commit -m "Should fail"');
    expect(badCommit.success).toBe(false);
    expect(badCommit.lines[0].text).toContain('unmerged files');
  });

  it('supports git merge --abort to restore clean pre-merge state', () => {
    const initial = createMission05InitialRepository();
    const conflicted = dispatchCommand(initial, 'git merge feature/header').repository;
    const aborted = dispatchCommand(conflicted, 'git merge --abort');

    expect(aborted.success).toBe(true);
    expect(aborted.repository.mergeState).toBeNull();
    expect(aborted.repository.conflicts).toEqual({});
    expect(aborted.repository.files['src/app.js'].status).toBe('committed');
    expect(aborted.repository.files['src/app.js'].content).toBe(
      initial.files['src/app.js'].content
    );
  });

  it('resolves conflict via editor, stages, completes merge commit, and prevents duplicate XP', () => {
    let repo = createMission05InitialRepository();
    repo = dispatchCommand(repo, 'git merge feature/header').repository;

    const resolvedSave = resolveConflictInRepository(
      repo,
      'src/app.js',
      'function renderHeader() {\n  return "Master Git with GitQuest";\n}\n'
    );
    expect(resolvedSave.resolved).toBe(true);
    repo = resolvedSave.repository;
    expect(repo.files['src/app.js'].status).toBe('modified');

    const addRes = dispatchCommand(repo, 'git add src/app.js');
    expect(addRes.success).toBe(true);
    repo = addRes.repository;

    const commitRes = dispatchCommand(
      repo,
      'git commit -m "Resolve header merge conflict"'
    );
    expect(commitRes.success).toBe(true);
    repo = commitRes.repository;

    expect(repo.mergeState).toBeNull();
    expect(repo.stagingArea).toEqual([]);
    expect(repo.files['src/app.js'].status).toBe('committed');

    const evalDone = evaluateMission05(repo, { conflictDetected: true });
    expect(evalDone.completedCount).toBe(5);
    expect(evalDone.isCompleted).toBe(true);
    expect(evalDone.xpEarned).toBe(150);

    // Duplicate XP prevention
    const p0 = createInitialPlayerProgress();
    const first = awardMissionCompletion(p0, MISSION_05.id, MISSION_05.xpReward);
    const second = awardMissionCompletion(
      first.progress,
      MISSION_05.id,
      MISSION_05.xpReward
    );
    expect(first.progress.totalXp).toBe(150);
    expect(second.xpNewlyAwarded).toBe(false);
    expect(second.progress.totalXp).toBe(150);
  });
});

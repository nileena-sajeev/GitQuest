import { describe, expect, it } from 'vitest';
import { dispatchCommand } from '../../engine/dispatcher';
import { generateCommitId } from '../../engine/repository';
import {
  createMission06InitialRepository,
  evaluateMission06,
  MISSION_06_REMOTE_URL,
} from '../mission06';

describe('Mission 06 — Remote Network', () => {
  it('adds and lists remote origin, pushes local commits, fetches, and synchronizes', () => {
    let repo = createMission06InitialRepository();

    const addRemote = dispatchCommand(
      repo,
      `git remote add origin ${MISSION_06_REMOTE_URL}`
    );
    expect(addRemote.success).toBe(true);
    repo = addRemote.repository;
    expect(repo.remotes?.origin).toBe(MISSION_06_REMOTE_URL);

    const listRemote = dispatchCommand(repo, 'git remote -v');
    expect(listRemote.success).toBe(true);
    expect(listRemote.lines.map((l) => l.text).join('\n')).toContain(
      MISSION_06_REMOTE_URL
    );

    const pushRes = dispatchCommand(repo, 'git push -u origin main');
    expect(pushRes.success).toBe(true);
    repo = pushRes.repository;
    expect(repo.remoteBranches?.origin?.main).toBe(repo.branches.main);
    expect(repo.remoteTrackingBranches?.['origin/main']).toBe(repo.branches.main);
    expect(repo.upstreams?.main).toBe('origin/main');

    const fetchRes = dispatchCommand(repo, 'git fetch origin');
    expect(fetchRes.success).toBe(true);
    repo = fetchRes.repository;

    const evaluation = evaluateMission06(repo, {
      remoteVerified: true,
      fetchedRemote: true,
    });
    expect(evaluation.completedCount).toBe(5);
    expect(evaluation.isCompleted).toBe(true);
    expect(evaluation.xpEarned).toBe(150);
  });

  it('rejects non-fast-forward push when remote has diverged commits and integrates via fetch + pull', () => {
    let repo = createMission06InitialRepository();
    repo = dispatchCommand(
      repo,
      `git remote add origin ${MISSION_06_REMOTE_URL}`
    ).repository;

    // Simulate a teammate pushing an incompatible commit to origin/main first
    const baseCommitId = repo.remoteBranches!.origin.main!;
    const teammateCommitId = generateCommitId(99, baseCommitId, 'Teammate commit', [
      'TEAM.md',
    ]);
    repo.remoteCommits!.origin.push({
      id: teammateCommitId,
      message: 'Teammate commit',
      files: ['TEAM.md'],
      parentId: baseCommitId,
      branch: 'main',
      snapshot: {
        'README.md': repo.files['README.md'].content,
        'TEAM.md': '# Team notes\n',
      },
      timestamp: '2026-01-05T00:00:00.000Z',
    });
    repo.remoteBranches!.origin.main = teammateCommitId;

    // Push must be rejected
    const rejectedPush = dispatchCommand(repo, 'git push -u origin main');
    expect(rejectedPush.success).toBe(false);
    expect(rejectedPush.lines.map((l) => l.text).join('\n')).toContain('non-fast-forward');

    // Fetch updates origin/main tracking branch WITHOUT modifying working tree
    const fetched = dispatchCommand(repo, 'git fetch origin');
    expect(fetched.success).toBe(true);
    expect(fetched.repository.remoteTrackingBranches?.['origin/main']).toBe(
      teammateCommitId
    );
    expect(fetched.repository.files['TEAM.md']).toBeUndefined();

    // Pull integrates remote commit cleanly
    const pulled = dispatchCommand(fetched.repository, 'git pull origin main');
    expect(pulled.success).toBe(true);
    expect(pulled.repository.files['TEAM.md']).toBeDefined();

    // Now push succeeds
    const pushedAfterPull = dispatchCommand(pulled.repository, 'git push -u origin main');
    expect(pushedAfterPull.success).toBe(true);
    expect(pushedAfterPull.repository.remoteBranches?.origin?.main).toBe(
      pushedAfterPull.repository.branches.main
    );
  });
});

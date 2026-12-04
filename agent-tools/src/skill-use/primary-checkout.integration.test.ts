/**
 * Which checkouts git lists for the repository. Each test hands the resolver
 * a literal answer from git and proves the paths it returns, or that it
 * refuses.
 */
import { describe, expect, it } from 'vitest';

import { checkoutsFromGit } from './primary-checkout.js';

const PORCELAIN = [
  'worktree /work/primary',
  'HEAD 1111111111111111111111111111111111111111',
  'branch refs/heads/main',
  '',
  'worktree /work/primary/.claude/worktrees/lane',
  'HEAD 2222222222222222222222222222222222222222',
  'branch refs/heads/feat/lane',
  '',
].join('\n');

describe('checkoutsFromGit', () => {
  it('is every worktree git lists, the primary checkout first', () => {
    const checkouts = checkoutsFromGit('/work/primary/.claude/worktrees/lane', () => PORCELAIN);

    expect(checkouts).toEqual(['/work/primary', '/work/primary/.claude/worktrees/lane']);
  });

  it('refuses when git lists no worktree', () => {
    expect(() => checkoutsFromGit('/work/primary', () => '')).toThrow('git listed no worktree');
  });

  it("passes on git's own failure", () => {
    expect(() =>
      checkoutsFromGit('/tmp/elsewhere', () => {
        throw new Error('not a git repository');
      }),
    ).toThrow('not a git repository');
  });
});

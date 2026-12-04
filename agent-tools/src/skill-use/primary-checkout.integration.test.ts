/**
 * Which checkout git names as the repository's primary one. Each test hands
 * the resolver a literal answer from git and proves the path it returns, or
 * that it refuses.
 */
import { describe, expect, it } from 'vitest';

import { primaryCheckoutFromGit } from './primary-checkout.js';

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

describe('primaryCheckoutFromGit', () => {
  it('is the first worktree git lists', () => {
    const primary = primaryCheckoutFromGit('/work/primary/.claude/worktrees/lane', () => PORCELAIN);

    expect(primary).toBe('/work/primary');
  });

  it('refuses when git lists no worktree', () => {
    expect(() => primaryCheckoutFromGit('/work/primary', () => '')).toThrow(
      'git listed no worktree',
    );
  });

  it("passes on git's own failure", () => {
    expect(() =>
      primaryCheckoutFromGit('/tmp/elsewhere', () => {
        throw new Error('not a git repository');
      }),
    ).toThrow('not a git repository');
  });
});

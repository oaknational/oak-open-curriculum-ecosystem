/**
 * The repository's primary checkout, as git names it.
 *
 * @remarks
 * Every worktree of a repository shares one worktree list, and git lists the
 * main worktree first, so from any worktree the first entry is the primary
 * checkout. The `skill-use` topic keeps its logs there and reads its skills
 * from there.
 *
 * This asks git and nothing else. A declared coordination home
 * (`PRACTICE_COORDINATION_HOME`) can name a different repository, and a use
 * log belongs to the repository whose sessions it records, so the
 * coordination-home resolver is not used.
 *
 * @packageDocumentation
 */

import { defaultRunGit, type GitRunner } from '../collaboration-state/coordination-home.js';
import { parseGitWorktreeList } from '../collaboration-state/git-worktree-list.js';

/**
 * Resolve the primary checkout of the repository a directory sits in.
 *
 * @param cwd - The directory git is asked from.
 * @param runGit - Runs git; the real one by default, injected in tests.
 * @returns Absolute path of the primary checkout.
 * @throws When git fails (the directory is in no repository, say), or lists
 *   no worktree. The caller turns a throw into a failed run.
 */
export function primaryCheckoutFromGit(cwd: string, runGit: GitRunner = defaultRunGit): string {
  const [primary] = parseGitWorktreeList(runGit(['worktree', 'list', '--porcelain'], cwd));
  if (primary === undefined) {
    throw new Error('git listed no worktree');
  }
  return primary.path;
}

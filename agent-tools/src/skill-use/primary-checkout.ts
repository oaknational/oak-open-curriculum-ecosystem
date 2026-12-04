/**
 * The repository's checkouts, as git lists them: the primary one first.
 *
 * @remarks
 * Every worktree of a repository shares one worktree list, and git lists the
 * main worktree first, so from any worktree the first entry is the primary
 * checkout. The `skill-use` topic keeps its logs there and reads its skills
 * from there. The other entries are the repository's other worktrees, some
 * inside the primary checkout and some beside it (a lane worktree): a
 * session launched in any of them is a session of the repository.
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
 * List the checkouts of the repository a directory sits in.
 *
 * @param cwd - The directory git is asked from.
 * @param runGit - Runs git; the real one by default, injected in tests.
 * @returns Absolute path of every worktree git lists: the primary checkout
 *   first, then each other worktree, wherever it lies.
 * @throws When git fails (the directory is in no repository, say), or lists
 *   no worktree. The caller turns a throw into a failed run.
 */
export function checkoutsFromGit(
  cwd: string,
  runGit: GitRunner = defaultRunGit,
): readonly string[] {
  const worktrees = parseGitWorktreeList(runGit(['worktree', 'list', '--porcelain'], cwd));
  if (worktrees.length === 0) {
    throw new Error('git listed no worktree');
  }
  return worktrees.map((worktree) => worktree.path);
}

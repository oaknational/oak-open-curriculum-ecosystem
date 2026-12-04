/**
 * The records and the runner the `skill-use` CLI tests share: two sessions of
 * one repository, one started in the primary checkout with a sub-agent, one
 * in a worktree, beside two sessions that must not be read: one of another
 * repository, and one of a sibling directory whose project folder is named
 * like a worktree's.
 */
import { runSkillUseCli, type SkillUseCliResult } from '../cli.js';

import {
  estateFiles,
  HOME,
  PRIMARY_PROJECT,
  PROJECTS,
  REPO,
  WORKTREE_PROJECT,
  type Harness,
} from './in-memory-seams.js';
import {
  assistant,
  call,
  edit,
  launchedIn,
  owner,
  read,
  recordOf,
  shell,
  sidechain,
  typedCommand,
} from './record-entries.js';

/** The session started in the primary checkout. */
export const SESSION_A = 'aaaaaaaa-1111-4111-8111-111111111111';
/** The session started in a worktree. */
const SESSION_B = 'bbbbbbbb-2222-4222-8222-222222222222';
/** The record of the session started in the primary checkout. */
export const RECORD_A = `${PRIMARY_PROJECT}/${SESSION_A}.jsonl`;
/** The record of the session started in a worktree. */
export const RECORD_B = `${WORKTREE_PROJECT}/${SESSION_B}.jsonl`;

/** The canonical text of the `reason` skill, as a record names it. */
export const REASON_TEXT = `${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`;

/** The directory the tests run the CLI from: a worktree, never the primary checkout. */
const WORKTREE = `${REPO}/.claude/worktrees/lane`;

/** The estate and the records of the two sessions, with the two that must not be read. */
export function standardFiles(): [string, string][] {
  return [
    ...estateFiles(),
    [
      RECORD_A,
      recordOf(
        owner(1, typedCommand('ex-reason', 'and then /ex-plan'), 'p-1'),
        assistant(2, call('t1', 'ex-reason')),
        assistant(3, read('t2', REASON_TEXT)),
      ),
    ],
    [
      `${PRIMARY_PROJECT}/${SESSION_A}/subagents/agent-1.jsonl`,
      recordOf(
        sidechain(
          4,
          read('s1', `${REPO}/.claude/skills/ex-reason/SKILL.md`),
          edit('s2', REASON_TEXT),
        ),
      ),
    ],
    [`${PRIMARY_PROJECT}/${SESSION_A}/subagents/agent-1.meta.json`, '{}'],
    [
      RECORD_B,
      recordOf(
        owner(5, 'no skill is named here', 'p-9'),
        assistant(
          6,
          shell('t3', 'cat .agent/skills/planning/plan/SKILL-CANONICAL.md'),
          call('t4', 'ex-gone'),
        ),
      ),
    ],
    [
      `${PROJECTS}/-work-primary2/cccccccc-3333-4333-8333-333333333333.jsonl`,
      recordOf(owner(7, typedCommand('ex-plan'))),
    ],
    [
      `${PROJECTS}/-work-primary-fork/dddddddd-4444-4444-8444-444444444444.jsonl`,
      recordOf(launchedIn('/work/primary-fork'), owner(8, typedCommand('ex-plan'))),
    ],
  ];
}

/** A resolver that fails as git does outside a repository, naming a path the run must not print. */
export const neverResolved = (): readonly string[] => {
  throw new Error(`git was asked for the checkouts of ${WORKTREE}`);
};

/** What a test may change about a run. */
export interface RunOverrides {
  readonly env?: { readonly HOME?: string; readonly CODEX_HOME?: string };
  /** The repository's checkouts as git lists them: the primary one first. */
  readonly resolveCheckouts?: () => readonly string[];
}

/**
 * Run the CLI from the worktree, over a harness, with git answering that the
 * tests' repository is the primary checkout and the only one listed.
 *
 * @param made - The harness whose seams the run uses.
 * @param argv - The topic's arguments.
 * @param overrides - A different environment, or a different answer from git.
 * @returns The CLI's result.
 */
export function run(
  made: Harness,
  argv: readonly string[],
  overrides: RunOverrides = {},
): Promise<SkillUseCliResult> {
  return runSkillUseCli({
    argv,
    cwd: WORKTREE,
    env: overrides.env ?? { HOME },
    resolveCheckouts: overrides.resolveCheckouts ?? (() => [REPO]),
    resolvePath: (from, to) => (to.startsWith('/') ? to : `${from}/${to}`),
    fs: made.fs,
    sink: made.sink,
  });
}

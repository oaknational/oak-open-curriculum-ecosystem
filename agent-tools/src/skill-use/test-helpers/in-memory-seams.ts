/**
 * In-memory seams for the `skill-use` integration tests: one tree of files
 * that the read seam reads and the write seam writes, so a second run sees
 * what the first wrote, and a record of every write and every log held
 * private.
 *
 * Paths in the tree are written with forward slashes. Product code that
 * joins paths with the host's separator is read back through `posixPath`.
 */
import { sep } from 'node:path';

import { err, ok } from '@oaknational/result';

import type { SkillUseFileSystem } from '../file-system.js';
import type { LogSink } from '../log-sink.js';

/** The repository's primary checkout in the tests' tree. */
export const REPO = '/work/primary';
/** The home directory in the tests' tree. */
export const HOME = '/fake-home';
/** The vendor's session-records directory in the tests' tree. */
export const PROJECTS = `${HOME}/.claude/projects`;
/** The project folder the vendor keeps for sessions started in the primary checkout. */
export const PRIMARY_PROJECT = `${PROJECTS}/-work-primary`;
/** The project folder for sessions started in a worktree of the repository. */
export const WORKTREE_PROJECT = `${PROJECTS}/-work-primary--claude-worktrees-lane`;

/** The text of a skill's canonical file, as far as discovery reads it. */
export const CANONICAL_TEXT = '---\nname: x\ndescription: A canonical skill.\n---\n\nbody\n';

const FAMILY_SCHEMA = JSON.stringify({
  $id: 'family-conformance.schema.json',
  $defs: {
    host_values: {
      type: 'object',
      required: ['scope', 'skill_prefix'],
      properties: { scope: { type: 'string' }, skill_prefix: { type: 'string' } },
    },
  },
});

/** The file of a skill's use log in the tests' tree. */
export const logFileOf = (relativeDir: string): string =>
  `${REPO}/.agent/skills/${relativeDir}/logs/use.jsonl`;

/** An estate of two skills, `cognition/reason` and `planning/plan`, under the prefix `ex-`. */
export function estateFiles(): [string, string][] {
  return [
    [`${REPO}/.agent/practice-core/schemas/family-conformance.schema.json`, FAMILY_SCHEMA],
    [`${REPO}/.agent/family/host.json`, JSON.stringify({ scope: '@example', skill_prefix: 'ex-' })],
    [`${REPO}/.agent/skills/cognition/reason/SKILL-CANONICAL.md`, CANONICAL_TEXT],
    [`${REPO}/.agent/skills/planning/plan/SKILL-CANONICAL.md`, CANONICAL_TEXT],
  ];
}

/** What the sink does in one test: the paths git does not ignore (`'every'` for all of them), and the code every write fails with. */
export interface SinkBehaviour {
  readonly notIgnored?: readonly string[] | 'every';
  readonly writeFailure?: string;
  /** The read seam cannot read a compressed file, as on a runtime with no zstd. */
  readonly noZstd?: boolean;
}

/** The seams of one test, the tree they share, and what the sink was asked to do. */
export interface Harness {
  readonly files: Map<string, string>;
  /** The files whose lines fail to read, each with an error that names its path. */
  readonly unreadable: Set<string>;
  /** The files whose read fails part-way, as a truncated file's does, by how many lines are read first. */
  readonly damaged: Map<string, number>;
  /** Every write the sink was asked for, in order. */
  readonly writes: { path: string; text: string }[];
  /** Every log the sink was asked to hold private, in order. */
  readonly held: string[];
  readonly fs: SkillUseFileSystem;
  readonly sink: LogSink;
}

const posixPath = (hostPath: string): string => hostPath.split(sep).join('/');

async function* streamLines(harness: Harness, path: string): AsyncIterable<string> {
  if (harness.unreadable.has(path)) {
    throw Object.assign(new Error(`EIO: i/o error, read '${path}'`), { code: 'EIO' });
  }
  const lines = (harness.files.get(path) ?? '').split('\n');
  const readFirst = harness.damaged.get(path);
  if (readFirst === undefined) {
    yield* lines;
    return;
  }
  yield* lines.slice(0, readFirst);
  throw Object.assign(new Error(`Z_BUF_ERROR: unexpected end of file, read '${path}'`), {
    code: 'Z_BUF_ERROR',
  });
}

/** The names found below a directory: the first segment of each file path under it, with whether more follows. */
function entriesBelow(files: ReadonlyMap<string, string>, directory: string): [string, boolean][] {
  const prefix = `${posixPath(directory)}/`;
  return [...files.keys()]
    .filter((path) => path.startsWith(prefix))
    .map((path) => path.slice(prefix.length).split('/'))
    .map((segments) => [segments[0] ?? '', segments.length > 1]);
}

/**
 * Seams over one in-memory tree.
 *
 * @param seed - The files the tree starts with, by absolute path.
 * @param behaviour - What the sink refuses, if anything.
 * @returns The harness.
 */
export function harness(seed: readonly [string, string][], behaviour: SinkBehaviour = {}): Harness {
  const files = new Map(seed);
  const made: Harness = {
    files,
    unreadable: new Set(),
    damaged: new Map(),
    writes: [],
    held: [],
    fs: {
      readsCompressed: behaviour.noZstd !== true,
      listDirectories: async (directory) => {
        const entries = entriesBelow(files, directory);
        const names = entries.filter(([, nested]) => nested).map(([name]) => name);
        return entries.length === 0 ? undefined : [...new Set(names)];
      },
      listFiles: async (directory) => {
        const entries = entriesBelow(files, directory);
        const names = entries.filter(([, nested]) => !nested).map(([name]) => name);
        return entries.length === 0 ? undefined : names;
      },
      readLines: (path) => streamLines(made, posixPath(path)),
      readText: async (path) => files.get(posixPath(path)),
    },
    sink: {
      checkIgnored: (_repoRoot, relativePath) =>
        behaviour.notIgnored === 'every' || behaviour.notIgnored?.includes(relativePath) === true
          ? { ignored: false, reason: 'git does not ignore it' }
          : { ignored: true },
      write: async (path, text) => {
        made.writes.push({ path, text });
        if (behaviour.writeFailure !== undefined) {
          return err({ code: behaviour.writeFailure });
        }
        files.set(path, text);
        return ok(undefined);
      },
      holdPrivate: async (path) => {
        made.held.push(path);
        return behaviour.writeFailure === undefined
          ? ok(undefined)
          : err({ code: behaviour.writeFailure });
      },
    },
  };
  return made;
}

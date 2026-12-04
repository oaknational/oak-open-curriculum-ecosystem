/**
 * Composition root for the `skill-use` topic.
 *
 * @remarks
 * The vendor's session records in, each skill's use log out (`harvest`); the
 * logs in, counts out (`report`). Parses argv, resolves the checkout and the
 * session-records directory, runs the command over the seams, and translates
 * every outcome into an exit code. No throw escapes (ADR-088).
 *
 * The skills read and the logs written are always the repository's primary
 * checkout's, whichever worktree the command runs in: a log kept per worktree
 * would be lost with the worktree. Git names the primary checkout (the first
 * entry of its worktree list), through the injected resolver; `--repo-root`
 * names another root and git is then not asked. A declared coordination home
 * is not consulted, since it can name a different repository.
 *
 * The session records lie under the home directory, in a folder named for
 * the checkout's path, so neither a record's path nor a project folder's name
 * is ever printed: both name the account. What is printed is counts, skill
 * names, repository-relative paths and error codes.
 *
 * @packageDocumentation
 */

import { resolve } from 'node:path';

import { errorCodeOf } from '../core/error-code.js';
import { projectDirectoryFor } from '../session-metadata/transcript-locator.js';

import { parseArgs, type HarvestOptions, type ReportOptions } from './cli-options.js';
import type { SkillUseFileSystem } from './file-system.js';
import { nodeSkillUseFileSystem } from './file-system-node.js';
import { formatHarvestJson, formatHarvestText } from './harvest-format.js';
import { harvest } from './harvest.js';
import type { LogSink } from './log-sink.js';
import { nodeLogSink } from './log-sink-node.js';
import { formatReportJson, formatReportText } from './report-format.js';
import { readUseReport } from './report-read.js';

/** Inputs for {@link runSkillUseCli}. */
export interface SkillUseCliInput {
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly env: { readonly HOME?: string };
  /**
   * Names the repository's primary checkout, from git. Called only when a
   * command runs without `--repo-root`; it may throw, and a throw is a
   * failed run.
   */
  readonly resolvePrimaryCheckout: () => string;
  readonly fs?: SkillUseFileSystem;
  readonly sink?: LogSink;
  /**
   * Resolves a named directory against the launch directory. The host's own
   * path rule by default; injected so a test's paths mean the same on every
   * host.
   */
  readonly resolvePath?: (from: string, to: string) => string;
  readonly stdout?: Pick<NodeJS.WritableStream, 'write'>;
  readonly stderr?: Pick<NodeJS.WritableStream, 'write'>;
}

/** Result of {@link runSkillUseCli}. */
export interface SkillUseCliResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Execute the `skill-use` CLI.
 *
 * @param input - argv, cwd, env, the primary-checkout resolver, and optional
 *   injected seams and streams.
 * @returns Exit code and captured stdout/stderr.
 */
export async function runSkillUseCli(input: SkillUseCliInput): Promise<SkillUseCliResult> {
  const parsed = parseArgs(input.argv);
  if (!parsed.ok) {
    return emit(input, failure(2, parsed.error));
  }
  const { command } = parsed;
  if (command.kind === 'help') {
    return emit(input, { exitCode: 0, stdout: `${command.text}\n`, stderr: '' });
  }
  try {
    return emit(
      input,
      command.kind === 'harvest'
        ? await runHarvest(input, command.options)
        : await runReport(input, command.options),
    );
  } catch (error) {
    // Every write goes through the sink, which returns its failures, so a
    // throw here is a failed read, and every read precedes the first write.
    return emit(input, failure(1, `a read failed (${codeOf(error)}); nothing was written`));
  }
}

async function runHarvest(
  input: SkillUseCliInput,
  options: HarvestOptions,
): Promise<SkillUseCliResult> {
  const projectsDir = projectsDirOf(input, options.projectsDir);
  if (projectsDir === undefined) {
    return failure(
      2,
      'no session-records directory: pass --projects-dir <dir>, or run with HOME set',
    );
  }
  const repoRoot = primaryCheckoutOf(input, options.repoRoot);
  if (repoRoot === undefined) {
    return UNRESOLVED_CHECKOUT;
  }
  const outcome = await harvest(
    { repoRoot, projectsDir, projectKey: projectKeyOf(repoRoot), dryRun: options.dryRun },
    { fs: input.fs ?? nodeSkillUseFileSystem, sink: input.sink ?? nodeLogSink },
  );
  if (!outcome.ok) {
    return failure(1, outcome.error);
  }
  const format = options.json ? formatHarvestJson : formatHarvestText;
  return { exitCode: 0, stdout: format(outcome.value), stderr: '' };
}

async function runReport(
  input: SkillUseCliInput,
  options: ReportOptions,
): Promise<SkillUseCliResult> {
  const repoRoot = primaryCheckoutOf(input, options.repoRoot);
  if (repoRoot === undefined) {
    return UNRESOLVED_CHECKOUT;
  }
  const { session, since, skill } = options;
  const outcome = await readUseReport(
    { repoRoot, session, since, skill },
    input.fs ?? nodeSkillUseFileSystem,
  );
  if (!outcome.ok) {
    return failure(outcome.exitCode, outcome.error);
  }
  const format = options.json ? formatReportJson : formatReportText;
  return { exitCode: 0, stdout: format(outcome.view), stderr: '' };
}

const UNRESOLVED_CHECKOUT: SkillUseCliResult = failure(
  1,
  'cannot resolve the primary checkout from git: run inside the repository, or pass --repo-root <dir>',
);

/** The checkout to use: the one named, or the one git names; `undefined` when git cannot say. */
function primaryCheckoutOf(input: SkillUseCliInput, named: string | undefined): string | undefined {
  if (named !== undefined) {
    return (input.resolvePath ?? resolve)(input.cwd, named);
  }
  try {
    return input.resolvePrimaryCheckout();
  } catch {
    return undefined;
  }
}

/** The session-records directory: the one named, or the vendor's under the home directory. */
function projectsDirOf(input: SkillUseCliInput, named: string | undefined): string | undefined {
  if (named !== undefined) {
    return (input.resolvePath ?? resolve)(input.cwd, named);
  }
  const home = input.env.HOME;
  return home === undefined || home.length === 0 ? undefined : `${home}/.claude/projects`;
}

/** The name of the vendor's project folder for a working directory. */
function projectKeyOf(directory: string): string {
  const folder = projectDirectoryFor({ home: '', cwd: directory });
  return folder.slice(folder.lastIndexOf('/') + 1);
}

/** A caught failure's error code: its message can name a path, so only a code is shown. */
function codeOf(cause: unknown): string {
  return cause instanceof Error ? (errorCodeOf(cause) ?? cause.name) : 'unknown failure';
}

function failure(exitCode: 1 | 2, message: string): SkillUseCliResult {
  return { exitCode, stdout: '', stderr: `${message}\n` };
}

function emit(input: SkillUseCliInput, result: SkillUseCliResult): SkillUseCliResult {
  if (result.stdout.length > 0) {
    input.stdout?.write(result.stdout);
  }
  if (result.stderr.length > 0) {
    input.stderr?.write(result.stderr);
  }
  return result;
}

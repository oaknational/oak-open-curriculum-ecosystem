/**
 * IO ports and run-input contract for `agent-tools mcp-conformance`
 * (MCP-189). A contract-only module: the orchestration (`report.ts`,
 * `run-suite.ts`) and the adapters (`node-io.ts`, `load-baselines.ts`)
 * both depend on these shapes, never on each other.
 */
import { type Result } from '@oaknational/result';

import { type Baseline } from './baseline-schema.js';
import {
  type ConformanceMode,
  type ConformanceOperation,
  type ConformanceRunName,
  type ConformanceSuite,
} from './types.js';
import { type ServerVersionRead } from './server-version.js';

/**
 * How a baseline arrived for one suite: loaded and valid, or present but
 * unusable (with the true cause — JSON syntax, schema rejection, identity
 * mismatch, or a non-absent read error). An ABSENT baseline is the absence
 * of an entry, so "file missing" and "file broken" are never conflated.
 */
export type BaselineLoadOutcome =
  | { readonly kind: 'loaded'; readonly baseline: Baseline }
  | { readonly kind: 'invalid'; readonly reason: string };

/** What a completed child run yields, whatever its exit code. */
export interface McpjamSpawnResult {
  readonly exitCode: number | undefined;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * The spawn seam: run the lockfile-installed mcpjam bin with `args`.
 * `err` means launch failure (ENOENT, signal, timeout) — never a failing
 * suite, which completes with `exitCode: 1` and full stdout.
 */
export type McpjamRunner = (args: readonly string[]) => Result<McpjamSpawnResult, Error>;

/** Outcome of one raw-report retention attempt. */
export type RetentionOutcome =
  | { readonly ok: true; readonly reportedPath: string }
  | { readonly ok: false; readonly error: string };

/** IO seam for the orchestration: the version read, spawn and raw-report retention. */
export interface McpConformanceIo {
  /**
   * Read the target's server version (`server-version.ts`). Called once, after
   * baseline entry validation and before the first vendor run.
   */
  readonly readServerVersion: (target: string) => Promise<ServerVersionRead>;
  readonly runMcpjam: McpjamRunner;
  /**
   * Persist one run's raw stdout verbatim (the client id apart, see
   * `redact.ts`), as `<run name>.json`. A retention failure is loud in
   * the outcome but does not abort the suite — the parse still proceeds
   * from the in-memory stdout so the operator sees both problems at once.
   */
  readonly retainRawReport: (run: ConformanceRunName, content: string) => RetentionOutcome;
}

export interface McpConformanceRunInput {
  readonly target: string;
  readonly operation: ConformanceOperation;
  readonly mode: ConformanceMode;
  /** The suites asked for; each is planned as one run per protocol revision. */
  readonly suites: readonly ConformanceSuite[];
  /** Per-run baseline load outcomes; an absent entry means no baseline file. */
  readonly baselines: Readonly<Partial<Record<ConformanceRunName, BaselineLoadOutcome>>>;
  readonly credentialsFile?: string;
  /**
   * The pre-registered public OAuth client an unattended plan with oauth
   * uses. Required for such a plan. It goes to the vendor as `--client-id`
   * and nowhere else: `runMcpConformance` replaces it with a fixed marker in
   * everything the vendor returns (`redact.ts`), so no raw report, summary
   * or printed line holds it.
   */
  readonly oauthClientId?: string;
}

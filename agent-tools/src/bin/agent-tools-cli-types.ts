import type { Result } from '@oaknational/result';

import type { AgentIdentityCliEnvironment } from './agent-identity-cli.js';
import type { CollaborationStateEnvironment } from '../collaboration-state/types.js';
import type { CommitQueueRegistry } from '../commit-queue/types.js';

export type AgentToolsEnvironment = AgentIdentityCliEnvironment &
  CollaborationStateEnvironment & {
    /** User home directory — locates per-user surfaces such as vendor session transcripts. */
    readonly HOME?: string;
    /** The Codex home the operator names, which `skill-use` reads Codex session records from. */
    readonly CODEX_HOME?: string;
    /** Declared cross-repository coordination home, consumed at the CLI composition edge. */
    readonly PRACTICE_COORDINATION_HOME?: string;
  };

export interface AgentToolsCliInput {
  readonly argv: readonly string[];
  readonly env: AgentToolsEnvironment;
  readonly cwd: string;
  readonly repoRoot?: string;
  readonly readCommitQueueRegistry?: (
    registryPath: string,
  ) => Promise<Result<CommitQueueRegistry, Error>>;
  /**
   * Stdin stream for topics that read from it (e.g. `codex-exec last-message`).
   * Defaults to `process.stdin` when not provided. Tests inject a fake stream.
   */
  readonly stdin?: NodeJS.ReadableStream;
  /**
   * Stdout stream for topics that need to emit while still running.
   * Defaults to buffered output when not provided.
   */
  readonly stdout?: Pick<NodeJS.WritableStream, 'write'>;
}

export interface AgentToolsCliResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

import { execFileSync, spawnSync } from 'node:child_process';
export { listAgentShortIds, resolveAgentJsonlPath } from './runtime-agent-index.js';
export { readAgentEvents } from './runtime-agent-events.js';
export function repoRoot(): string {
  try {
    // git by name, with PATH as the trust root (the Sonar disposition
    // policy's S4036 section).
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
    }).trim();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Unable to determine repository root from '${process.cwd()}': ${message}`, {
      cause: error,
    });
  }
}
/**
 * Run a git subcommand in `repoPath` and return its trimmed stdout, or the
 * empty string when git does not answer: a non-zero exit, or a git that
 * could not start.
 */
export function runGit(repoPath: string, args: string[]): string {
  const result = spawnSync('git', ['-C', repoPath, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return result.status === 0 ? result.stdout.trimEnd() : '';
}
export function formatTimestamp(timestampMs: number): string {
  return new Date(timestampMs)
    .toISOString()
    .replace('T', ' ')
    .replace(/\.\d{3}Z$/, ' UTC');
}

export function nonEmptyLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);
}

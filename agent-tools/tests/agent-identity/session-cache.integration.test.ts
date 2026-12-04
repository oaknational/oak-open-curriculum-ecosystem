import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { runAgentIdentityCli } from '../../src/bin/agent-identity-cli';
import { planClaudeSessionIdentityHook } from '../../src/claude/session-identity-hook';
import { deriveIdentity } from '../../src/core/agent-identity';

/** The one `export NAME='value'` line the hook appends to the Claude env file. */
const EXPORT_LINE = /^export ([A-Z_]+)='([^']*)'\n$/u;

describe('agent identity session cache', () => {
  it('re-derives the same identity from the Claude hook-emitted seed alone (no pinned name)', () => {
    // The hook emits only the seed (PDR-027, 2026-08-24 amendment); the CLI
    // must reach the exact identity the hook displayed by derivation,
    // proving no pinned-name cache is needed for hook/CLI coherence.
    const sessionId = 'claude-session-cache-seed';
    const expected = deriveIdentity(sessionId);
    const plan = planClaudeSessionIdentityHook({
      stdinText: JSON.stringify({ session_id: sessionId }),
      environment: { CLAUDE_ENV_FILE: '/repo/claude-env-file' },
    });
    const exportLine = String(plan.envFileWrite?.appendLine);

    expect(plan.hookOutput.hookSpecificOutput?.additionalContext).toContain(expected.displayName);
    expect(exportLine).toMatch(EXPORT_LINE);

    // Read the line as the shell that sources the env file would.
    const result = runAgentIdentityCli({
      argv: ['--platform', 'claude-code', '--format', 'json'],
      env: { [exportLine.replace(EXPORT_LINE, '$1')]: exportLine.replace(EXPORT_LINE, '$2') },
    });

    expect(JSON.parse(result.stdout)).toEqual({
      ...expected,
      seedDigest: createHash('sha256').update(sessionId).digest('hex'),
    });
  });
});

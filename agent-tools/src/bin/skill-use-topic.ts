import { runSkillUseCli } from '../skill-use/cli.js';
import { primaryCheckoutFromGit } from '../skill-use/primary-checkout.js';
import { OutputBuffer } from './agent-tools-cli-topics.js';
import type { AgentToolsCliInput, AgentToolsCliResult } from './agent-tools-cli-types.js';

/**
 * The `skill-use` topic's handler for the unified entrypoint.
 *
 * @remarks
 * The topic reads skills from, and keeps its logs in, the repository's
 * primary checkout. Git names it, and is asked only when a command needs it:
 * help and usage errors never run git. The dispatcher's `repoRoot` is not
 * consulted: other topics read it as the coordination home, which can be a
 * different repository, and this topic's own `--repo-root` is the override.
 */
export async function runSkillUseTopic(
  input: AgentToolsCliInput,
  args: readonly string[],
): Promise<AgentToolsCliResult> {
  const stdout = new OutputBuffer();
  const stderr = new OutputBuffer();
  return runSkillUseCli({
    argv: args,
    cwd: input.cwd,
    env: input.env,
    resolvePrimaryCheckout: () => primaryCheckoutFromGit(input.cwd),
    stdout,
    stderr,
  });
}

/**
 * The unified `agent-tools` CLI's usage text: the topics it dispatches, in
 * the order they are listed to the reader.
 *
 * @returns The usage text, without a final line break.
 */
export function usage(): string {
  return [
    'Usage: agent-tools <topic> [action] [options]',
    '',
    'Topics:',
    '  agent-identity',
    '  arc-metrics',
    '  collaboration-state',
    '  commit-queue',
    '  branch-touched-files',
    '  context-cost',
    '  coordination',
    '  session-metadata',
    '  codex-exec',
    '  merge-bot',
    '  pr',
    '  pr-watch',
    '  review-cost',
    '  skill-evals',
    '  skill-use',
    '  spawn',
  ].join('\n');
}

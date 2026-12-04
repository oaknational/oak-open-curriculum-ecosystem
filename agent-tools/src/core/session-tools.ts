/** Identify compact helper agents that should not be listed in summaries. */
export function shouldSkipCompactAgent(agentId: string): boolean {
  return agentId.includes('compact');
}

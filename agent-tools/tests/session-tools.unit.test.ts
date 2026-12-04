import { describe, expect, it } from 'vitest';

import { shouldSkipCompactAgent } from '../src/core/session-tools';

describe('session tools', () => {
  it('skips compact subagents consistently', () => {
    expect(shouldSkipCompactAgent('agent-compact-abc123')).toBe(true);
    expect(shouldSkipCompactAgent('agent-a1234567')).toBe(false);
  });
});

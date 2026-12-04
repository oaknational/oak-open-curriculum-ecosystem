import { describe, expect, it } from 'vitest';

import { ruleNameRefusal } from './rule-name.js';

const REASON =
  'not a rule basename (lowercase letters and digits in single-hyphen groups: one path segment, no dot segment, no .md suffix)';

describe('ruleNameRefusal', () => {
  it.each(['alpha', 'no-type-shortcuts', 'a1-b2', 'x'])('admits %j', (name) => {
    expect(ruleNameRefusal(name)).toBeUndefined();
  });

  it.each([
    'Alpha',
    'a_b',
    'a--b',
    '-a',
    'a-',
    'a b',
    'a|b',
    'al`pha',
    'a\nb',
    'a/b',
    String.raw`a\b`,
    '/abs',
    '',
    '.',
    '..',
    'alpha.md',
  ])('refuses %j, quoting the name', (name) => {
    expect(ruleNameRefusal(name)).toBe(`${JSON.stringify(name)}: ${REASON}`);
  });
});

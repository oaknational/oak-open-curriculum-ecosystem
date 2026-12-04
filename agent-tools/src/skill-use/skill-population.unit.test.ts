/**
 * Which skill a typed or called name refers to, and which skills' folders the
 * paths in a text point into. Each test proves the answer for a literal name
 * or text against a literal population.
 */
import { describe, expect, it } from 'vitest';

import { skillNamed, skillPopulation, skillsInPaths } from './skill-population.js';

const population = skillPopulation('ex-', [
  { id: 'reason', relativeDir: 'cognition/reason' },
  { id: 'plan', relativeDir: 'planning/plan' },
  { id: 'start-right', relativeDir: 'start-right' },
]);

describe('skillNamed', () => {
  it('reads a name that carries the prefix as the skill it names', () => {
    expect(skillNamed(population, 'ex-reason')).toEqual({ kind: 'skill', id: 'reason' });
  });

  it('reads a name that carries the prefix and names no skill now as such, by the name', () => {
    expect(skillNamed(population, 'ex-renamed-away')).toEqual({
      kind: 'not-a-skill-now',
      name: 'ex-renamed-away',
    });
  });

  it.each(['reason', 'clear', 'vendor:deploy', 'next-reason', ''])(
    'reads %j, which does not carry the prefix, as no concern of this estate',
    (name) => {
      expect(skillNamed(population, name)).toEqual({ kind: 'other' });
    },
  );

  it("reads a plugin's skill, named with the plugin and a colon, as no concern of this estate even when the plugin's name carries the prefix", () => {
    expect(skillNamed(population, 'ex-vendor:ex-reason')).toEqual({ kind: 'other' });
  });
});

describe('skillsInPaths', () => {
  it.each([
    ['its canonical folder', '/work/primary/.agent/skills/cognition/reason/SKILL-CANONICAL.md'],
    ['a relative canonical path', '.agent/skills/cognition/reason/references/method.md'],
    [
      'a concern it has since left',
      '/work/primary/.agent/skills/thinking/reason/SKILL-CANONICAL.md',
    ],
    ['the root, where it once sat', '.agent/skills/reason/SKILL-CANONICAL.md'],
    ['one adapter folder', '/work/primary/.claude/skills/ex-reason/SKILL.md'],
    ['the other adapter folder', '.agents/skills/ex-reason/SKILL.md'],
    [
      'a worktree of the repository',
      '/work/primary/.claude/worktrees/lane/.agent/skills/cognition/reason/a.md',
    ],
    ['the folder itself', '.agent/skills/cognition/reason'],
    ['the folder itself, with a trailing slash', '.agent/skills/cognition/reason/'],
  ])('finds the skill in a path into %s', (_where, path) => {
    expect(skillsInPaths(population, path)).toEqual(['reason']);
  });

  it.each([
    ['its evals', '.agent/skills/cognition/reason/evals/evals.json'],
    ['its use log', '/work/primary/.agent/skills/cognition/reason/logs/use.jsonl'],
    ['a file that only starts with its name', '.agent/skills/start-right.md'],
    [
      'a folder that only starts with its name',
      '.agent/skills/cognition/reasoning/SKILL-CANONICAL.md',
    ],
    ['a folder outside the skills roots', '/work/primary/cognition/reason/SKILL-CANONICAL.md'],
    ['a root that only ends like a skills root', 'my.agent/skills/reason/SKILL-CANONICAL.md'],
    ['a skills root with no skill below it', 'ls .agent/skills/'],
  ])('finds no skill in a path into %s', (_where, path) => {
    expect(skillsInPaths(population, path)).toEqual([]);
  });

  it('reads the first segment that names a skill, whatever follows it', () => {
    expect(skillsInPaths(population, '.agent/skills/plan/reason/notes.md')).toEqual(['plan']);
  });

  it('finds each skill once across the paths of a shell command, in the order met', () => {
    const command = [
      'cat .agent/skills/cognition/reason/SKILL-CANONICAL.md',
      '"/work/primary/.claude/skills/ex-plan/SKILL.md"',
      '.agent/skills/cognition/reason/references/method.md',
      "| grep -c 'x' > /tmp/out; ls .agent/skills/start-right/evals",
    ].join(' ');

    expect(skillsInPaths(population, command)).toEqual(['reason', 'plan']);
  });
});

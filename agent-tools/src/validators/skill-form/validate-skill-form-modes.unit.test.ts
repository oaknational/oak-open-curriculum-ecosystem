/**
 * Unit tests for the modes a skill declares and the description bound they
 * decide: what was read about one skill goes in, its findings come out.
 *
 * @remarks
 * The two bounds are written here as the numbers in the estate's rule
 * (`.agent/rules/skill-naming-and-description-quality.md`: 250 characters for
 * a skill, 400 for one that declares two or more modes), so these tests hold
 * the product to the rule and never to its own constants.
 */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  declaredModePaths,
  isModePath,
  type ModesObservation,
} from './validate-skill-form-modes.js';
import { findSkillFormFindings, type SkillObservation } from './validate-skill-form-standards.js';

/** The text of an `evals.json` the eval runner reads, so that no finding here is about evals. */
const RUNNABLE_EVALS = JSON.stringify({
  skill_name: 'a-skill',
  evals: [
    {
      id: 1,
      prompt: 'Do the thing.',
      expected_output: 'The thing is done.',
      assertions: ['The thing is done.'],
    },
  ],
});

const CANONICAL_FILE = '.agent/skills/a-concern/a-skill/SKILL-CANONICAL.md';

/** Two declared modes, each a regular file. */
const TWO_MODE_FILES: ModesObservation = {
  kind: 'declared',
  entries: [
    { path: 'references/first.md', found: 'file' },
    { path: 'references/second.md', found: 'file' },
  ],
};

/** The observation of a skill with a description of the given length and the given modes. */
function observe(descriptionLength: number, modes: ModesObservation): SkillObservation {
  return {
    canonicalPath: CANONICAL_FILE,
    frontmatter: ok({ name: 'a-skill', description: 'a'.repeat(descriptionLength) }),
    modes,
    size: { lineCount: 10, bodyCharacterCount: 100 },
    evals: {
      kind: 'evals-json',
      text: RUNNABLE_EVALS,
      triggersText: undefined,
      retainedResultCount: 1,
    },
  };
}

/** The standards the findings on one observation name, in the order reported. */
function standardsOf(observation: SkillObservation): string[] {
  return findSkillFormFindings(observation, 'example-').map((finding) => finding.standard);
}

describe('findSkillFormFindings: the description bound of a skill that declares modes', () => {
  it('accepts 400 characters when two declared modes are both regular files', () => {
    expect(standardsOf(observe(400, TWO_MODE_FILES))).toEqual([]);
  });

  it('reports 401 characters, with its length and the limit', () => {
    const findings = findSkillFormFindings(observe(401, TWO_MODE_FILES), 'example-');

    expect(findings.map((finding) => finding.standard)).toEqual(['description-length']);
    expect(findings[0]?.measured).toContain('401');
    expect(findings[0]?.limit).toMatch(/^400 /u);
  });

  it('accepts 400 characters when three declared modes are all regular files', () => {
    const three: ModesObservation = {
      kind: 'declared',
      entries: [...TWO_MODE_FILES.entries, { path: 'references/third.md', found: 'file' }],
    };

    expect(standardsOf(observe(400, three))).toEqual([]);
  });

  it.each([
    ['the same path twice', 'references/first.md'],
    ['two paths that differ only in letter case', 'references/FIRST.md'],
  ])('holds a skill that declares %s to 250 characters', (_what, second) => {
    const repeated: ModesObservation = {
      kind: 'declared',
      entries: [
        { path: 'references/first.md', found: 'file' },
        { path: second, found: 'file' },
      ],
    };

    expect(standardsOf(observe(251, repeated))).toEqual([
      'description-length',
      'modes-at-least-two',
    ]);
  });

  it('reports the count before the files when one declared mode is not a file', () => {
    const oneAbsent: ModesObservation = {
      kind: 'declared',
      entries: [{ path: 'references/only.md', found: 'absent' }],
    };

    expect(standardsOf(observe(10, oneAbsent))).toEqual(['modes-at-least-two', 'modes-are-files']);
  });

  it('reports the modes after the compatibility', () => {
    const observation: SkillObservation = {
      canonicalPath: CANONICAL_FILE,
      frontmatter: ok({ name: 'a-skill', description: 'Does a thing.', compatibility: ' ' }),
      modes: { kind: 'declared', entries: [] },
      size: { lineCount: 10, bodyCharacterCount: 100 },
      evals: {
        kind: 'evals-json',
        text: RUNNABLE_EVALS,
        triggersText: undefined,
        retainedResultCount: 1,
      },
    };

    expect(standardsOf(observation)).toEqual(['compatibility-not-empty', 'modes-at-least-two']);
  });

  it('holds a skill that declares one mode to 250 characters, and reports the declaration', () => {
    const oneMode: ModesObservation = {
      kind: 'declared',
      entries: [{ path: 'references/only.md', found: 'file' }],
    };

    expect(standardsOf(observe(251, oneMode))).toEqual([
      'description-length',
      'modes-at-least-two',
    ]);
    expect(standardsOf(observe(250, oneMode))).toEqual(['modes-at-least-two']);
  });

  it('reports a declaration that names no path at all, and holds the skill to 250 characters', () => {
    expect(standardsOf(observe(250, { kind: 'declared', entries: [] }))).toEqual([
      'modes-at-least-two',
    ]);
    expect(standardsOf(observe(251, { kind: 'declared', entries: [] }))).toEqual([
      'description-length',
      'modes-at-least-two',
    ]);
  });

  it.each(['absent', 'directory', 'other', 'not-a-mode-path'] as const)(
    'holds the skill to 250 characters when a declared mode is %s, and names that path',
    (found) => {
      const modes: ModesObservation = {
        kind: 'declared',
        entries: [
          { path: 'references/first.md', found: 'file' },
          { path: 'references/second.md', found },
        ],
      };

      const findings = findSkillFormFindings(observe(251, modes), 'example-');

      expect(findings.map((finding) => finding.standard)).toEqual([
        'description-length',
        'modes-are-files',
      ]);
      expect(findings[0]?.limit).toContain('250');
      expect(findings[1]?.measured).toContain('references/second.md');
      expect(findings[1]?.measured).not.toContain('references/first.md');
    },
  );
});

describe('declaredModePaths', () => {
  it('is undefined where the metadata holds no modes key', () => {
    expect(declaredModePaths(undefined)).toBeUndefined();
    expect(declaredModePaths({ version: '1' })).toBeUndefined();
  });

  it('splits the value on white space, in order', () => {
    expect(declaredModePaths({ modes: ' references/a.md\n  references/b.md ' })).toEqual([
      'references/a.md',
      'references/b.md',
    ]);
  });

  it('is empty where the key holds only white space', () => {
    expect(declaredModePaths({ modes: '  ' })).toEqual([]);
  });
});

describe('isModePath', () => {
  it.each(['references/a.md', 'references/stages/a.md', 'references/a..b.md'])(
    'accepts %s',
    (path) => {
      expect(isModePath(path)).toBe(true);
    },
  );

  it.each([
    '../other/references/a.md',
    'references/../../a.md',
    'references/../references/a.md',
    '/references/a.md',
    './references/a.md',
    'references//a.md',
    'references/a.md/',
    String.raw`references\..\a.md`,
    'references/a.json',
    'SKILL-CANONICAL.md',
    'evals/evals.json',
    'a.md',
  ])('refuses %s', (path) => {
    expect(isModePath(path)).toBe(false);
  });
});

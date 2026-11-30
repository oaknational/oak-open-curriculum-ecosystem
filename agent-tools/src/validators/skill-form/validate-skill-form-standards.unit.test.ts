/**
 * Unit tests for the skill form standards: what was read about one skill goes
 * in, its findings come out.
 *
 * @remarks
 * Every boundary input is built from the exported limits, so each test states
 * the relation (at the limit passes, one character over is a finding) and
 * never the number. A finding is read by the standard it names and by the
 * values it carries, never by its prose.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { EvalsObservation } from './validate-skill-form-evals.js';
import {
  MAX_COMPATIBILITY_CHARACTERS,
  MAX_DESCRIPTION_CHARACTERS,
  MAX_NAME_CHARACTERS,
  findSkillFormFindings,
  type SkillObservation,
} from './validate-skill-form-standards.js';

/** What a test says about one skill before it becomes an observation. */
interface SkillInput {
  /** The name of the directory that holds the canonical file. */
  readonly directory: string;
  /** The frontmatter `name`. */
  readonly name: string;
  /** The frontmatter `description`. */
  readonly description: string;
  /** What the skill's directory holds under the name `evals`. */
  readonly evals: EvalsObservation;
}

/** A skill that meets every standard and has no evals folder. */
const CONFORMING: SkillInput = {
  directory: 'a-skill',
  name: 'a-skill',
  description: 'Does one thing. Use when that thing is needed.',
  evals: { kind: 'no-evals-directory' },
};

/** The path of the evals file of the skill in the directory `a-skill`. */
const EVALS_FILE = '.agent/skills/a-concern/a-skill/evals/evals.json';

/** The observation of a skill whose frontmatter the reader accepted. */
function observe(input: SkillInput): SkillObservation {
  return {
    canonicalPath: `.agent/skills/a-concern/${input.directory}/SKILL-CANONICAL.md`,
    frontmatter: ok({ name: input.name, description: input.description }),
    evals: input.evals,
  };
}

/** The standards the findings for one skill name. */
function standardsBroken(input: SkillInput): string[] {
  return findSkillFormFindings(observe(input)).map((finding) => finding.standard);
}

/** The observation of the conforming skill when it declares a `compatibility`. */
function observeDeclaring(compatibility: string): SkillObservation {
  return {
    canonicalPath: `.agent/skills/a-concern/${CONFORMING.directory}/SKILL-CANONICAL.md`,
    frontmatter: ok({
      name: CONFORMING.name,
      description: CONFORMING.description,
      compatibility,
    }),
    evals: CONFORMING.evals,
  };
}

describe('findSkillFormFindings', () => {
  it('finds nothing in a skill that meets every standard and has no evals folder', () => {
    expect(findSkillFormFindings(observe(CONFORMING))).toEqual([]);
  });

  it('reports a frontmatter the reader refused, at the canonical file, with the reason', () => {
    const reason = 'name: Invalid input: expected string, received undefined';
    const canonicalPath = '.agent/skills/a-skill/SKILL-CANONICAL.md';

    const findings = findSkillFormFindings({
      canonicalPath,
      frontmatter: err(reason),
      evals: { kind: 'no-evals-directory' },
    });

    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      file: canonicalPath,
      standard: 'frontmatter-readable',
      measured: reason,
    });
  });

  it.each(['Bad-Name', '-leading', 'trailing-', 'dou--bled', 'under_score', 'two words', 'café'])(
    'reports the name %j, which is not lowercase letters and digits joined by single hyphens',
    (name) => {
      const findings = findSkillFormFindings(observe({ ...CONFORMING, directory: name, name }));

      expect(findings.map((finding) => finding.standard)).toEqual(['name-format']);
      expect(findings[0]?.measured).toContain(name);
    },
  );

  it.each(['a', 'skill-2', '0-start', 'one-two-three'])('accepts the name %j', (name) => {
    expect(standardsBroken({ ...CONFORMING, directory: name, name })).toEqual([]);
  });

  it('accepts a name exactly at the length limit', () => {
    const name = 'a'.repeat(MAX_NAME_CHARACTERS);

    expect(standardsBroken({ ...CONFORMING, directory: name, name })).toEqual([]);
  });

  it('reports a name one character over the limit, with its length and the limit', () => {
    const name = 'a'.repeat(MAX_NAME_CHARACTERS + 1);

    const findings = findSkillFormFindings(observe({ ...CONFORMING, directory: name, name }));

    expect(findings.map((finding) => finding.standard)).toEqual(['name-length']);
    expect(findings[0]?.measured).toContain(String(MAX_NAME_CHARACTERS + 1));
    expect(findings[0]?.limit).toContain(String(MAX_NAME_CHARACTERS));
  });

  it('reports a name that is not the name of its directory, naming both', () => {
    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, directory: 'the-directory', name: 'the-name' }),
    );

    expect(findings.map((finding) => finding.standard)).toEqual(['name-matches-directory']);
    expect(findings[0]?.measured).toContain('the-name');
    expect(findings[0]?.limit).toContain('the-directory');
  });

  it('reports a description that is only white space', () => {
    expect(standardsBroken({ ...CONFORMING, description: ' \n\t ' })).toEqual([
      'description-not-empty',
    ]);
  });

  it('accepts a description exactly at the length limit', () => {
    const description = 'a'.repeat(MAX_DESCRIPTION_CHARACTERS);

    expect(standardsBroken({ ...CONFORMING, description })).toEqual([]);
  });

  it('reports a description one character over the limit, with its length and the limit', () => {
    const description = 'a'.repeat(MAX_DESCRIPTION_CHARACTERS + 1);

    const findings = findSkillFormFindings(observe({ ...CONFORMING, description }));

    expect(findings.map((finding) => finding.standard)).toEqual(['description-length']);
    expect(findings[0]?.measured).toContain(String(MAX_DESCRIPTION_CHARACTERS + 1));
    expect(findings[0]?.limit).toContain(String(MAX_DESCRIPTION_CHARACTERS));
  });

  it('measures the description as the reader returned it, surrounding white space included', () => {
    const description = `${'a'.repeat(MAX_DESCRIPTION_CHARACTERS)} `;

    expect(standardsBroken({ ...CONFORMING, description })).toEqual(['description-length']);
  });

  it('counts a character outside the Basic Multilingual Plane as one character', () => {
    const description = '\u{1F600}'.repeat(MAX_DESCRIPTION_CHARACTERS);

    expect(standardsBroken({ ...CONFORMING, description })).toEqual([]);
  });

  it('accepts a compatibility exactly at the length limit', () => {
    const compatibility = 'a'.repeat(MAX_COMPATIBILITY_CHARACTERS);

    expect(findSkillFormFindings(observeDeclaring(compatibility))).toEqual([]);
  });

  it('reports a compatibility one character over the limit, with its length and the limit', () => {
    const compatibility = 'a'.repeat(MAX_COMPATIBILITY_CHARACTERS + 1);

    const findings = findSkillFormFindings(observeDeclaring(compatibility));

    expect(findings.map((finding) => finding.standard)).toEqual(['compatibility-length']);
    expect(findings[0]?.measured).toContain(String(MAX_COMPATIBILITY_CHARACTERS + 1));
    expect(findings[0]?.limit).toContain(String(MAX_COMPATIBILITY_CHARACTERS));
  });

  it('measures the compatibility as the reader returned it, surrounding white space included', () => {
    const compatibility = `${'a'.repeat(MAX_COMPATIBILITY_CHARACTERS)} `;

    const findings = findSkillFormFindings(observeDeclaring(compatibility));

    expect(findings.map((finding) => finding.standard)).toEqual(['compatibility-length']);
  });

  it('reports an evals folder that holds no evals.json, at the path of the missing file', () => {
    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, evals: { kind: 'evals-json-absent' } }),
    );

    expect(findings.map((finding) => [finding.file, finding.standard])).toEqual([
      [EVALS_FILE, 'evals-json-present'],
    ]);
  });

  it('accepts an evals folder whose evals.json parses as JSON', () => {
    const evals: EvalsObservation = { kind: 'evals-json', text: '{ "evals": [] }' };

    expect(standardsBroken({ ...CONFORMING, evals })).toEqual([]);
  });

  it('reports an evals.json that does not parse as JSON, at the path of that file', () => {
    const evals: EvalsObservation = { kind: 'evals-json', text: '{ "evals": [' };

    const findings = findSkillFormFindings(observe({ ...CONFORMING, evals }));

    expect(findings.map((finding) => [finding.file, finding.standard])).toEqual([
      [EVALS_FILE, 'evals-json-parses'],
    ]);
  });

  it('reports every standard a skill breaks, not only the first', () => {
    const standards = standardsBroken({
      directory: 'the-directory',
      name: 'Bad--Name',
      description: 'a'.repeat(MAX_DESCRIPTION_CHARACTERS + 1),
      evals: { kind: 'evals-json-absent' },
    });

    expect(new Set(standards)).toEqual(
      new Set([
        'name-format',
        'name-matches-directory',
        'description-length',
        'evals-json-present',
      ]),
    );
  });
});

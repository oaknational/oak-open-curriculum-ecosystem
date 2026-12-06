/**
 * Unit tests for the skill form standards: what was read about one skill goes
 * in, its findings come out.
 *
 * @remarks
 * The limits on the name and the compatibility are written here as the
 * numbers in the Agent Skills specification's own sentences
 * (https://agentskills.io/specification: "Must be 1-64 characters", "Must be
 * 1-500 characters if provided"). The limit on the description is the
 * estate's rule (`.agent/rules/skill-naming-and-description-quality.md`: 250
 * characters), which is inside the specification's 1024. So these tests hold
 * the product to those sources and never to its own constants. A finding is read by the standard it names and by the
 * values it carries, never by its prose.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { SkillEvalsFixture, TriggerExample } from '../../skill-evals/fixture.js';

import type { EvalsObservation } from './validate-skill-form-evals.js';
import { findSkillFormFindings, type SkillObservation } from './validate-skill-form-standards.js';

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

/**
 * The estate prefix these skills are judged under. It is eight characters
 * long, so a product that assumed a prefix of another length fails here.
 */
const PREFIX = 'example-';

/** The canonical file of the skill in the directory `a-skill`. */
const CANONICAL_FILE = '.agent/skills/a-concern/a-skill/SKILL-CANONICAL.md';

/** The entry named `evals` of the skill in the directory `a-skill`. */
const EVALS_ENTRY = '.agent/skills/a-concern/a-skill/evals';

/** The evals file of the skill in the directory `a-skill`. */
const EVALS_FILE = '.agent/skills/a-concern/a-skill/evals/evals.json';

/** The kinds of entry named `evals` that are not a folder. */
const NOT_FOLDERS: readonly ('file' | 'other')[] = ['file', 'other'];

/**
 * What an `evals.json` the eval runner reads holds. Each text the tests call
 * refused for its content is this object with one thing changed.
 */
const RUNNABLE = {
  skill_name: 'a-skill',
  evals: [
    {
      id: 1,
      prompt: 'Do the thing.',
      expected_output: 'The thing is done.',
      assertions: ['The thing is done.'],
    },
  ],
} satisfies SkillEvalsFixture;

/** The text of an `evals.json` the eval runner reads. */
const RUNNABLE_EVALS = JSON.stringify(RUNNABLE);

/** A skill that meets every standard: evals the runner reads, and one retained result. */
const CONFORMING: SkillInput = {
  directory: 'a-skill',
  name: 'a-skill',
  description: 'Does one thing. Use when that thing is needed.',
  evals: {
    kind: 'evals-json',
    text: RUNNABLE_EVALS,
    triggersText: undefined,
    retainedResultCount: 1,
  },
};

/** The folder of retained results of the skill in the directory `a-skill`. */
const RESULTS_FOLDER = '.agent/skills/a-concern/a-skill/evals/results';

/** A size inside both limits. */
const SMALL = { lineCount: 10, bodyCharacterCount: 100 };

/** The text of an `evals.json` that holds a top-level key the eval runner does not read. */
const EVALS_WITH_METADATA = JSON.stringify({ ...RUNNABLE, metadata: {} });

/** The trigger file of the skill in the directory `a-skill`. */
const TRIGGERS_FILE = '.agent/skills/a-concern/a-skill/evals/trigger-validation.json';

/** What a `trigger-validation.json` the eval runner reads holds. */
const RUNNABLE_TRIGGER_LIST = [
  { query: 'Do the thing.', should_trigger: true },
] satisfies TriggerExample[];

/** The text of a `trigger-validation.json` the eval runner reads. */
const RUNNABLE_TRIGGERS = JSON.stringify(RUNNABLE_TRIGGER_LIST);

/** The text of a `trigger-validation.json` whose answer is neither true nor false. */
const TRIGGERS_WITH_A_WORD_FOR_AN_ANSWER = JSON.stringify(
  RUNNABLE_TRIGGER_LIST.map((entry) => ({ ...entry, should_trigger: 'yes' })),
);

/**
 * The observation of an `evals` folder that holds an `evals.json` with the
 * given text, one retained result and, when a second text is given, a
 * `trigger-validation.json`.
 */
function evalsFolder(text: string, triggersText?: string): EvalsObservation {
  return { kind: 'evals-json', text, triggersText, retainedResultCount: 1 };
}

/** The observation of a skill whose frontmatter the reader accepted. */
function observe(input: SkillInput): SkillObservation {
  return {
    canonicalPath: `.agent/skills/a-concern/${input.directory}/SKILL-CANONICAL.md`,
    frontmatter: ok({ name: input.name, description: input.description }),
    modes: { kind: 'none-declared' },
    size: SMALL,
    evals: input.evals,
  };
}

/** The observation of the conforming skill when it declares a `compatibility`. */
function observeDeclaring(compatibility: string): SkillObservation {
  return {
    canonicalPath: CANONICAL_FILE,
    frontmatter: ok({
      name: CONFORMING.name,
      description: CONFORMING.description,
      compatibility,
    }),
    modes: { kind: 'none-declared' },
    size: SMALL,
    evals: CONFORMING.evals,
  };
}

/** The standards the findings on one observation name, in the order reported. */
function standardsOf(observation: SkillObservation): string[] {
  return findSkillFormFindings(observation, PREFIX).map((finding) => finding.standard);
}

/** The file and the standard of each finding on one observation, in the order reported. */
function sitesOf(observation: SkillObservation): string[][] {
  return findSkillFormFindings(observation, PREFIX).map((finding) => [
    finding.file,
    finding.standard,
  ]);
}

describe('findSkillFormFindings: the frontmatter as a whole', () => {
  it('finds nothing in a skill that meets every standard', () => {
    expect(findSkillFormFindings(observe(CONFORMING), PREFIX)).toEqual([]);
  });

  it('reports a frontmatter the reader refused, at the canonical file, with the reason', () => {
    const reason = 'name: Invalid input: expected string, received undefined';

    const findings = findSkillFormFindings(
      {
        canonicalPath: CANONICAL_FILE,
        frontmatter: err(reason),
        modes: { kind: 'none-declared' },
        size: SMALL,
        evals: CONFORMING.evals,
      },
      PREFIX,
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      file: CANONICAL_FILE,
      standard: 'frontmatter-readable',
      measured: reason,
    });
  });

  it('reports a refused frontmatter and an evals finding together, the frontmatter first', () => {
    const observation: SkillObservation = {
      canonicalPath: CANONICAL_FILE,
      frontmatter: err('no YAML frontmatter fence'),
      modes: { kind: 'none-declared' },
      size: SMALL,
      evals: { kind: 'evals-json-absent' },
    };

    expect(sitesOf(observation)).toEqual([
      [CANONICAL_FILE, 'frontmatter-readable'],
      [EVALS_FILE, 'evals-json-present'],
    ]);
  });

  it('reports every standard a skill breaks, in the order name, description, evals', () => {
    const observation = observe({
      directory: 'the-directory',
      name: 'Bad--Name',
      description: 'a'.repeat(251),
      evals: { kind: 'evals-json-absent' },
    });

    expect(standardsOf(observation)).toEqual([
      'name-format',
      'name-matches-directory',
      'description-length',
      'evals-json-present',
    ]);
  });

  it('reports every frontmatter standard broken at once, each field in the order promised', () => {
    const observation: SkillObservation = {
      canonicalPath: CANONICAL_FILE,
      frontmatter: ok({
        name: 'Bad--Name-'.repeat(6),
        description: ' '.repeat(251),
        compatibility: ' '.repeat(501),
      }),
      modes: { kind: 'none-declared' },
      size: SMALL,
      evals: CONFORMING.evals,
    };

    expect(standardsOf(observation)).toEqual([
      'name-format',
      'adapter-name-length',
      'name-matches-directory',
      'description-not-empty',
      'description-length',
      'compatibility-not-empty',
      'compatibility-length',
    ]);
  });
});

describe('findSkillFormFindings: the name', () => {
  it.each(['Bad-Name', '-leading', 'trailing-', 'dou--bled', 'under_score', 'two words', 'café'])(
    'reports the name %j, which is not lowercase letters and digits joined by single hyphens',
    (name) => {
      const findings = findSkillFormFindings(
        observe({ ...CONFORMING, directory: name, name }),
        PREFIX,
      );

      expect(findings.map((finding) => finding.standard)).toEqual(['name-format']);
      expect(findings[0]?.measured).toContain(name);
    },
  );

  it.each(['a', 'skill-2', '0-start', 'one-two-three'])('accepts the name %j', (name) => {
    expect(standardsOf(observe({ ...CONFORMING, directory: name, name }))).toEqual([]);
  });

  it('reports a name that ends in a line break, as a block scalar gives it, and shows the break', () => {
    const name = 'a-skill\n';

    const findings = findSkillFormFindings(observe({ ...CONFORMING, name }), PREFIX);

    expect(findings.map((finding) => finding.standard)).toEqual([
      'name-format',
      'name-matches-directory',
    ]);
    expect(findings[0]?.measured).toContain(JSON.stringify(name));
  });

  it('accepts a name whose adapter name, the prefix and the name, is exactly 64 characters', () => {
    const name = 'a'.repeat(64 - PREFIX.length);

    expect(standardsOf(observe({ ...CONFORMING, directory: name, name }))).toEqual([]);
  });

  it('reports a name within 64 characters alone whose adapter name is 65, with both numbers', () => {
    const name = 'a'.repeat(65 - PREFIX.length);

    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, directory: name, name }),
      PREFIX,
    );

    expect(findings.map((finding) => finding.standard)).toEqual(['adapter-name-length']);
    expect(findings[0]?.measured).toContain('65');
    expect(findings[0]?.measured).toContain(`${PREFIX}${name}`);
    expect(findings[0]?.limit).toContain('64');
  });

  it('reports a name that is not the name of its directory, naming both', () => {
    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, directory: 'the-directory', name: 'the-name' }),
      PREFIX,
    );

    expect(findings.map((finding) => finding.standard)).toEqual(['name-matches-directory']);
    expect(findings[0]?.measured).toContain('the-name');
    expect(findings[0]?.limit).toContain('the-directory');
  });
});

describe('findSkillFormFindings: the description', () => {
  it('reports a description that is only white space', () => {
    expect(standardsOf(observe({ ...CONFORMING, description: ' \n\t ' }))).toEqual([
      'description-not-empty',
    ]);
  });

  it('accepts a description of exactly 250 characters', () => {
    expect(standardsOf(observe({ ...CONFORMING, description: 'a'.repeat(250) }))).toEqual([]);
  });

  it('reports a description of 251 characters, with its length and the limit', () => {
    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, description: 'a'.repeat(251) }),
      PREFIX,
    );

    expect(findings.map((finding) => finding.standard)).toEqual(['description-length']);
    expect(findings[0]?.measured).toContain('251');
    expect(findings[0]?.limit).toContain('250');
  });

  it('measures the description as the reader returned it, surrounding white space included', () => {
    const description = `${'a'.repeat(250)} `;

    expect(standardsOf(observe({ ...CONFORMING, description }))).toEqual(['description-length']);
  });

  it('counts a character outside the Basic Multilingual Plane as one character', () => {
    const description = '\u{1F600}'.repeat(250);

    expect(standardsOf(observe({ ...CONFORMING, description }))).toEqual([]);
  });

  it('counts code points, so 126 letters each with a combining mark are 252 characters', () => {
    const description = 'e\u0301'.repeat(126);

    const findings = findSkillFormFindings(observe({ ...CONFORMING, description }), PREFIX);

    expect(findings.map((finding) => finding.standard)).toEqual(['description-length']);
    expect(findings[0]?.measured).toContain('252');
  });
});

describe('findSkillFormFindings: the compatibility', () => {
  it('reports a compatibility that is only white space', () => {
    expect(standardsOf(observeDeclaring(' \n\t '))).toEqual(['compatibility-not-empty']);
  });

  it('accepts a compatibility of exactly 500 characters', () => {
    expect(standardsOf(observeDeclaring('a'.repeat(500)))).toEqual([]);
  });

  it('reports a compatibility of 501 characters, with its length and the limit', () => {
    const findings = findSkillFormFindings(observeDeclaring('a'.repeat(501)), PREFIX);

    expect(findings.map((finding) => finding.standard)).toEqual(['compatibility-length']);
    expect(findings[0]?.measured).toContain('501');
    expect(findings[0]?.limit).toContain('500');
  });

  it('measures the compatibility as the reader returned it, surrounding white space included', () => {
    expect(standardsOf(observeDeclaring(`${'a'.repeat(500)} `))).toEqual(['compatibility-length']);
  });
});

describe('findSkillFormFindings: the size of the canonical file', () => {
  it('reports a canonical file over a size limit, after the frontmatter findings and before the evals', () => {
    const observation: SkillObservation = {
      ...observe({
        ...CONFORMING,
        description: 'a'.repeat(251),
        evals: { kind: 'evals-json-absent' },
      }),
      size: { lineCount: 500, bodyCharacterCount: 14_001 },
    };

    expect(sitesOf(observation)).toEqual([
      [CANONICAL_FILE, 'description-length'],
      [CANONICAL_FILE, 'canonical-line-count'],
      [CANONICAL_FILE, 'body-character-count'],
      [EVALS_FILE, 'evals-json-present'],
    ]);
  });
});

describe('findSkillFormFindings: the entry named evals', () => {
  it('reports a skill with nothing named evals, at the path of the missing evals.json', () => {
    const observation = observe({ ...CONFORMING, evals: { kind: 'no-evals-entry' } });

    expect(sitesOf(observation)).toEqual([[EVALS_FILE, 'evals-json-present']]);
  });

  it('says in the finding whether nothing is named evals or the folder lacks its evals.json', () => {
    const [nothingNamed] = findSkillFormFindings(
      observe({ ...CONFORMING, evals: { kind: 'no-evals-entry' } }),
      PREFIX,
    );
    const [folderWithoutFile] = findSkillFormFindings(
      observe({ ...CONFORMING, evals: { kind: 'evals-json-absent' } }),
      PREFIX,
    );

    expect(nothingNamed?.measured).toContain('nothing named evals');
    expect(folderWithoutFile?.measured).not.toContain('nothing named evals');
  });

  it('reports an evals.json with no retained result beside it, at the results folder', () => {
    const observation = observe({
      ...CONFORMING,
      evals: {
        kind: 'evals-json',
        text: RUNNABLE_EVALS,
        triggersText: undefined,
        retainedResultCount: 0,
      },
    });

    expect(sitesOf(observation)).toEqual([[RESULTS_FOLDER, 'evals-result-retained']]);
    expect(findSkillFormFindings(observation, PREFIX)[0]?.measured).toContain('result-cases.json');
  });

  it('reports the evals.json, then the trigger file, then the missing result, when all three fail', () => {
    const observation = observe({
      ...CONFORMING,
      evals: { kind: 'evals-json', text: '', triggersText: '', retainedResultCount: 0 },
    });

    expect(sitesOf(observation)).toEqual([
      [EVALS_FILE, 'evals-json-loads'],
      [TRIGGERS_FILE, 'trigger-validation-loads'],
      [RESULTS_FOLDER, 'evals-result-retained'],
    ]);
  });

  it.each(NOT_FOLDERS)(
    'reports an entry named evals that is not a folder (%s), at that entry',
    (found) => {
      const observation = observe({ ...CONFORMING, evals: { kind: 'evals-not-a-folder', found } });

      expect(sitesOf(observation)).toEqual([[EVALS_ENTRY, 'evals-is-folder']]);
    },
  );

  it('says which kind of entry it found in place of the folder', () => {
    const forFile = findSkillFormFindings(
      observe({ ...CONFORMING, evals: { kind: 'evals-not-a-folder', found: 'file' } }),
      PREFIX,
    );
    const forOther = findSkillFormFindings(
      observe({ ...CONFORMING, evals: { kind: 'evals-not-a-folder', found: 'other' } }),
      PREFIX,
    );

    expect(forFile[0]?.measured).not.toEqual(forOther[0]?.measured);
  });

  it('reports an evals folder that holds no evals.json, at the path of the missing file', () => {
    const observation = observe({ ...CONFORMING, evals: { kind: 'evals-json-absent' } });

    expect(sitesOf(observation)).toEqual([[EVALS_FILE, 'evals-json-present']]);
  });

  it('accepts an evals.json that the eval runner reads, with no trigger file beside it', () => {
    expect(standardsOf(observe({ ...CONFORMING, evals: evalsFolder(RUNNABLE_EVALS) }))).toEqual([]);
  });

  it.each([
    { what: 'cut short', text: '{ "evals": [' },
    { what: 'empty', text: '' },
    { what: 'led by a byte-order mark', text: `\uFEFF${RUNNABLE_EVALS}` },
    { what: 'without a case', text: JSON.stringify({ ...RUNNABLE, evals: [] }) },
    { what: 'without the name of its skill', text: JSON.stringify({ evals: RUNNABLE.evals }) },
    { what: 'carrying a key the eval runner does not read', text: EVALS_WITH_METADATA },
  ])('reports an evals.json that is $what, at the path of that file', ({ text }) => {
    const observation = observe({ ...CONFORMING, evals: evalsFolder(text) });

    expect(sitesOf(observation)).toEqual([[EVALS_FILE, 'evals-json-loads']]);
  });

  it('names the key the eval runner does not read', () => {
    const findings = findSkillFormFindings(
      observe({ ...CONFORMING, evals: evalsFolder(EVALS_WITH_METADATA) }),
      PREFIX,
    );

    expect(findings[0]?.measured).toContain('metadata');
  });

  it('accepts a trigger-validation.json that the eval runner reads', () => {
    const evals = evalsFolder(RUNNABLE_EVALS, RUNNABLE_TRIGGERS);

    expect(standardsOf(observe({ ...CONFORMING, evals }))).toEqual([]);
  });

  it.each([
    { what: 'cut short', text: '[{ "query": "Do the thing."' },
    {
      what: 'holding an answer that is neither true nor false',
      text: TRIGGERS_WITH_A_WORD_FOR_AN_ANSWER,
    },
  ])('reports a trigger-validation.json that is $what, at the path of that file', ({ text }) => {
    const observation = observe({ ...CONFORMING, evals: evalsFolder(RUNNABLE_EVALS, text) });

    expect(sitesOf(observation)).toEqual([[TRIGGERS_FILE, 'trigger-validation-loads']]);
  });

  it('names the field of a trigger-validation.json the eval runner refuses', () => {
    const findings = findSkillFormFindings(
      observe({
        ...CONFORMING,
        evals: evalsFolder(RUNNABLE_EVALS, TRIGGERS_WITH_A_WORD_FOR_AN_ANSWER),
      }),
      PREFIX,
    );

    expect(findings[0]?.measured).toContain('should_trigger');
  });

  it('reports both files of an evals folder when the eval runner reads neither', () => {
    const observation = observe({ ...CONFORMING, evals: evalsFolder('', '') });

    expect(sitesOf(observation)).toEqual([
      [EVALS_FILE, 'evals-json-loads'],
      [TRIGGERS_FILE, 'trigger-validation-loads'],
    ]);
  });
});

/**
 * Integration tests for the skill estate inspection: the shared skill walk,
 * the adapter generator's frontmatter reader, the family's host-values guard
 * and the form standards working together over an injected file view.
 *
 * @remarks
 * The file view is a parametric fake (testing-strategy.md §Philosophy). Each
 * of its three methods is one lookup, by the repo-relative path that flows
 * through the seam, in a literal map of the answers one test gives: a value,
 * or a failure. A path a test gives no answer for gets the seam's documented
 * absence value (no directories, an `absent` entry, no regular file), which is
 * the one fallback in the fake. Every estate here holds the two family files
 * the skill prefix is read from, so a refusal is the one the test names and
 * never a missing prefix.
 */

import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { inspectSkillEstate } from './validate-skill-form-estate.js';
import {
  ALPHA,
  ALPHA_EVALS,
  ALPHA_EVALS_FILE,
  ALPHA_RESULTS,
  ALPHA_RESULT_FILE,
  ALPHA_TRIGGERS_FILE,
  BETA,
  BETA_EVALS,
  BETA_FIRST_MODE,
  BETA_SECOND_MODE,
  CONFORMING,
  FAILED,
  FAMILY_SCHEMA,
  HOST_VALUES,
  NOT_FOLDERS,
  NOT_REGULAR_FILES,
  SEAM_FAILURE,
  canonicalText,
  canonicalTextWithModes,
  fileViewOf,
  findingsOf,
  found,
  hostValuesText,
  type FakeEstate,
  type Probe,
} from './test-helpers/fake-estate.js';

/** The conforming estate with one call failing, beside skills that still read. */
const ESTATES_WITH_ONE_FAILURE: readonly { readonly where: string; readonly estate: FakeEstate }[] =
  [
    {
      where: 'the listing of a concern directory',
      estate: {
        ...CONFORMING,
        listings: new Map([...CONFORMING.listings, ['.agent/skills/a-concern', FAILED]]),
      },
    },
    {
      where: 'the probe of a canonical file',
      estate: { ...CONFORMING, probes: new Map([...CONFORMING.probes, [BETA, FAILED]]) },
    },
    {
      where: 'the read of a canonical file',
      estate: { ...CONFORMING, reads: new Map([...CONFORMING.reads, [BETA, FAILED]]) },
    },
    {
      where: 'the probe of an entry named evals',
      estate: { ...CONFORMING, probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, FAILED]]) },
    },
    {
      where: 'the read of an evals.json',
      estate: { ...CONFORMING, reads: new Map([...CONFORMING.reads, [ALPHA_EVALS_FILE, FAILED]]) },
    },
    {
      where: 'the listing of a folder of retained results',
      estate: {
        ...CONFORMING,
        listings: new Map([...CONFORMING.listings, [ALPHA_RESULTS, FAILED]]),
      },
    },
    {
      where: 'the probe of a folder of retained results',
      estate: {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_RESULTS, FAILED]]),
      },
    },
    {
      where: 'the probe of a retained result',
      estate: {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_RESULT_FILE, FAILED]]),
      },
    },
    {
      where: 'the read of a trigger-validation.json',
      estate: {
        ...CONFORMING,
        reads: new Map([...CONFORMING.reads, [ALPHA_TRIGGERS_FILE, FAILED]]),
      },
    },
    {
      where: 'the read of the host values',
      estate: { ...CONFORMING, reads: new Map([...CONFORMING.reads, [HOST_VALUES, FAILED]]) },
    },
    {
      where: 'the read of the family schema',
      estate: { ...CONFORMING, reads: new Map([...CONFORMING.reads, [FAMILY_SCHEMA, FAILED]]) },
    },
  ];

describe('inspectSkillEstate: what it finds', () => {
  it('finds nothing in skills that meet every standard', async () => {
    const inspection = await inspectSkillEstate(fileViewOf(CONFORMING));

    expect(unwrap(inspection).findings).toEqual([]);
  });

  it('reports a skill whose name is not its directory name, at its canonical file', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [BETA, found(canonicalText('not-beta'))]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'name-matches-directory']]);
  });

  it('reports a canonical file the frontmatter reader refuses', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [BETA, found('# A skill with no frontmatter\n')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'frontmatter-readable']]);
  });

  it('judges each name under the prefix the host values declare', async () => {
    const sixtyCharacterPrefix = `${'p'.repeat(59)}-`;
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([
        ...CONFORMING.reads,
        [HOST_VALUES, found(hostValuesText(sixtyCharacterPrefix))],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA, 'adapter-name-length']]);
  });

  it('gives the longer description bound to a skill whose two declared modes are files', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map<string, Probe>([
        ...CONFORMING.probes,
        [BETA_FIRST_MODE, found('file')],
        [BETA_SECOND_MODE, found('file')],
      ]),
      reads: new Map([
        ...CONFORMING.reads,
        [BETA, found(canonicalTextWithModes(400, 'references/first.md references/second.md'))],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([]);
  });

  it('reports a declared mode that is not in the skill directory, and holds the skill to 250 characters', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map<string, Probe>([...CONFORMING.probes, [BETA_FIRST_MODE, found('file')]]),
      reads: new Map([
        ...CONFORMING.reads,
        [BETA, found(canonicalTextWithModes(400, 'references/first.md references/second.md'))],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([
      [BETA, 'description-length'],
      [BETA, 'modes-are-files'],
    ]);
  });

  it('reports a declared mode that leaves the skill references folder, though a file is there', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map<string, Probe>([...CONFORMING.probes, [BETA_FIRST_MODE, found('file')]]),
      reads: new Map([
        ...CONFORMING.reads,
        [
          BETA,
          found(canonicalTextWithModes(10, 'references/first.md ../../alpha/SKILL-CANONICAL.md')),
        ],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'modes-are-files']]);
  });

  it('makes no probe for the modes of a frontmatter the reader refuses', async () => {
    const refused = canonicalTextWithModes(10, 'references/first.md references/second.md').replace(
      'name: beta\n',
      '',
    );
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map<string, Probe>([...CONFORMING.probes, [BETA_FIRST_MODE, FAILED]]),
      reads: new Map([...CONFORMING.reads, [BETA, found(refused)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'frontmatter-readable']]);
  });

  it('refuses the scan when the probe of a declared mode fails', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map<string, Probe>([...CONFORMING.probes, [BETA_FIRST_MODE, FAILED]]),
      reads: new Map([
        ...CONFORMING.reads,
        [BETA, found(canonicalTextWithModes(10, 'references/first.md references/second.md'))],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrapErr(inspection)).toContain(SEAM_FAILURE);
  });

  it('reports an evals folder that holds no evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [ALPHA_EVALS_FILE, found(undefined)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_EVALS_FILE, 'evals-json-present']]);
  });

  it('judges the text it read from evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [ALPHA_EVALS_FILE, found('{ "evals": [')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_EVALS_FILE, 'evals-json-loads']]);
  });

  it('judges the text it read from the trigger-validation.json beside an evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([
        ...CONFORMING.reads,
        [ALPHA_TRIGGERS_FILE, found('[{ "query": "Do the thing.", "should_trigger": "yes" }]')],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_TRIGGERS_FILE, 'trigger-validation-loads']]);
  });

  it.each(NOT_FOLDERS)(
    'reports an entry named evals that is not a folder (%s), at that entry',
    async (kind) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, found(kind)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(findingsOf(inspection)).toEqual([[ALPHA_EVALS, 'evals-is-folder']]);
    },
  );

  it('says in the finding which kind of entry the probe found in place of the folder', async () => {
    const whereEvalsIsAFile = await inspectSkillEstate(
      fileViewOf({
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, found('file')]]),
      }),
    );
    const whereEvalsIsALink = await inspectSkillEstate(
      fileViewOf({
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, found('other')]]),
      }),
    );

    expect(unwrap(whereEvalsIsAFile).findings[0]?.measured).not.toEqual(
      unwrap(whereEvalsIsALink).findings[0]?.measured,
    );
  });

  it('lists findings in path order, whatever order the directories were listed in', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([
        ...CONFORMING.reads,
        [ALPHA, found(canonicalText('not-alpha'))],
        [BETA, found(canonicalText('not-beta'))],
        [ALPHA_EVALS_FILE, found(undefined)],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([
      [BETA, 'name-matches-directory'],
      [ALPHA, 'name-matches-directory'],
      [ALPHA_EVALS_FILE, 'evals-json-present'],
    ]);
  });
});

describe('inspectSkillEstate: what it counts', () => {
  it('counts the skills it read, and no directory that holds none', async () => {
    const inspection = await inspectSkillEstate(fileViewOf(CONFORMING));

    expect(unwrap(inspection).skillCount).toBe(2);
  });

  it('counts every skill that has an evals folder', async () => {
    const inspection = await inspectSkillEstate(fileViewOf(CONFORMING));

    expect(unwrap(inspection).evalsFolderCount).toBe(2);
  });

  it('does not count a skill with nothing named evals', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [BETA_EVALS, found('absent')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(1);
  });

  it('counts an evals folder that holds no evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [ALPHA_EVALS_FILE, found(undefined)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(2);
  });

  it('does not count an entry named evals that is a regular file', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, found('file')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(1);
  });
});

describe('inspectSkillEstate: when the scan cannot be made', () => {
  it.each(ESTATES_WITH_ONE_FAILURE)(
    'refuses the scan, carrying the failure, when $where fails',
    async ({ estate }) => {
      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(unwrapErr(inspection)).toContain(SEAM_FAILURE);
    },
  );

  it.each([HOST_VALUES, FAMILY_SCHEMA])(
    'refuses the scan, naming the file, when %s is not there',
    async (path) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        reads: new Map([...CONFORMING.reads, [path, found(undefined)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(unwrapErr(inspection).join('\n')).toContain(path);
    },
  );

  it('refuses the scan, naming the file, when the family schema refuses the host values', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [HOST_VALUES, found('{ "scope": "@example" }')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrapErr(inspection).join('\n')).toContain(HOST_VALUES);
  });

  it.each([
    { what: 'the host values are not JSON', path: HOST_VALUES, text: '{ "scope": ' },
    { what: 'the family schema is not JSON', path: FAMILY_SCHEMA, text: '{ "$id": ' },
    {
      what: 'the family schema does not compile',
      path: FAMILY_SCHEMA,
      text: JSON.stringify({
        $id: 'family-conformance.schema.json',
        $defs: { host_values: { type: 'no-such-type' } },
      }),
    },
  ])('refuses the scan, naming the file, when $what', async ({ path, text }) => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [path, found(text)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrapErr(inspection).join('\n')).toContain(path);
  });

  it.each(NOT_REGULAR_FILES)(
    'refuses the scan when a trigger-validation.json is not a regular file (%s), naming it',
    async (kind) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_TRIGGERS_FILE, found(kind)]]),
        reads: new Map([...CONFORMING.reads, [ALPHA_TRIGGERS_FILE, found(undefined)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(unwrapErr(inspection).join('\n')).toContain(ALPHA_TRIGGERS_FILE);
    },
  );

  it('refuses the scan when a canonical file is not a regular file, naming it', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [BETA, found('other')]]),
      reads: new Map([...CONFORMING.reads, [BETA, found(undefined)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrapErr(inspection).join('\n')).toContain(BETA);
  });

  it('carries every reason when two skills each fail to be read', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [BETA, found('other')]]),
      reads: new Map([...CONFORMING.reads, [BETA, found(undefined)], [ALPHA_EVALS_FILE, FAILED]]),
    };

    const reasons = unwrapErr(await inspectSkillEstate(fileViewOf(estate)));

    expect(reasons).toContain(SEAM_FAILURE);
    expect(reasons.join('\n')).toContain(BETA);
  });

  it('refuses a pass over no skill at all', async () => {
    const estate: FakeEstate = { ...CONFORMING, listings: new Map() };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(inspection.ok).toBe(false);
  });
});

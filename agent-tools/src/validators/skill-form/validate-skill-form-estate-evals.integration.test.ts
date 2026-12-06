/**
 * Integration tests for the skill estate inspection: the evals every skill
 * has, the retained result beside them, and the size of the canonical file,
 * read through an injected file view.
 */

import { describe, expect, it } from 'vitest';

import { inspectSkillEstate } from './validate-skill-form-estate.js';
import {
  ALPHA,
  ALPHA_RESULTS,
  ALPHA_RESULT_FILE,
  BETA,
  BETA_EVALS,
  BETA_EVALS_FILE,
  CONFORMING,
  fileViewOf,
  findingsOf,
  found,
  type FakeEstate,
} from './test-helpers/fake-estate.js';

describe('inspectSkillEstate: the evals every skill has, and the size of its canonical file', () => {
  it('reports a skill with nothing named evals, at the path of the missing evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [BETA_EVALS, found('absent')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA_EVALS_FILE, 'evals-json-present']]);
  });

  it('reports evals whose folder of retained results holds no run folder', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      listings: new Map([...CONFORMING.listings, [ALPHA_RESULTS, found([])]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_RESULTS, 'evals-result-retained']]);
  });

  it.each(['absent', 'file', 'other'] as const)(
    'reports evals whose results entry is not a folder (%s), and never reads through it',
    async (kind) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_RESULTS, found(kind)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(findingsOf(inspection)).toEqual([[ALPHA_RESULTS, 'evals-result-retained']]);
    },
  );

  it.each(['absent', 'directory', 'other'] as const)(
    'reports evals whose only run folder holds no result of the cases (%s at its path)',
    async (kind) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        probes: new Map([...CONFORMING.probes, [ALPHA_RESULT_FILE, found(kind)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(findingsOf(inspection)).toEqual([[ALPHA_RESULTS, 'evals-result-retained']]);
    },
  );

  it.each([
    { where: 'last', runFolders: ['2025-12-31T00-00-00Z', '2026-01-01T00-00-00Z'] },
    { where: 'first', runFolders: ['2026-01-01T00-00-00Z', '2026-02-01T00-00-00Z'] },
  ])(
    'accepts evals where one run folder of several holds the result of the cases (listed $where)',
    async ({ runFolders }) => {
      const estate: FakeEstate = {
        ...CONFORMING,
        listings: new Map([...CONFORMING.listings, [ALPHA_RESULTS, found(runFolders)]]),
      };

      const inspection = await inspectSkillEstate(fileViewOf(estate));

      expect(findingsOf(inspection)).toEqual([]);
    },
  );

  it.each([
    { what: 'reports 500 lines and a body of 14,001 characters', lines: 500, body: 14_001 },
    { what: 'accepts 499 lines and a body of 14,000 characters', lines: 499, body: 14_000 },
  ])('$what, each at its canonical file', async ({ lines, body }) => {
    const frontmatter = '---\nname: alpha\ndescription: Does one thing.\n---\n';
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([
        ...CONFORMING.reads,
        [ALPHA, found(`${frontmatter}${'line\n'.repeat(lines - 4)}`)],
        [BETA, found(`${frontmatter.replace('alpha', 'beta')}${'a'.repeat(body)}\n`)],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual(
      lines === 500
        ? [
            [BETA, 'body-character-count'],
            [ALPHA, 'canonical-line-count'],
          ]
        : [],
    );
  });
});

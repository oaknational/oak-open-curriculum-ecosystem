/**
 * Integration tests for the skill estate inspection: the shared skill walk,
 * the adapter generator's frontmatter reader and the form standards working
 * together over an injected file view.
 *
 * @remarks
 * The file view is a parametric fake (testing-strategy.md §Philosophy). Its
 * parameter is the repo-relative path that flows through the seam, each method
 * is one lookup in a literal map, and it models the seam's documented
 * semantics: an absent directory lists nothing, an absent entry is `absent`,
 * and a path that holds no regular file reads as `undefined`. A failing seam
 * is a constant fake that answers every call with the same failure.
 */

import { unwrap, unwrapErr, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  inspectSkillEstate,
  type SkillEstateReport,
  type SkillFormFs,
} from './validate-skill-form-estate.js';

/** The in-memory estate one test describes, keyed by repo-relative path. */
interface FakeEstate {
  /** The directory names directly inside each directory. */
  readonly subdirectories: ReadonlyMap<string, readonly string[]>;
  /** The kind of each entry that exists. */
  readonly kinds: ReadonlyMap<string, 'file' | 'directory' | 'other'>;
  /** The text of each regular file. */
  readonly texts: ReadonlyMap<string, string>;
}

/** The file view of an in-memory estate: one map lookup per method. */
function fileViewOf(estate: FakeEstate): SkillFormFs {
  return {
    listSubdirectoryNames: async (path) => ({
      kind: 'ok',
      value: estate.subdirectories.get(path) ?? [],
    }),
    entryKind: async (path) => ({ kind: 'ok', value: estate.kinds.get(path) ?? 'absent' }),
    readRegularFileText: async (path) => ({ kind: 'ok', value: estate.texts.get(path) }),
  };
}

/** The text of a canonical file with the given name and a short description. */
function canonicalText(name: string): string {
  return `---\nname: ${name}\nclassification: passive\ndescription: Does one thing.\n---\n\n# A skill\n`;
}

/** The file and the standard of each finding of an inspection that was made. */
function findingsOf(inspection: Result<SkillEstateReport, readonly string[]>): string[][] {
  return unwrap(inspection).findings.map((finding) => [finding.file, finding.standard]);
}

/** The canonical file of a flat skill. */
const ALPHA = '.agent/skills/alpha/SKILL-CANONICAL.md';
/** The canonical file of a skill under a concern. */
const BETA = '.agent/skills/a-concern/beta/SKILL-CANONICAL.md';
/** The evals folder of the flat skill. */
const ALPHA_EVALS = '.agent/skills/alpha/evals';
/** The evals file of the flat skill. */
const ALPHA_EVALS_FILE = '.agent/skills/alpha/evals/evals.json';
/** The evals folder of the skill under a concern. */
const BETA_EVALS = '.agent/skills/a-concern/beta/evals';
/** The evals file of the skill under a concern. */
const BETA_EVALS_FILE = '.agent/skills/a-concern/beta/evals/evals.json';
/** The message every failing seam answers with. */
const SEAM_FAILURE = 'the seam failed';

/** A flat skill with evals and a skill under a concern, both meeting every standard. */
const CONFORMING_ESTATE: FakeEstate = {
  subdirectories: new Map([
    ['.agent/skills', ['alpha', 'a-concern']],
    ['.agent/skills/a-concern', ['beta']],
  ]),
  kinds: new Map([
    [ALPHA, 'file'],
    [BETA, 'file'],
    [ALPHA_EVALS, 'directory'],
  ]),
  texts: new Map([
    [ALPHA, canonicalText('alpha')],
    [BETA, canonicalText('beta')],
    [ALPHA_EVALS_FILE, '{ "skill_name": "alpha", "evals": [] }'],
  ]),
};

describe('inspectSkillEstate', () => {
  it('finds nothing in skills that meet every standard, with or without an evals folder', async () => {
    const inspection = await inspectSkillEstate(fileViewOf(CONFORMING_ESTATE));

    expect(unwrap(inspection)).toEqual({ skillCount: 2, evalsFolderCount: 1, findings: [] });
  });

  it('counts every skill it read that has an evals folder', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      kinds: new Map([...CONFORMING_ESTATE.kinds, [BETA_EVALS, 'directory']]),
      texts: new Map([...CONFORMING_ESTATE.texts, [BETA_EVALS_FILE, '{ "evals": [] }']]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection)).toEqual({ skillCount: 2, evalsFolderCount: 2, findings: [] });
  });

  it('reports a skill whose name is not its directory name, at its canonical file', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      texts: new Map([...CONFORMING_ESTATE.texts, [BETA, canonicalText('not-beta')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'name-matches-directory']]);
  });

  it('reports a canonical file the frontmatter reader refuses', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      texts: new Map([...CONFORMING_ESTATE.texts, [BETA, '# A skill with no frontmatter\n']]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[BETA, 'frontmatter-readable']]);
  });

  it('reports an evals folder that holds no evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      texts: new Map([
        [ALPHA, canonicalText('alpha')],
        [BETA, canonicalText('beta')],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_EVALS_FILE, 'evals-json-present']]);
  });

  it('judges the text it read from evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      texts: new Map([...CONFORMING_ESTATE.texts, [ALPHA_EVALS_FILE, '{ "evals": [']]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([[ALPHA_EVALS_FILE, 'evals-json-parses']]);
  });

  it('lists findings in path order, whatever order the directories were listed in', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      texts: new Map([
        [ALPHA, canonicalText('not-alpha')],
        [BETA, canonicalText('not-beta')],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(findingsOf(inspection)).toEqual([
      [BETA, 'name-matches-directory'],
      [ALPHA, 'name-matches-directory'],
      [ALPHA_EVALS_FILE, 'evals-json-present'],
    ]);
  });

  it.each([
    {
      seam: 'a directory listing',
      fs: {
        ...fileViewOf(CONFORMING_ESTATE),
        listSubdirectoryNames: async () => ({ kind: 'failure', message: SEAM_FAILURE }),
      } satisfies SkillFormFs,
    },
    {
      seam: 'an entry probe',
      fs: {
        ...fileViewOf(CONFORMING_ESTATE),
        entryKind: async () => ({ kind: 'failure', message: SEAM_FAILURE }),
      } satisfies SkillFormFs,
    },
    {
      seam: 'a file read',
      fs: {
        ...fileViewOf(CONFORMING_ESTATE),
        readRegularFileText: async () => ({ kind: 'failure', message: SEAM_FAILURE }),
      } satisfies SkillFormFs,
    },
  ])('refuses the scan, carrying the failure, when $seam fails', async ({ fs }) => {
    const inspection = await inspectSkillEstate(fs);

    expect(unwrapErr(inspection)).toContain(SEAM_FAILURE);
  });

  it('refuses the scan when only the probe of an evals folder fails', async () => {
    const probes = new Map<string, Awaited<ReturnType<SkillFormFs['entryKind']>>>([
      [ALPHA, { kind: 'ok', value: 'file' }],
      [BETA, { kind: 'ok', value: 'file' }],
      [ALPHA_EVALS, { kind: 'failure', message: SEAM_FAILURE }],
    ]);
    const fs: SkillFormFs = {
      ...fileViewOf(CONFORMING_ESTATE),
      entryKind: async (path) => probes.get(path) ?? { kind: 'ok', value: 'absent' },
    };

    const inspection = await inspectSkillEstate(fs);

    expect(unwrapErr(inspection)).toContain(SEAM_FAILURE);
  });

  it('refuses the scan when only the read of an evals.json fails', async () => {
    const reads = new Map<string, Awaited<ReturnType<SkillFormFs['readRegularFileText']>>>([
      [ALPHA, { kind: 'ok', value: canonicalText('alpha') }],
      [BETA, { kind: 'ok', value: canonicalText('beta') }],
      [ALPHA_EVALS_FILE, { kind: 'failure', message: SEAM_FAILURE }],
    ]);
    const fs: SkillFormFs = {
      ...fileViewOf(CONFORMING_ESTATE),
      readRegularFileText: async (path) => reads.get(path) ?? { kind: 'ok', value: undefined },
    };

    const inspection = await inspectSkillEstate(fs);

    expect(unwrapErr(inspection)).toContain(SEAM_FAILURE);
  });

  it('refuses the scan when a canonical file is not a regular file, naming it', async () => {
    const estate: FakeEstate = {
      ...CONFORMING_ESTATE,
      kinds: new Map([...CONFORMING_ESTATE.kinds, [BETA, 'other']]),
      texts: new Map([
        [ALPHA, canonicalText('alpha')],
        [ALPHA_EVALS_FILE, '{ "skill_name": "alpha", "evals": [] }'],
      ]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrapErr(inspection).join('\n')).toContain(BETA);
  });

  it('refuses a vacuous pass when it finds no skill at all', async () => {
    const inspection = await inspectSkillEstate(
      fileViewOf({ subdirectories: new Map(), kinds: new Map(), texts: new Map() }),
    );

    expect(inspection.ok).toBe(false);
  });
});

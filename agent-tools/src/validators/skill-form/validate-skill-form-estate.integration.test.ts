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

import { unwrap, unwrapErr, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { inspectSkillEstate, type SkillEstateReport } from './validate-skill-form-estate.js';
import type { SkillFormFs } from './validate-skill-form-readings.js';

/** One answer of the file view's directory listing. */
type Listing = Awaited<ReturnType<SkillFormFs['listSubdirectoryNames']>>;
/** One answer of the file view's entry probe. */
type Probe = Awaited<ReturnType<SkillFormFs['entryKind']>>;
/** One answer of the file view's file read. */
type Read = Awaited<ReturnType<SkillFormFs['readRegularFileText']>>;

/** The answers one test gives, keyed by repo-relative path. */
interface FakeEstate {
  /** What listing each directory answers. */
  readonly listings: ReadonlyMap<string, Listing>;
  /** What probing each entry answers. */
  readonly probes: ReadonlyMap<string, Probe>;
  /** What reading each file answers. */
  readonly reads: ReadonlyMap<string, Read>;
}

/** The file view of an estate: one map lookup per method. */
function fileViewOf(estate: FakeEstate): SkillFormFs {
  return {
    listSubdirectoryNames: async (path) => estate.listings.get(path) ?? { kind: 'ok', value: [] },
    entryKind: async (path) => estate.probes.get(path) ?? { kind: 'ok', value: 'absent' },
    readRegularFileText: async (path) => estate.reads.get(path) ?? { kind: 'ok', value: undefined },
  };
}

/** An answer that carries a value. */
function found<T>(value: T): { readonly kind: 'ok'; readonly value: T } {
  return { kind: 'ok', value };
}

/** The text of a canonical file with the given name and a short description. */
function canonicalText(name: string): string {
  return `---\nname: ${name}\nclassification: passive\ndescription: Does one thing.\n---\n\n# A skill\n`;
}

/** The text of a host-values file that declares the given skill prefix. */
function hostValuesText(skillPrefix: string): string {
  return JSON.stringify({ scope: '@example', skill_prefix: skillPrefix });
}

/** The file and the standard of each finding of an inspection that was made. */
function findingsOf(inspection: Result<SkillEstateReport, readonly string[]>): string[][] {
  return unwrap(inspection).findings.map((finding) => [finding.file, finding.standard]);
}

/** The canonical file of a flat skill. */
const ALPHA = '.agent/skills/alpha/SKILL-CANONICAL.md';
/** The canonical file of a skill under a concern. */
const BETA = '.agent/skills/a-concern/beta/SKILL-CANONICAL.md';
/** The entry named `evals` of the flat skill. */
const ALPHA_EVALS = '.agent/skills/alpha/evals';
/** The evals file of the flat skill. */
const ALPHA_EVALS_FILE = '.agent/skills/alpha/evals/evals.json';
/** The trigger file of the flat skill. */
const ALPHA_TRIGGERS_FILE = '.agent/skills/alpha/evals/trigger-validation.json';
/** The entry named `evals` of the skill under a concern. */
const BETA_EVALS = '.agent/skills/a-concern/beta/evals';
/** The evals file of the skill under a concern. */
const BETA_EVALS_FILE = '.agent/skills/a-concern/beta/evals/evals.json';
/** The file the estate declares its skill prefix in. */
const HOST_VALUES = '.agent/family/host.json';
/** The schema document that holds the shape of the host values. */
const FAMILY_SCHEMA = '.agent/practice-core/schemas/family-conformance.schema.json';
/** The kinds of entry named `evals` that are not a folder. */
const NOT_FOLDERS: readonly ('file' | 'other')[] = ['file', 'other'];
/** The kinds of entry at a trigger file's path that are not a regular file. */
const NOT_REGULAR_FILES: readonly ('directory' | 'other')[] = ['directory', 'other'];
/** The text of a `trigger-validation.json` the eval runner reads. */
const RUNNABLE_TRIGGERS_TEXT = JSON.stringify([{ query: 'Do the thing.', should_trigger: true }]);
/** The text of an `evals.json` the eval runner reads, for the skill named. */
function runnableEvalsText(skillName: string): string {
  return JSON.stringify({
    skill_name: skillName,
    evals: [
      {
        id: 1,
        prompt: 'Do the thing.',
        expected_output: 'The thing is done.',
        assertions: ['The thing is done.'],
      },
    ],
  });
}
/** The first mode file the skill under a concern declares. */
const BETA_FIRST_MODE = '.agent/skills/a-concern/beta/references/first.md';
/** The second mode file the skill under a concern declares. */
const BETA_SECOND_MODE = '.agent/skills/a-concern/beta/references/second.md';
/**
 * The text of the canonical file of `beta` with a description of the given
 * length and a `metadata.modes` that holds the given value.
 */
function canonicalTextWithModes(descriptionLength: number, modes: string): string {
  const description = 'a'.repeat(descriptionLength);
  return `---\nname: beta\ndescription: ${description}\nmetadata:\n  modes: "${modes}"\n---\n\n# Beta\n`;
}
/** The message every failing answer carries. */
const SEAM_FAILURE = 'the seam failed';
/** The answer of a call that failed. */
const FAILED = { kind: 'failure', message: SEAM_FAILURE } satisfies Read;

/** A schema document that asks the host values for a scope and a skill prefix. */
const FAMILY_SCHEMA_TEXT = JSON.stringify({
  $id: 'family-conformance.schema.json',
  $defs: {
    host_values: {
      type: 'object',
      required: ['scope', 'skill_prefix'],
      properties: { scope: { type: 'string' }, skill_prefix: { type: 'string' } },
    },
  },
});

/**
 * A flat skill with evals and a trigger file, and a skill under a concern,
 * both meeting every standard under the prefix `example-`, beside a directory
 * that holds no skill.
 */
const CONFORMING: FakeEstate = {
  listings: new Map([
    ['.agent/skills', found(['alpha', 'a-concern', 'holds-no-skill'])],
    ['.agent/skills/a-concern', found(['beta'])],
  ]),
  probes: new Map<string, Probe>([
    [ALPHA, found('file')],
    [BETA, found('file')],
    [ALPHA_EVALS, found('directory')],
    [ALPHA_TRIGGERS_FILE, found('file')],
  ]),
  reads: new Map<string, Read>([
    [HOST_VALUES, found(hostValuesText('example-'))],
    [FAMILY_SCHEMA, found(FAMILY_SCHEMA_TEXT)],
    [ALPHA, found(canonicalText('alpha'))],
    [BETA, found(canonicalText('beta'))],
    [ALPHA_EVALS_FILE, found(runnableEvalsText('alpha'))],
    [ALPHA_TRIGGERS_FILE, found(RUNNABLE_TRIGGERS_TEXT)],
  ]),
};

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
  it('finds nothing in skills that meet every standard, with or without an evals folder', async () => {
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
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [BETA_EVALS, found('directory')]]),
      reads: new Map([...CONFORMING.reads, [BETA_EVALS_FILE, found(runnableEvalsText('beta'))]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(2);
  });

  it('counts an evals folder that holds no evals.json', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      reads: new Map([...CONFORMING.reads, [ALPHA_EVALS_FILE, found(undefined)]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(1);
  });

  it('does not count an entry named evals that is a regular file', async () => {
    const estate: FakeEstate = {
      ...CONFORMING,
      probes: new Map([...CONFORMING.probes, [ALPHA_EVALS, found('file')]]),
    };

    const inspection = await inspectSkillEstate(fileViewOf(estate));

    expect(unwrap(inspection).evalsFolderCount).toBe(0);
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

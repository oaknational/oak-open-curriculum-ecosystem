/**
 * The fake estate the skill estate inspection's integration tests read: a
 * file view that is one map lookup a method, and a conforming estate of two
 * skills that each test changes in one place.
 *
 * @remarks
 * The file view is a parametric fake (testing-strategy.md §Philosophy). A
 * path a test gives no answer for gets the seam's documented absence value
 * (no directories, an `absent` entry, no regular file), which is the one
 * fallback in the fake.
 */

import { unwrap, type Result } from '@oaknational/result';

import type { SkillEstateReport } from '../validate-skill-form-estate.js';
import type { SkillFormFs } from '../validate-skill-form-readings.js';

/** One answer of the file view's directory listing. */
export type Listing = Awaited<ReturnType<SkillFormFs['listSubdirectoryNames']>>;
/** One answer of the file view's entry probe. */
export type Probe = Awaited<ReturnType<SkillFormFs['entryKind']>>;
/** One answer of the file view's file read. */
export type Read = Awaited<ReturnType<SkillFormFs['readRegularFileText']>>;

/** The answers one test gives, keyed by repo-relative path. */
export interface FakeEstate {
  /** What listing each directory answers. */
  readonly listings: ReadonlyMap<string, Listing>;
  /** What probing each entry answers. */
  readonly probes: ReadonlyMap<string, Probe>;
  /** What reading each file answers. */
  readonly reads: ReadonlyMap<string, Read>;
}

/** The file view of an estate: one map lookup per method. */
export function fileViewOf(estate: FakeEstate): SkillFormFs {
  return {
    listSubdirectoryNames: async (path) => estate.listings.get(path) ?? { kind: 'ok', value: [] },
    entryKind: async (path) => estate.probes.get(path) ?? { kind: 'ok', value: 'absent' },
    readRegularFileText: async (path) => estate.reads.get(path) ?? { kind: 'ok', value: undefined },
  };
}

/** An answer that carries a value. */
export function found<T>(value: T): { readonly kind: 'ok'; readonly value: T } {
  return { kind: 'ok', value };
}

/** The text of a canonical file with the given name and a short description. */
export function canonicalText(name: string): string {
  return `---\nname: ${name}\nclassification: passive\ndescription: Does one thing.\n---\n\n# A skill\n`;
}

/** The text of a host-values file that declares the given skill prefix. */
export function hostValuesText(skillPrefix: string): string {
  return JSON.stringify({ scope: '@example', skill_prefix: skillPrefix });
}

/** The file and the standard of each finding of an inspection that was made. */
export function findingsOf(inspection: Result<SkillEstateReport, readonly string[]>): string[][] {
  return unwrap(inspection).findings.map((finding) => [finding.file, finding.standard]);
}

/** The canonical file of a flat skill. */
export const ALPHA = '.agent/skills/alpha/SKILL-CANONICAL.md';
/** The canonical file of a skill under a concern. */
export const BETA = '.agent/skills/a-concern/beta/SKILL-CANONICAL.md';
/** The entry named `evals` of the flat skill. */
export const ALPHA_EVALS = '.agent/skills/alpha/evals';
/** The evals file of the flat skill. */
export const ALPHA_EVALS_FILE = '.agent/skills/alpha/evals/evals.json';
/** The trigger file of the flat skill. */
export const ALPHA_TRIGGERS_FILE = '.agent/skills/alpha/evals/trigger-validation.json';
/** The entry named `evals` of the skill under a concern. */
export const BETA_EVALS = '.agent/skills/a-concern/beta/evals';
/** The evals file of the skill under a concern. */
export const BETA_EVALS_FILE = '.agent/skills/a-concern/beta/evals/evals.json';
/** The file the estate declares its skill prefix in. */
export const HOST_VALUES = '.agent/family/host.json';
/** The schema document that holds the shape of the host values. */
export const FAMILY_SCHEMA = '.agent/practice-core/schemas/family-conformance.schema.json';
/** The folder of retained results of the flat skill. */
export const ALPHA_RESULTS = '.agent/skills/alpha/evals/results';
/** The result of the one retained run of the flat skill's cases. */
export const ALPHA_RESULT_FILE =
  '.agent/skills/alpha/evals/results/2026-01-01T00-00-00Z/result-cases.json';
/** The folder of retained results of the skill under a concern. */
export const BETA_RESULTS = '.agent/skills/a-concern/beta/evals/results';
/** The result of the one retained run of that skill's cases. */
export const BETA_RESULT_FILE =
  '.agent/skills/a-concern/beta/evals/results/2026-01-01T00-00-00Z/result-cases.json';
/** The kinds of entry named `evals` that are not a folder. */
export const NOT_FOLDERS: readonly ('file' | 'other')[] = ['file', 'other'];
/** The kinds of entry at a trigger file's path that are not a regular file. */
export const NOT_REGULAR_FILES: readonly ('directory' | 'other')[] = ['directory', 'other'];
/** The text of a `trigger-validation.json` the eval runner reads. */
export const RUNNABLE_TRIGGERS_TEXT = JSON.stringify([
  { query: 'Do the thing.', should_trigger: true },
]);
/** The text of an `evals.json` the eval runner reads, for the skill named. */
export function runnableEvalsText(skillName: string): string {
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
export const BETA_FIRST_MODE = '.agent/skills/a-concern/beta/references/first.md';
/** The second mode file the skill under a concern declares. */
export const BETA_SECOND_MODE = '.agent/skills/a-concern/beta/references/second.md';
/**
 * The text of the canonical file of `beta` with a description of the given
 * length and a `metadata.modes` that holds the given value.
 */
export function canonicalTextWithModes(descriptionLength: number, modes: string): string {
  const description = 'a'.repeat(descriptionLength);
  return `---\nname: beta\ndescription: ${description}\nmetadata:\n  modes: "${modes}"\n---\n\n# Beta\n`;
}
/** The message every failing answer carries. */
export const SEAM_FAILURE = 'the seam failed';
/** The answer of a call that failed. */
export const FAILED = { kind: 'failure', message: SEAM_FAILURE } satisfies Read;

/** A schema document that asks the host values for a scope and a skill prefix. */
export const FAMILY_SCHEMA_TEXT = JSON.stringify({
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
 * A flat skill with evals, a retained result and a trigger file, and a skill
 * under a concern with evals and a retained result, both meeting every
 * standard under the prefix `example-`, beside a directory that holds no
 * skill.
 */
export const CONFORMING: FakeEstate = {
  listings: new Map([
    ['.agent/skills', found(['alpha', 'a-concern', 'holds-no-skill'])],
    ['.agent/skills/a-concern', found(['beta'])],
    [ALPHA_RESULTS, found(['2026-01-01T00-00-00Z'])],
    [BETA_RESULTS, found(['2026-01-01T00-00-00Z'])],
  ]),
  probes: new Map<string, Probe>([
    [ALPHA, found('file')],
    [BETA, found('file')],
    [ALPHA_EVALS, found('directory')],
    [ALPHA_RESULTS, found('directory')],
    [ALPHA_RESULT_FILE, found('file')],
    [ALPHA_TRIGGERS_FILE, found('file')],
    [BETA_EVALS, found('directory')],
    [BETA_RESULTS, found('directory')],
    [BETA_RESULT_FILE, found('file')],
  ]),
  reads: new Map<string, Read>([
    [HOST_VALUES, found(hostValuesText('example-'))],
    [FAMILY_SCHEMA, found(FAMILY_SCHEMA_TEXT)],
    [ALPHA, found(canonicalText('alpha'))],
    [BETA, found(canonicalText('beta'))],
    [ALPHA_EVALS_FILE, found(runnableEvalsText('alpha'))],
    [ALPHA_TRIGGERS_FILE, found(RUNNABLE_TRIGGERS_TEXT)],
    [BETA_EVALS_FILE, found(runnableEvalsText('beta'))],
  ]),
};

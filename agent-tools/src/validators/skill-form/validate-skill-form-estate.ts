/**
 * The estate inspection of the skill-form validator: every skill the estate
 * authors, read through an injected file view and judged against the form
 * standards.
 *
 * @remarks
 * Three existing instruments do the reading, so this validator sees the
 * corpus and the strings the adapter generator sees:
 *
 * - the skills this validator reads are the ones the shared skill walk finds
 *   (`collectCanonicalSkillPaths`, the validators' consumer of
 *   `skills-adapter-generate/skill-tree-walk.ts`, which owns the three-tier
 *   shape of `.agent/skills/`);
 * - each canonical file's frontmatter is read by the adapter generator's own
 *   reader (`parseFrontmatter` in `skills-adapter-generate/discovery.ts`);
 * - the standards are judged by the pure `findSkillFormFindings`.
 *
 * A directory under `.agent/skills/` that holds no canonical file at any tier
 * is not a skill and is left to the adapter checker, which reports it.
 *
 * The file view distinguishes failure from absence on every read. A read that
 * fails, a canonical file that is not a regular file, and an estate in which
 * no skill is found are each a refusal of the scan, never a pass over fewer
 * skills than the estate holds.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { FsRead } from '../../skills-adapter-generate/carriage-fs.js';
import { CANONICAL_FILENAME, parseFrontmatter } from '../../skills-adapter-generate/discovery.js';
import { collectCanonicalSkillPaths } from '../portability/skills-walk.js';

import {
  evalsDirectoryOf,
  evalsFileOf,
  type EvalsObservation,
} from './validate-skill-form-evals.js';
import type { SkillFormFinding } from './validate-skill-form-finding.js';
import { findSkillFormFindings, type SkillObservation } from './validate-skill-form-standards.js';

/** The directory the estate's skills live under, relative to the repository root. */
const SKILLS_ROOT = '.agent/skills';

/**
 * The file view the inspection reads through.
 *
 * @remarks
 * Every path is relative to the repository root and written with forward
 * slashes; the entry file joins it to the root for the host. Each method
 * answers with the value or with a typed failure, and absence is a value.
 */
export interface SkillFormFs {
  /** The names of the directories directly inside a directory; none when it is absent. */
  listSubdirectoryNames(relativeDirectory: string): Promise<FsRead<readonly string[]>>;
  /** What an entry is, a link never followed; `absent` when nothing is there. */
  entryKind(relativePath: string): Promise<FsRead<'file' | 'directory' | 'other' | 'absent'>>;
  /** The text of a regular file; `undefined` when no regular file is at the path. */
  readRegularFileText(relativePath: string): Promise<FsRead<string | undefined>>;
}

/** What one inspection of the estate found. */
export interface SkillEstateReport {
  /** How many skills were read. */
  readonly skillCount: number;
  /** How many of them have an `evals` folder. */
  readonly evalsFolderCount: number;
  /** Every standard broken, in the order of the files the findings name. */
  readonly findings: readonly SkillFormFinding[];
}

/**
 * Orders two paths by code unit.
 *
 * @remarks
 * The order is the same on every host and in every locale, which a locale
 * comparison of paths holding hyphens and slashes is not.
 */
function byCodeUnit(left: string, right: string): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}

/**
 * The value of one read made during the walk.
 *
 * @remarks
 * The shared walk's probe has no failure arm. A failed read is recorded in
 * `failures` and `whenFailed` stands in for it so that the walk can finish;
 * the caller refuses the scan when anything was recorded, so the stand-in
 * never reaches a verdict.
 */
function valueOrRecorded<T>(read: FsRead<T>, whenFailed: T, failures: string[]): T {
  if (read.kind === 'failure') {
    failures.push(read.message);
    return whenFailed;
  }
  return read.value;
}

/** The canonical file of every skill, or why the walk could not be made. */
async function walkCanonicalPaths(
  fs: SkillFormFs,
): Promise<Result<readonly string[], readonly string[]>> {
  const failures: string[] = [];
  const { canonicalPaths } = await collectCanonicalSkillPaths({
    listSubdirs: async (relativeDirectory) =>
      valueOrRecorded(await fs.listSubdirectoryNames(relativeDirectory), [], failures),
    exists: async (relativePath) =>
      valueOrRecorded(await fs.entryKind(relativePath), 'absent', failures) !== 'absent',
  });
  if (failures.length > 0) {
    return err(failures);
  }
  if (canonicalPaths.length === 0) {
    return err([
      `no ${CANONICAL_FILENAME} found under ${SKILLS_ROOT}; a pass over no skill is refused`,
    ]);
  }
  return ok(canonicalPaths);
}

/** What a skill's directory holds under the name `evals`, or why it could not be read. */
async function observeEvals(
  fs: SkillFormFs,
  canonicalPath: string,
): Promise<Result<EvalsObservation, string>> {
  const directory = await fs.entryKind(evalsDirectoryOf(canonicalPath));
  if (directory.kind === 'failure') {
    return err(directory.message);
  }
  if (directory.value !== 'directory') {
    return ok({ kind: 'no-evals-directory' });
  }
  const file = await fs.readRegularFileText(evalsFileOf(canonicalPath));
  if (file.kind === 'failure') {
    return err(file.message);
  }
  if (file.value === undefined) {
    return ok({ kind: 'evals-json-absent' });
  }
  return ok({ kind: 'evals-json', text: file.value });
}

/** What was read about one skill, or why it could not be read. */
async function observeSkill(
  fs: SkillFormFs,
  canonicalPath: string,
): Promise<Result<SkillObservation, string>> {
  const canonical = await fs.readRegularFileText(canonicalPath);
  if (canonical.kind === 'failure') {
    return err(canonical.message);
  }
  if (canonical.value === undefined) {
    return err(`${canonicalPath}: not a regular file, so it was not read (a link is not followed)`);
  }
  const evals = await observeEvals(fs, canonicalPath);
  if (!evals.ok) {
    return evals;
  }
  return ok({
    canonicalPath,
    frontmatter: parseFrontmatter(canonical.value),
    evals: evals.value,
  });
}

/**
 * The report of the skills observed.
 *
 * @remarks
 * The findings are put in the order of the files they name, whatever order
 * the host listed the directories in. The sort is stable, so the findings on
 * one file keep the order the standards were judged in.
 */
function reportOf(observations: readonly SkillObservation[]): SkillEstateReport {
  return {
    skillCount: observations.length,
    evalsFolderCount: observations.filter(
      (observation) => observation.evals.kind !== 'no-evals-directory',
    ).length,
    findings: observations
      .flatMap((observation) => findSkillFormFindings(observation))
      .sort((left, right) => byCodeUnit(left.file, right.file)),
  };
}

/**
 * Inspect every skill the estate authors against the form standards.
 *
 * @param fs - The file view to read the estate through.
 * @returns The report, or every reason the scan could not be made: a read
 * that failed, a canonical file that is not a regular file, or no skill found.
 */
export async function inspectSkillEstate(
  fs: SkillFormFs,
): Promise<Result<SkillEstateReport, readonly string[]>> {
  const walked = await walkCanonicalPaths(fs);
  if (!walked.ok) {
    return walked;
  }
  const observations: SkillObservation[] = [];
  const failures: string[] = [];
  for (const canonicalPath of walked.value) {
    const observation = await observeSkill(fs, canonicalPath);
    if (observation.ok) {
      observations.push(observation.value);
    } else {
      failures.push(observation.error);
    }
  }
  return failures.length > 0 ? err(failures) : ok(reportOf(observations));
}

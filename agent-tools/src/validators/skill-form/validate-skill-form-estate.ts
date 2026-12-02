/**
 * The estate inspection of the skill-form validator: the estate's skills, read
 * through an injected file view and judged against the form standards.
 *
 * @remarks
 * The skills read are the ones the shared skill walk finds
 * (`collectCanonicalSkillPaths`, the validators' consumer of
 * `skills-adapter-generate/skill-tree-walk.ts`, which owns the three-tier
 * shape of `.agent/skills/`): a real directory, at one of the three tiers,
 * that holds a `SKILL-CANONICAL.md`. Three shapes are outside that walk and
 * are not read here:
 *
 * - a `SKILL-CANONICAL.md` inside the shared references folder at the root
 *   (`references/`), which holds documents and no skill; the adapter checker
 *   reports it;
 * - a `SKILL-CANONICAL.md` beneath another skill's directory, because the walk
 *   stops at the first canonical file it meets on the way down;
 * - a skill directory that is a link, because the file view lists real
 *   directories only, as the adapter generator's own does.
 *
 * A directory that holds no canonical file at any tier is not a skill; the
 * adapter checker reports it.
 *
 * Within the skills the walk finds, the scan is whole or it is refused. A
 * listing, probe or read that fails, a canonical file that is not a regular
 * file, a skill prefix that cannot be read, and a walk that finds no skill are
 * each a refusal of the scan, never a pass over fewer skills than the walk
 * would have found.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { FsRead } from '../../skills-adapter-generate/carriage-fs.js';
import { CANONICAL_FILENAME } from '../../skills-adapter-generate/discovery.js';
import { collectCanonicalSkillPaths } from '../portability/skills-walk.js';

import { hasEvalsFolder } from './validate-skill-form-evals.js';
import type { SkillFormFinding } from './validate-skill-form-finding.js';
import { observeSkill, readSkillPrefix, type SkillFormFs } from './validate-skill-form-readings.js';
import { findSkillFormFindings, type SkillObservation } from './validate-skill-form-standards.js';

/** The directory the estate's skills live under, relative to the repository root. */
const SKILLS_ROOT = '.agent/skills';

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

/** The canonical file of every skill the walk finds, or why the walk could not be made. */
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

/** The observation of every skill, or every reason a skill could not be read. */
async function observeSkills(
  fs: SkillFormFs,
  canonicalPaths: readonly string[],
): Promise<Result<readonly SkillObservation[], readonly string[]>> {
  const observations: SkillObservation[] = [];
  const failures: string[] = [];
  for (const canonicalPath of canonicalPaths) {
    const observation = await observeSkill(fs, canonicalPath);
    if (observation.ok) {
      observations.push(observation.value);
    } else {
      failures.push(observation.error);
    }
  }
  return failures.length > 0 ? err(failures) : ok(observations);
}

/**
 * The report of the skills observed.
 *
 * @remarks
 * The findings are put in the order of the files they name, whatever order
 * the host listed the directories in.
 */
function reportOf(
  observations: readonly SkillObservation[],
  skillPrefix: string,
): SkillEstateReport {
  return {
    skillCount: observations.length,
    evalsFolderCount: observations.filter((observation) => hasEvalsFolder(observation.evals))
      .length,
    findings: observations
      .flatMap((observation) => findSkillFormFindings(observation, skillPrefix))
      .sort((left, right) => byCodeUnit(left.file, right.file)),
  };
}

/**
 * Inspect the estate's skills against the form standards.
 *
 * @param fs - The file view to read the estate through.
 * @returns The report, or every reason the scan could not be made: a skill
 * prefix that could not be read, a walk that failed or found no skill, or
 * skills that could not be read.
 */
export async function inspectSkillEstate(
  fs: SkillFormFs,
): Promise<Result<SkillEstateReport, readonly string[]>> {
  const skillPrefix = await readSkillPrefix(fs);
  if (!skillPrefix.ok) {
    return err([skillPrefix.error]);
  }
  const walked = await walkCanonicalPaths(fs);
  if (!walked.ok) {
    return walked;
  }
  const observed = await observeSkills(fs, walked.value);
  if (!observed.ok) {
    return observed;
  }
  return ok(reportOf(observed.value, skillPrefix.value));
}

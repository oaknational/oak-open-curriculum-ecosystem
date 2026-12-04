/**
 * The skills estate of one checkout, as the `skill-use` topic reads it: the
 * skills that exist now, the prefix their adapters carry, and where each
 * skill's use log lies.
 *
 * @remarks
 * The estate is read from one root, the repository's primary checkout, and
 * every path the topic writes comes from that same reading. The skills are
 * the ones adapter discovery finds (`discoverCanonicals`), so the topic and
 * the adapter generator agree on what a skill is; the prefix is the one the
 * estate declares in `.agent/family/host.json`, read through the skill-form
 * validator's reader. A skill that exists only on the branch of another
 * worktree is, for a run, a name that is no skill now.
 *
 * A failure is returned as text that names repository-relative paths only.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { discoverCanonicals } from '../skills-adapter-generate/discovery.js';
import { SKILL_LOGS_DIRECTORY } from '../skills-adapter-generate/skill-tree-walk.js';
import { readSkillPrefix } from '../validators/skill-form/validate-skill-form-readings.js';

import { compareText } from './compare-text.js';
import type { SkillUseFileSystem } from './file-system.js';
import type { SkillRef } from './skill-population.js';

/** The skills root, relative to a checkout. */
const SKILLS_ROOT = '.agent/skills';

/** The file a skill's use log is kept in, inside the skill's log directory. */
const USE_LOG_FILENAME = 'use.jsonl';

/** The skills that exist now and the prefix their adapters carry. */
export interface SkillEstate {
  readonly prefix: string;
  /** The current skills, in leaf-id order. */
  readonly skills: readonly SkillRef[];
}

/**
 * The path of a use log, relative to the checkout, with forward slashes.
 *
 * @param relativeDir - A skill's folder, or a retired skill's, below the skills root.
 * @returns The log file's repository-relative path.
 */
export function logPathOfUse(relativeDir: string): string {
  return `${SKILLS_ROOT}/${relativeDir}/${SKILL_LOGS_DIRECTORY}/${USE_LOG_FILENAME}`;
}

/**
 * Read a checkout's skills estate.
 *
 * @param repoRoot - Absolute path of the checkout.
 * @param fs - The read seam.
 * @returns The estate, or why it could not be read: no skill found, two
 *   skills sharing a leaf id (a log is kept by leaf id, so each must be
 *   unique), or a prefix the estate does not declare. A failed read rejects.
 */
export async function readSkillEstate(
  repoRoot: string,
  fs: SkillUseFileSystem,
): Promise<Result<SkillEstate, string>> {
  const discovered = await discoverCanonicals(repoRoot, {
    readFileOrUndefined: (path) => fs.readText(path),
    listSubdirectoryNames: async (path) => (await fs.listDirectories(path)) ?? [],
    holdsAnyFile: async (path) => ((await fs.listFiles(path)) ?? []).length > 0,
  });
  if (discovered.duplicates.length > 0) {
    return err(`more than one skill is named ${discovered.duplicates.join(', ')}`);
  }
  if (discovered.canonicals.length === 0) {
    return err(`no skill was found under ${SKILLS_ROOT} in the primary checkout`);
  }
  const prefix = await readSkillPrefix({
    readRegularFileText: async (relativePath) => ({
      kind: 'ok',
      value: await fs.readText(`${repoRoot}/${relativePath}`),
    }),
  });
  if (!prefix.ok) {
    return err(`the estate's skill prefix could not be read: ${prefix.error}`);
  }
  const skills = discovered.canonicals
    .map(({ id, relativeDir }) => ({ id, relativeDir }))
    .sort((left, right) => compareText(left.id, right.id));
  return ok({ prefix: prefix.value, skills });
}

/** A use log whose folder holds no skill now. */
export interface StrayLog {
  /** The folder that holds the log's directory, below the skills root. */
  readonly relativeDir: string;
  readonly text: string;
}

/** How far below the skills root a skill's folder can lie. */
const MAX_TIER = 3;

/**
 * The use logs below a checkout's skills root that are no current skill's:
 * what a renamed, moved or removed skill leaves behind.
 *
 * @remarks
 * Every folder as deep as a skill's folder can lie is looked in, whatever
 * else it holds, so a log is found whether the adapter walk calls its folder
 * a retired log or a dead end. A current skill's folder is not looked into.
 *
 * @param repoRoot - Absolute path of the checkout.
 * @param skills - The current skills.
 * @param fs - The read seam.
 * @returns Each log that holds any text, in folder order.
 */
export async function findStrayLogs(
  repoRoot: string,
  skills: readonly SkillRef[],
  fs: SkillUseFileSystem,
): Promise<readonly StrayLog[]> {
  const current = new Set(skills.map((skill) => skill.relativeDir));
  const found: StrayLog[] = [];
  const lookIn = async (relativeDir: string, tier: number): Promise<void> => {
    if (current.has(relativeDir)) {
      return;
    }
    const text = await fs.readText(`${repoRoot}/${logPathOfUse(relativeDir)}`);
    if (text !== undefined && text.trim().length > 0) {
      found.push({ relativeDir, text });
    }
    if (tier < MAX_TIER) {
      await lookBelow(relativeDir, tier);
    }
  };
  const lookBelow = async (relativeDir: string, tier: number): Promise<void> => {
    const directory =
      relativeDir === ''
        ? `${repoRoot}/${SKILLS_ROOT}`
        : `${repoRoot}/${SKILLS_ROOT}/${relativeDir}`;
    for (const child of (await fs.listDirectories(directory)) ?? []) {
      if (child !== SKILL_LOGS_DIRECTORY) {
        await lookIn(relativeDir === '' ? child : `${relativeDir}/${child}`, tier + 1);
      }
    }
  };
  await lookBelow('', 0);
  return found.sort((left, right) => compareText(left.relativeDir, right.relativeDir));
}

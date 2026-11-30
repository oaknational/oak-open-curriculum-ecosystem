/**
 * The form standards a canonical skill is held to, and the pure function that
 * judges what was read about one skill against them.
 *
 * @remarks
 * A skill is a directory under `.agent/skills/` that holds a
 * `SKILL-CANONICAL.md`. This module holds the Agent Skills specification's
 * limits on the frontmatter `name`, `description` and `compatibility`
 * (https://agentskills.io/specification) and composes them with the eval-home
 * standard (`validate-skill-form-evals.ts`).
 *
 * The frontmatter arrives already read by the adapter generator's own reader
 * (`parseFrontmatter` in `skills-adapter-generate/discovery.ts`), and the
 * generator emits a canonical's `description` as that reader returned it, so
 * the string measured here is the string the adapters carry. A frontmatter the
 * reader refuses is itself a finding: nothing in it can be measured, and no
 * adapter is generated from it.
 *
 * Nothing in this module reads a file. The estate inspection
 * (`validate-skill-form-estate.ts`) makes the observations and the entry file
 * (`validate-skill-form.ts`) prints the findings.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { FrontmatterRead } from '../../skills-adapter-generate/canonical-frontmatter.js';

import { findEvalsFindings, type EvalsObservation } from './validate-skill-form-evals.js';
import type { SkillFormFinding } from './validate-skill-form-finding.js';

/**
 * The longest a skill's `name` may be, in characters.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its frontmatter table gives `name` the constraints "Max 64
 * characters. Lowercase letters, numbers, and hyphens only. Must not start or
 * end with a hyphen." and its `name` field section says "Must be 1-64
 * characters".
 */
export const MAX_NAME_CHARACTERS = 64;

/**
 * The longest a skill's `description` may be, in characters.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its frontmatter table gives `description` the constraints "Max
 * 1024 characters. Non-empty. Describes what the skill does and when to use
 * it." and its `description` field section says "Must be 1-1024 characters".
 */
export const MAX_DESCRIPTION_CHARACTERS = 1024;

/**
 * The longest a skill's `compatibility` may be, in characters, where the skill
 * declares one.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its frontmatter table marks `compatibility` as not required and
 * gives it the constraints "Max 500 characters. Indicates environment
 * requirements (intended product, system packages, network access, etc.)."
 * and its `compatibility` field section says "Must be 1-500 characters if
 * provided".
 */
export const MAX_COMPATIBILITY_CHARACTERS = 500;

/**
 * The form of a skill's `name`: runs of lowercase letters and digits joined by
 * single hyphens, so no hyphen leads, trails or doubles.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its `name` field section says "May only contain unicode
 * lowercase alphanumeric characters (`a-z`, `0-9`) and hyphens (`-`)", "Must
 * not start or end with a hyphen (`-`)" and "Must not contain consecutive
 * hyphens (`--`)". The characters admitted here are the two ranges that
 * sentence spells out, `a-z` and `0-9`. A lowercase letter outside them is
 * refused, which is the narrower of the two readings the sentence allows.
 */
const NAME_FORM = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/** What was read about one skill. */
export interface SkillObservation {
  /** The canonical file, relative to the repository root, with forward slashes. */
  readonly canonicalPath: string;
  /** The adapter generator's own read of the canonical file's frontmatter. */
  readonly frontmatter: FrontmatterRead;
  /** What the skill's directory holds under the name `evals`. */
  readonly evals: EvalsObservation;
}

/**
 * How many characters a text holds, each Unicode code point counted once.
 *
 * @remarks
 * The specification states its limits in characters. A string's `length`
 * counts UTF-16 code units, which is two for a character outside the Basic
 * Multilingual Plane. The specification's reference validator (`skills-ref`,
 * in https://github.com/agentskills/agentskills) measures with Python's
 * `len`, which counts code points, and this count agrees with it.
 */
function countCharacters(text: string): number {
  return [...text].length;
}

/**
 * The finding on a field that is longer than its limit.
 *
 * @remarks
 * Every length limit is judged here, so `name`, `description` and
 * `compatibility` are counted the same way: on the string as the reader
 * returned it, surrounding white space included, because that is the string
 * the adapters carry.
 */
function lengthFindings(
  file: string,
  standard: 'name-length' | 'description-length' | 'compatibility-length',
  text: string,
  limit: number,
): SkillFormFinding[] {
  const length = countCharacters(text);
  if (length <= limit) {
    return [];
  }
  return [
    {
      file,
      standard,
      measured: `${String(length)} characters`,
      limit: `${String(limit)} characters`,
    },
  ];
}

/**
 * The findings on a `name` the reader accepted.
 *
 * @remarks
 * The directory rule is the specification's "Must match the parent directory
 * name" (https://agentskills.io/specification, `name` field section, read on
 * 2026-11-30).
 */
function nameFindings(file: string, name: string): SkillFormFinding[] {
  const findings: SkillFormFinding[] = [];
  if (!NAME_FORM.test(name)) {
    findings.push({
      file,
      standard: 'name-format',
      measured: JSON.stringify(name),
      limit:
        'lowercase letters a-z and digits 0-9 joined by single hyphens, with no leading, ' +
        'trailing or doubled hyphen',
    });
  }
  findings.push(...lengthFindings(file, 'name-length', name, MAX_NAME_CHARACTERS));
  const directoryName = posix.basename(posix.dirname(file));
  if (name !== directoryName) {
    findings.push({
      file,
      standard: 'name-matches-directory',
      measured: `name ${JSON.stringify(name)}`,
      limit: `the directory name ${JSON.stringify(directoryName)}`,
    });
  }
  return findings;
}

/**
 * The findings on a `description` the reader accepted.
 *
 * @remarks
 * Only the emptiness test trims; the length is judged on the description as
 * the reader returned it.
 */
function descriptionFindings(file: string, description: string): SkillFormFinding[] {
  const findings: SkillFormFinding[] = [];
  if (description.trim().length === 0) {
    findings.push({
      file,
      standard: 'description-not-empty',
      measured: `${String(countCharacters(description))} characters, all of them white space`,
      limit: 'at least one character that is not white space',
    });
  }
  findings.push(
    ...lengthFindings(file, 'description-length', description, MAX_DESCRIPTION_CHARACTERS),
  );
  return findings;
}

/**
 * The findings on the `compatibility` of a skill.
 *
 * @remarks
 * The field is optional in the specification, so a skill that declares none
 * has nothing to judge.
 */
function compatibilityFindings(
  file: string,
  compatibility: string | undefined,
): SkillFormFinding[] {
  if (compatibility === undefined) {
    return [];
  }
  return lengthFindings(file, 'compatibility-length', compatibility, MAX_COMPATIBILITY_CHARACTERS);
}

/** The findings on the canonical file's frontmatter. */
function frontmatterFindings(file: string, frontmatter: FrontmatterRead): SkillFormFinding[] {
  if (!frontmatter.ok) {
    return [
      {
        file,
        standard: 'frontmatter-readable',
        measured: frontmatter.error,
        limit:
          'a YAML frontmatter block with `name` and `description` as non-empty strings and ' +
          'every other field as the Agent Skills specification admits it',
      },
    ];
  }
  return [
    ...nameFindings(file, frontmatter.value.name),
    ...descriptionFindings(file, frontmatter.value.description),
    ...compatibilityFindings(file, frontmatter.value.compatibility),
  ];
}

/**
 * Every standard one skill breaks.
 *
 * @param observation - What was read about the skill.
 * @returns One finding per standard broken, the frontmatter's before the evals
 * folder's; empty when the skill meets every standard.
 */
export function findSkillFormFindings(observation: SkillObservation): SkillFormFinding[] {
  return [
    ...frontmatterFindings(observation.canonicalPath, observation.frontmatter),
    ...findEvalsFindings(observation.canonicalPath, observation.evals),
  ];
}

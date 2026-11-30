/**
 * The standards on a skill's two free-text frontmatter fields, `description`
 * and `compatibility`: each holds something other than white space, and each
 * is within the Agent Skills specification's length limit
 * (https://agentskills.io/specification).
 *
 * @remarks
 * The adapter generator emits both fields as its reader returned them
 * (`buildAdapterFrontmatter` in `skills-adapter-generate/adapter-render.ts`),
 * so the value measured here is the value the adapters carry. The length is
 * counted on that value, surrounding white space included; only the emptiness
 * test trims.
 *
 * The emptiness test on `description` is the one the specification's reference
 * validator makes (`skills-ref`, in https://github.com/agentskills/agentskills,
 * strips a description before asking whether it is empty). On `compatibility`
 * it is this repository's own: that validator holds a compatibility to its
 * length alone, and a `compatibility` of white space says nothing about an
 * environment.
 *
 * Nothing in this module reads a file.
 *
 * @packageDocumentation
 */

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/**
 * The longest a skill's `description` may be, in characters.
 *
 * @remarks
 * Agent Skills specification, https://agentskills.io/specification, read on
 * 2026-11-30. Its frontmatter table gives `description` the constraints "Max
 * 1024 characters. Non-empty. Describes what the skill does and when to use
 * it." and its `description` field section says "Must be 1-1024 characters".
 */
const MAX_DESCRIPTION_CHARACTERS = 1024;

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
const MAX_COMPATIBILITY_CHARACTERS = 500;

/**
 * How many characters a text holds, each Unicode code point counted once.
 *
 * @remarks
 * The specification states its limits in characters. A string's `length`
 * counts UTF-16 code units, which is two for a character outside the Basic
 * Multilingual Plane. The specification's reference validator (`skills-ref`,
 * in https://github.com/agentskills/agentskills) measures with Python's
 * `len`, which counts code points, and this count agrees with it: a letter
 * followed by a combining mark is two characters.
 *
 * @param text - The text to measure.
 * @returns The number of code points in it.
 */
export function countCharacters(text: string): number {
  return [...text].length;
}

/**
 * The findings on one free-text field: that it is only white space, and that
 * it is longer than its limit.
 */
function textFieldFindings(
  file: string,
  field: 'description' | 'compatibility',
  text: string,
  limit: number,
): SkillFormFinding[] {
  const findings: SkillFormFinding[] = [];
  const length = countCharacters(text);
  if (text.trim().length === 0) {
    findings.push({
      file,
      standard: `${field}-not-empty`,
      measured: `${String(length)} characters, all of them white space`,
      limit: 'at least one character that is not white space',
    });
  }
  if (length > limit) {
    findings.push({
      file,
      standard: `${field}-length`,
      measured: `${String(length)} characters`,
      limit: `${String(limit)} characters`,
    });
  }
  return findings;
}

/**
 * The findings on a `description` the reader accepted.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param description - The description as the reader returned it.
 * @returns The findings, emptiness before length.
 */
export function findDescriptionFindings(file: string, description: string): SkillFormFinding[] {
  return textFieldFindings(file, 'description', description, MAX_DESCRIPTION_CHARACTERS);
}

/**
 * The findings on the `compatibility` of a skill.
 *
 * @remarks
 * The field is optional in the specification, so a skill that declares none
 * has nothing to judge.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param compatibility - The compatibility as the reader returned it, or
 * `undefined` where the skill declares none.
 * @returns The findings, emptiness before length.
 */
export function findCompatibilityFindings(
  file: string,
  compatibility: string | undefined,
): SkillFormFinding[] {
  if (compatibility === undefined) {
    return [];
  }
  return textFieldFindings(file, 'compatibility', compatibility, MAX_COMPATIBILITY_CHARACTERS);
}

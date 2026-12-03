/**
 * The standards on a skill's two free-text frontmatter fields, `description`
 * and `compatibility`: each holds something other than white space, and each
 * is within its length limit. The limit on `compatibility` is the Agent Skills
 * specification's (https://agentskills.io/specification). The limits on
 * `description` are this estate's own and sit inside the specification's.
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
 * The estate's rule, `.agent/rules/skill-naming-and-description-quality.md`:
 * a session's listing has one budget for every skill it lists, so a
 * description earns its place by routing. The Agent Skills specification
 * (https://agentskills.io/specification, read on 2026-11-30) allows 1024
 * characters ("Must be 1-1024 characters"); this bound is inside it.
 */
const MAX_DESCRIPTION_CHARACTERS = 250;

/**
 * The longest the `description` of a skill with several modes may be, in
 * characters.
 *
 * @remarks
 * The same rule. One description that has to route several distinct requests
 * lost trigger cases at 250 characters that it kept when it stated every
 * mode. Which skills have several modes is decided by `hasSeveralModes` in
 * `validate-skill-form-modes.ts`.
 */
const MAX_SEVERAL_MODES_DESCRIPTION_CHARACTERS = 400;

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
  limitReason = '',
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
      limit: `${String(limit)} characters${limitReason}`,
    });
  }
  return findings;
}

/**
 * The findings on the `description` of a skill without several modes.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param description - The description as the reader returned it.
 * @returns The findings, emptiness before length.
 */
export function findDescriptionFindings(file: string, description: string): SkillFormFinding[] {
  return textFieldFindings(
    file,
    'description',
    description,
    MAX_DESCRIPTION_CHARACTERS,
    "; 400 where `metadata.modes` names two or more of the skill's files",
  );
}

/**
 * The findings on the `description` of a skill with several modes, which has
 * the longer bound.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param description - The description as the reader returned it.
 * @returns The findings, emptiness before length.
 */
export function findSeveralModesDescriptionFindings(
  file: string,
  description: string,
): SkillFormFinding[] {
  return textFieldFindings(
    file,
    'description',
    description,
    MAX_SEVERAL_MODES_DESCRIPTION_CHARACTERS,
    ', the bound of a skill whose `metadata.modes` names two or more files',
  );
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

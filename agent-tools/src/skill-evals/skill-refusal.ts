/**
 * Why a skill cannot be carried in a projected plugin.
 *
 * @packageDocumentation
 */

const HOST_SKILL = /^[a-z0-9][a-z0-9-]*$/u;

/** The two properties of a plugin skill the refusal reads. */
interface RefusableSkill {
  readonly hostSkill: string;
  readonly canonicalRelativeDir: string;
}

/** Whether `dir` is a normalised path relative to the repository root: no leading `/` or `./`, no trailing `/`, no `..`. */
function isNormalisedRelative(dir: string): boolean {
  const segments = dir.split('/');
  return (
    dir.length > 0 &&
    segments.every((segment) => segment.length > 0 && segment !== '.' && segment !== '..')
  );
}

/** Why one carried skill cannot be projected, or undefined when it can. */
export function skillRefusal(skill: RefusableSkill): string | undefined {
  if (!HOST_SKILL.test(skill.hostSkill)) {
    return `host skill name '${skill.hostSkill}' is not lower-case letters, digits and hyphens`;
  }
  if (!isNormalisedRelative(skill.canonicalRelativeDir)) {
    return `canonical directory '${skill.canonicalRelativeDir}' must be a normalised path relative to the repository root`;
  }
  return undefined;
}

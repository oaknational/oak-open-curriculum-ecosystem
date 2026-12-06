/**
 * The form standards a canonical skill is held to, composed: the pure function
 * that judges what was read about one skill against all of them.
 *
 * @remarks
 * The standards themselves live beside this module: the frontmatter `name`
 * (`validate-skill-form-name.ts`), the `description` and the `compatibility`
 * (`validate-skill-form-text-fields.ts`), the modes it declares
 * (`validate-skill-form-modes.ts`), the size of the canonical file
 * (`validate-skill-form-size.ts`), and the entry named `evals`
 * (`validate-skill-form-evals.ts`).
 *
 * The frontmatter arrives already read by the adapter generator's own reader
 * (`parseFrontmatter` in `skills-adapter-generate/canonical-document.ts`), so each
 * field is judged as the generator reads it. A frontmatter that reader refuses is
 * itself a finding: nothing in it can be measured, and no adapter is generated
 * from it. The reader's schema (`skills-adapter-generate/canonical-frontmatter.ts`)
 * is the Agent Skills specification's field table. Its refusal of an empty
 * string is the specification's own lower bound on `name`, `description` and
 * `compatibility`, and this repository's addition on `license` and
 * `allowed-tools`.
 *
 * Nothing in this module reads a file. The estate inspection
 * (`validate-skill-form-estate.ts`) makes the observations and decides which
 * skills are read.
 *
 * @packageDocumentation
 */

import type { FrontmatterRead } from '../../skills-adapter-generate/canonical-frontmatter.js';

import { findEvalsFindings, type EvalsObservation } from './validate-skill-form-evals.js';
import type { SkillFormFinding } from './validate-skill-form-finding.js';
import {
  findModesFindings,
  hasSeveralModes,
  type ModesObservation,
} from './validate-skill-form-modes.js';
import { findNameFindings } from './validate-skill-form-name.js';
import { findSizeFindings, type CanonicalSize } from './validate-skill-form-size.js';
import {
  findCompatibilityFindings,
  findDescriptionFindings,
  findSeveralModesDescriptionFindings,
} from './validate-skill-form-text-fields.js';

/** What was read about one skill. */
export interface SkillObservation {
  /** The canonical file, relative to the repository root, with forward slashes. */
  readonly canonicalPath: string;
  /** The adapter generator's own read of the canonical file's frontmatter. */
  readonly frontmatter: FrontmatterRead;
  /** The modes the frontmatter declares, with what is at each path. */
  readonly modes: ModesObservation;
  /** The measured size of the canonical file. */
  readonly size: CanonicalSize;
  /** What the skill's directory holds under the name `evals`. */
  readonly evals: EvalsObservation;
}

/** The findings on the canonical file's frontmatter. */
function frontmatterFindings(
  file: string,
  frontmatter: FrontmatterRead,
  modes: ModesObservation,
  skillPrefix: string,
): SkillFormFinding[] {
  if (!frontmatter.ok) {
    return [
      {
        file,
        standard: 'frontmatter-readable',
        measured: frontmatter.error,
        limit:
          "a YAML frontmatter block the adapter generator's schema admits: `name` and " +
          '`description` as non-empty strings, and each optional field as that schema reads it',
      },
    ];
  }
  const { name, description, compatibility } = frontmatter.value;
  return [
    ...findNameFindings(file, name, skillPrefix),
    ...(hasSeveralModes(modes)
      ? findSeveralModesDescriptionFindings(file, description)
      : findDescriptionFindings(file, description)),
    ...findCompatibilityFindings(file, compatibility),
    ...findModesFindings(file, modes),
  ];
}

/**
 * Every standard one skill breaks.
 *
 * @param observation - What was read about the skill.
 * @param skillPrefix - The estate's skill prefix, which every adapter's name
 * begins with.
 * @returns One finding per standard broken: the frontmatter's first (the
 * name's, then the description's, then the compatibility's, then the declared
 * modes'), then the size's, then those on the entry named `evals`. Empty when the skill meets
 * every standard.
 */
export function findSkillFormFindings(
  observation: SkillObservation,
  skillPrefix: string,
): SkillFormFinding[] {
  return [
    ...frontmatterFindings(
      observation.canonicalPath,
      observation.frontmatter,
      observation.modes,
      skillPrefix,
    ),
    ...findSizeFindings(observation.canonicalPath, observation.size),
    ...findEvalsFindings(observation.canonicalPath, observation.evals),
  ];
}

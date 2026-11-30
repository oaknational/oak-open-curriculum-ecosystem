/**
 * The eval-home standard of the skill-form validator: where a skill has an
 * `evals` folder, the folder holds a regular file `evals.json` whose content
 * parses as JSON.
 *
 * @remarks
 * The standard is this repository's eval home
 * (`.agent/directives/validation-strategy.md` §Eval home): "Skills, prompts and
 * sub-agents carry their evals as in-repo `evals/evals.json`". It asks only
 * that an `evals` folder which exists is well formed. It never asks a skill to
 * have one, because the same directive does not force an `evals/evals.json`
 * onto a capability that is not eval-shaped.
 *
 * The content is held to parsing as JSON and to nothing more. Whether it is a
 * well-formed set of eval cases is the eval runner's contract
 * (`skill-evals/fixture.ts`), judged when the evals run.
 *
 * Nothing in this module reads a file.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { parseJsonTextResult } from '../../core/json.js';

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/** The name of the folder a skill keeps its evals in. */
const EVALS_DIRECTORY_NAME = 'evals';

/** The name of the file that declares a skill's eval cases. */
const EVALS_FILENAME = 'evals.json';

/** What a skill's directory holds under the name `evals`. */
export type EvalsObservation =
  | {
      /** The directory holds no directory named `evals`. */
      readonly kind: 'no-evals-directory';
    }
  | {
      /** The `evals` directory holds no regular file named `evals.json`. */
      readonly kind: 'evals-json-absent';
    }
  | {
      /** The `evals` directory holds a regular file named `evals.json`. */
      readonly kind: 'evals-json';
      /** The text of that file. */
      readonly text: string;
    };

/**
 * The `evals` folder of the skill a canonical file belongs to.
 *
 * @param canonicalPath - The canonical file, relative to the repository root.
 * @returns The folder's path, relative to the repository root.
 */
export function evalsDirectoryOf(canonicalPath: string): string {
  return posix.join(posix.dirname(canonicalPath), EVALS_DIRECTORY_NAME);
}

/**
 * The `evals.json` file of the skill a canonical file belongs to.
 *
 * @param canonicalPath - The canonical file, relative to the repository root.
 * @returns The file's path, relative to the repository root.
 */
export function evalsFileOf(canonicalPath: string): string {
  return posix.join(evalsDirectoryOf(canonicalPath), EVALS_FILENAME);
}

/**
 * The findings on what a skill's directory holds under the name `evals`.
 *
 * @param canonicalPath - The skill's canonical file, relative to the repository root.
 * @param evals - What was observed under the name `evals`.
 * @returns At most one finding, naming the `evals.json` file to create or cure.
 */
export function findEvalsFindings(
  canonicalPath: string,
  evals: EvalsObservation,
): SkillFormFinding[] {
  if (evals.kind === 'no-evals-directory') {
    return [];
  }
  const file = evalsFileOf(canonicalPath);
  if (evals.kind === 'evals-json-absent') {
    return [
      {
        file,
        standard: 'evals-json-present',
        measured: 'no regular file at this path',
        limit: `a regular file named ${EVALS_FILENAME} in every ${EVALS_DIRECTORY_NAME} folder`,
      },
    ];
  }
  const parsed = parseJsonTextResult(evals.text, EVALS_FILENAME);
  if (parsed.ok) {
    return [];
  }
  return [
    {
      file,
      standard: 'evals-json-parses',
      measured: parsed.error.message,
      limit: 'content that parses as JSON',
    },
  ];
}

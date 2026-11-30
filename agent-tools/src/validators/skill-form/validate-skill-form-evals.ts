/**
 * The eval-home standards of the skill-form validator: where a skill's
 * directory holds an entry named `evals`, the entry is a folder, and the
 * folder holds a regular file `evals.json` whose content parses as JSON.
 *
 * @remarks
 * The standards are this repository's eval home
 * (`.agent/directives/validation-strategy.md` §Eval home): "Skills, prompts and
 * sub-agents carry their evals as in-repo `evals/evals.json`". They ask only
 * that an entry named `evals` which exists is well formed. They never ask a
 * skill to have one, because the same directive does not force an
 * `evals/evals.json` onto a capability that is not eval-shaped.
 *
 * The content is held to parsing as JSON and to nothing more. Whether it is a
 * well-formed set of eval cases is the eval runner's contract
 * (`parseSkillEvalsFixture` in `skill-evals/fixture.ts`), which the runner
 * applies when the evals run. This validator does not apply it.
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
      /** The directory holds nothing named `evals`. */
      readonly kind: 'no-evals-entry';
    }
  | {
      /** The entry named `evals` is there and is not a folder. */
      readonly kind: 'evals-not-a-folder';
      /** What it is: a regular file, or anything else (a link, a special file). */
      readonly found: 'file' | 'other';
    }
  | {
      /** The `evals` folder holds no regular file named `evals.json`. */
      readonly kind: 'evals-json-absent';
    }
  | {
      /** The `evals` folder holds a regular file named `evals.json`. */
      readonly kind: 'evals-json';
      /** The text of that file. */
      readonly text: string;
    };

/** What each kind of entry that is not a folder is called in a finding. */
const NOT_A_FOLDER_DESCRIPTIONS: Readonly<Record<'file' | 'other', string>> = {
  file: 'a regular file named evals',
  other:
    'an entry named evals that is neither a folder nor a regular file (a link or a special file)',
};

/**
 * The entry named `evals` of the skill a canonical file belongs to.
 *
 * @param canonicalPath - The canonical file, relative to the repository root.
 * @returns The entry's path, relative to the repository root.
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
 * Whether a skill has an `evals` folder.
 *
 * @param evals - What was observed under the name `evals`.
 * @returns True for a folder, with or without its `evals.json`; false where
 * nothing is named `evals` and where the entry is not a folder.
 */
export function hasEvalsFolder(evals: EvalsObservation): boolean {
  return evals.kind === 'evals-json' || evals.kind === 'evals-json-absent';
}

/** The finding on an `evals.json`'s text, or none when it parses as JSON. */
function evalsTextFindings(file: string, text: string): SkillFormFinding[] {
  const parsed = parseJsonTextResult(text, EVALS_FILENAME);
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

/**
 * The findings on what a skill's directory holds under the name `evals`.
 *
 * @param canonicalPath - The skill's canonical file, relative to the repository root.
 * @param evals - What was observed under the name `evals`.
 * @returns At most one finding, naming the entry or the `evals.json` to cure.
 */
export function findEvalsFindings(
  canonicalPath: string,
  evals: EvalsObservation,
): SkillFormFinding[] {
  if (evals.kind === 'no-evals-entry') {
    return [];
  }
  if (evals.kind === 'evals-not-a-folder') {
    return [
      {
        file: evalsDirectoryOf(canonicalPath),
        standard: 'evals-is-folder',
        measured: NOT_A_FOLDER_DESCRIPTIONS[evals.found],
        limit: `the eval home is a folder ${EVALS_DIRECTORY_NAME}/ holding ${EVALS_FILENAME}`,
      },
    ];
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
  return evalsTextFindings(file, evals.text);
}

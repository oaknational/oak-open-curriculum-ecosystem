/**
 * The eval-home standards of the skill-form validator: a skill's directory
 * holds a folder named `evals`, the folder holds a regular file `evals.json`
 * that the eval runner's reader accepts, at least one run of those cases is
 * retained beside it, and a `trigger-validation.json` beside it is one that
 * reader accepts too.
 *
 * @remarks
 * The standards are this repository's eval home
 * (`.agent/directives/validation-strategy.md` §Eval home): "Skills, prompts and
 * sub-agents carry their evals as in-repo `evals/evals.json`", and the
 * estate's skill standard (`.agent/skills/skill-canonical-template.md`): every
 * skill has a suite of cases and a retained result of it. They do not ask for
 * a trigger file.
 *
 * What a retained result is, and what the standard does not ask of one, is
 * in `validate-skill-form-results.ts`.
 *
 * The content of each file is held to the eval runner's own contract, the
 * readers `parseSkillEvalsFixture` and `parseTriggerValidation` in
 * `skill-evals/fixture.ts`, so one schema decides what each file is. A file
 * this validator passes is a file those readers accept. What the runner
 * refuses for another reason (a case that expects a skill the run does not
 * carry) depends on how it is run and is not judged here.
 *
 * Nothing in this module reads a file.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { parseSkillEvalsFixture, parseTriggerValidation } from '../../skill-evals/fixture.js';

import type { SkillFormFinding } from './validate-skill-form-finding.js';
import { findRetainedResultFindings } from './validate-skill-form-results.js';

/** The name of the folder a skill keeps its evals in. */
const EVALS_DIRECTORY_NAME = 'evals';

/** The name of the file that declares a skill's eval cases. */
const EVALS_FILENAME = 'evals.json';

/** The name of the file that declares the queries a skill should, or should not, fire on. */
const TRIGGERS_FILENAME = 'trigger-validation.json';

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
      /**
       * The text of the `trigger-validation.json` beside it; `undefined` when
       * the folder holds no regular file of that name.
       */
      readonly triggersText: string | undefined;
      /**
       * The run folders directly inside `evals/results/` that hold a regular
       * file `result-cases.json`; zero when there is no such folder.
       */
      readonly retainedResultCount: number;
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
 * The `trigger-validation.json` file of the skill a canonical file belongs to.
 *
 * @param canonicalPath - The canonical file, relative to the repository root.
 * @returns The file's path, relative to the repository root.
 */
export function triggersFileOf(canonicalPath: string): string {
  return posix.join(evalsDirectoryOf(canonicalPath), TRIGGERS_FILENAME);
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

/** The finding on an `evals.json`'s text, or none when the runner's reader accepts it. */
function evalsTextFindings(file: string, text: string): SkillFormFinding[] {
  const parsed = parseSkillEvalsFixture(text);
  if (parsed.ok) {
    return [];
  }
  return [
    {
      file,
      standard: 'evals-json-loads',
      measured: parsed.error.message,
      limit:
        'content the eval runner reads: a non-empty skill_name, at least one case, and no other key',
    },
  ];
}

/** The finding on a `trigger-validation.json`'s text, or none when the runner's reader accepts it. */
function triggersTextFindings(file: string, text: string): SkillFormFinding[] {
  const parsed = parseTriggerValidation(text);
  if (parsed.ok) {
    return [];
  }
  return [
    {
      file,
      standard: 'trigger-validation-loads',
      measured: parsed.error.message,
      limit:
        'content the eval runner reads: a list of entries, each a non-empty query and a should_trigger of true or false, and no other key',
    },
  ];
}

/**
 * The findings on what a skill's directory holds under the name `evals`.
 *
 * @param canonicalPath - The skill's canonical file, relative to the repository root.
 * @param evals - What was observed under the name `evals`.
 * @returns One finding naming the entry or the missing `evals.json`; or, where
 * the folder holds an `evals.json`, one finding for each of the two files the
 * runner's reader refuses, the `evals.json` first, then one where no result
 * of the cases is retained.
 */
export function findEvalsFindings(
  canonicalPath: string,
  evals: EvalsObservation,
): SkillFormFinding[] {
  if (evals.kind === 'no-evals-entry') {
    return [
      {
        file: evalsFileOf(canonicalPath),
        standard: 'evals-json-present',
        measured: `nothing named ${EVALS_DIRECTORY_NAME} in the skill's directory`,
        limit: `every skill has ${EVALS_DIRECTORY_NAME}/${EVALS_FILENAME} with at least one case`,
      },
    ];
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
  const triggersFindings =
    evals.triggersText === undefined
      ? []
      : triggersTextFindings(triggersFileOf(canonicalPath), evals.triggersText);
  return [
    ...evalsTextFindings(file, evals.text),
    ...triggersFindings,
    ...findRetainedResultFindings(evalsDirectoryOf(canonicalPath), evals.retainedResultCount),
  ];
}

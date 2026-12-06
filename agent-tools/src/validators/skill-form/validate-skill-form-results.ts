/**
 * The retained-result standard of the skill-form validator: beside a skill's
 * `evals.json`, at least one run of its cases is kept.
 *
 * @remarks
 * A retained result is a run folder directly inside `evals/results/` that
 * holds a regular file `result-cases.json`, the file the eval runner writes
 * for a run of the cases (it names the file `result-<suite>.json`, in
 * `skill-evals/suite.ts`; the name is repeated here, not shared). A run folder
 * that holds only traces, which are not committed, or only the result of a
 * trigger suite, is not one.
 *
 * The standard asks that such a result exists. It does not ask that the
 * result is a run of the present text of the skill or of its cases: that
 * would make every wording fix wait on a paid run.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { FsRead } from '../../skills-adapter-generate/carriage-fs.js';

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/** The name of the folder, inside `evals`, that holds one folder for each retained run. */
const RESULTS_DIRECTORY_NAME = 'results';

/** The name of the file a run of the cases leaves in its run folder. */
const CASES_RESULT_FILENAME = 'result-cases.json';

/** The two reads the count needs of the validator's file view. */
export interface RetainedResultsFs {
  /** The names of the directories directly inside a directory; none when it is absent. */
  listSubdirectoryNames(relativeDirectory: string): Promise<FsRead<readonly string[]>>;
  /** What an entry is, a link never followed; `absent` when nothing is there. */
  entryKind(relativePath: string): Promise<FsRead<'file' | 'directory' | 'other' | 'absent'>>;
}

/**
 * The folder of retained results inside a skill's `evals` folder.
 *
 * @param evalsDirectory - The skill's `evals` folder, relative to the repository root.
 * @returns The folder's path, relative to the repository root.
 */
export function resultsDirectoryOf(evalsDirectory: string): string {
  return posix.join(evalsDirectory, RESULTS_DIRECTORY_NAME);
}

/**
 * How many run folders of a skill hold the result of a run of its cases.
 *
 * @param fs - The file view to read the estate through.
 * @param evalsDirectory - The skill's `evals` folder, relative to the repository root.
 * @returns The count, or why a listing or a probe failed. A results entry
 * that is absent, a regular file or a link counts none: it is probed before
 * it is listed, so a link is never read through.
 */
export async function countRetainedResults(
  fs: RetainedResultsFs,
  evalsDirectory: string,
): Promise<Result<number, string>> {
  const resultsDirectory = resultsDirectoryOf(evalsDirectory);
  const resultsEntry = await fs.entryKind(resultsDirectory);
  if (resultsEntry.kind === 'failure') {
    return err(resultsEntry.message);
  }
  if (resultsEntry.value !== 'directory') {
    return ok(0);
  }
  const runFolders = await fs.listSubdirectoryNames(resultsDirectory);
  if (runFolders.kind === 'failure') {
    return err(runFolders.message);
  }
  let count = 0;
  for (const runFolderName of runFolders.value) {
    const entry = await fs.entryKind(
      posix.join(resultsDirectory, runFolderName, CASES_RESULT_FILENAME),
    );
    if (entry.kind === 'failure') {
      return err(entry.message);
    }
    if (entry.value === 'file') {
      count += 1;
    }
  }
  return ok(count);
}

/**
 * The finding on a skill with no retained result of its cases.
 *
 * @param evalsDirectory - The skill's `evals` folder, relative to the repository root.
 * @param retainedResultCount - How many run folders hold the result of a run of the cases.
 * @returns One finding at the results folder, or none when a result is retained.
 */
export function findRetainedResultFindings(
  evalsDirectory: string,
  retainedResultCount: number,
): SkillFormFinding[] {
  if (retainedResultCount > 0) {
    return [];
  }
  return [
    {
      file: resultsDirectoryOf(evalsDirectory),
      standard: 'evals-result-retained',
      measured: `no run folder here holds a regular file ${CASES_RESULT_FILENAME}`,
      limit:
        `at least one run of the cases retained: a folder in ${RESULTS_DIRECTORY_NAME}/ ` +
        `holding the ${CASES_RESULT_FILENAME} the eval runner wrote`,
    },
  ];
}

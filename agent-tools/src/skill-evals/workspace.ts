import type { EvalCase } from './fixture.js';

/**
 * The files a case places in the agent's working directory.
 *
 * @remarks
 * The runner starts a case's scaffold script in the agent's working
 * directory, once per arm, and the files the script leaves there are what
 * Read, Glob and Grep find (observed on 2026-12-10). The projection writes
 * the declared files as data under `workspaces/<case>/` at the plugin root,
 * outside the eval directory, because the runner takes every `case.yaml`
 * below that directory for a case. Beside each case's `case.yaml` it writes
 * one script, which copies the directory named after its own and does
 * nothing else. The script's text is the same for every case: a case's paths
 * and contents reach the plugin as data files only, never as shell.
 *
 * @packageDocumentation
 */

/** The scaffold script's file name, relative to the case directory. */
const SCAFFOLD_SCRIPT = 'scaffold.sh';

/** The plugin directory that holds each case's workspace files, a sibling of the eval directory. */
const WORKSPACES_DIR = 'workspaces';

const SCAFFOLD_CONTENT = [
  '#!/usr/bin/env bash',
  'set -eu',
  `here="$(CDPATH='' cd -- "$(dirname -- "\${BASH_SOURCE[0]}")" && pwd -P)"`,
  `cp -R "$here/../../${WORKSPACES_DIR}/$(basename -- "$here")/." .`,
  '',
].join('\n');

/** One projected workspace file, relative to the plugin root. */
interface WorkspaceProjectedFile {
  readonly path: string;
  readonly content: string;
  readonly executable: boolean;
}

/** Whether a case declares workspace files, so the runner must run its scaffold script. */
export function hasWorkspace(evalCase: EvalCase): boolean {
  return evalCase.workspace !== undefined;
}

/** The lines a case's `case.yaml` adds to name its scaffold script; none for a case with an empty workspace. */
export function scaffoldContextLines(evalCase: EvalCase): readonly string[] {
  return hasWorkspace(evalCase) ? ['context:', `  scaffold_script: ${SCAFFOLD_SCRIPT}`] : [];
}

/**
 * A case's workspace files as data, and the script that copies them; nothing
 * for a case that declares none.
 *
 * @param caseDir - The case's directory relative to the plugin root, `evals/<case>`.
 * @param name - The case's name, which is also its directory's.
 */
export function workspaceFiles(
  caseDir: string,
  name: string,
  evalCase: EvalCase,
): readonly WorkspaceProjectedFile[] {
  if (evalCase.workspace === undefined) {
    return [];
  }
  return [
    { path: `${caseDir}/${SCAFFOLD_SCRIPT}`, content: SCAFFOLD_CONTENT, executable: true },
    ...evalCase.workspace.map((workspaceFile) => ({
      path: `${WORKSPACES_DIR}/${name}/${workspaceFile.path}`,
      content: workspaceFile.content,
      executable: false,
    })),
  ];
}

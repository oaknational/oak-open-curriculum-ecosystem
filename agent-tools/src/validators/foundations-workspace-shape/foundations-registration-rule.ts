/**
 * The rule that every package of the foundations is a workspace of the
 * repository: pnpm-workspace.yaml covers its folder. One that is left out is
 * never built, linted or tested, and every gate over the workspaces is green.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries and the text of the workspace
 * file are handed in. The entries are matched as pnpm matches them, against the
 * path of a manifest, and a negated one takes a package out wherever it stands.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { parseWorkspacePatterns } from '../../bootstrap/install-time-manifest.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';

import { type Finding } from './foundations-findings.js';
import { packageFolders, readFolders } from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { WORKSPACE_PATH } from './foundations-overrides.js';

/**
 * Judge whether each package of the foundations is registered.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param workspace - The text of the workspace file. One that gives no entries
 * covers no package.
 * @returns One finding for each package the list names that has a manifest and
 * that no entry covers, or that a negated entry takes out.
 */
export function checkRegistered(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  workspace: string,
): readonly Finding[] {
  const parsed = parseWorkspacePatterns(WORKSPACE_PATH, workspace);
  const patterns = parsed.ok ? parsed.value : [];
  return packageFolders(layers, readFolders(entries))
    .filter(
      ({ folder, kind }) =>
        kind.kind !== 'unlisted-folder' && folder.files.includes('package.json'),
    )
    .filter(({ folder }) => !isCovered(folder.path, patterns))
    .map(({ folder }) => unregistered(folder.path));
}

function isCovered(folder: string, patterns: readonly string[]): boolean {
  const takenOut = patterns.filter((pattern) => pattern.startsWith('!'));
  return (
    patterns.some((pattern) => covers(pattern, folder)) &&
    !takenOut.some((pattern) => covers(pattern.slice(1), folder))
  );
}

/** Whether an entry matches a folder's manifest. One that opens with `!` matches none. */
function covers(pattern: string, folder: string): boolean {
  const manifests = path.posix.join(pattern, 'package.json');
  return path.posix.matchesGlob(`${folder}/package.json`, manifests);
}

function unregistered(folder: string): Finding {
  return {
    rule: 'foundations-packages-are-the-list',
    path: folder,
    what: `is a package that ${WORKSPACE_PATH} leaves out, so nothing builds, lints or tests it.`,
    cure:
      `Add its folder to the packages of ${WORKSPACE_PATH}, and remove any entry that takes it ` +
      'out.',
  };
}

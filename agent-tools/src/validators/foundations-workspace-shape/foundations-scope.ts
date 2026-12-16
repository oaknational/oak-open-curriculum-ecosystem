/**
 * What the gate of the foundations is held over: the closed list of tools, and
 * which of the files git tracks it reads, each with its place among the texts.
 *
 * @remarks
 * Pure: the entries and the files are handed in.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { LAYERS_PATH, README_PATH, type FoundationsTexts } from './foundations-gate.js';
import { WORKSPACE_PATH } from './foundations-overrides.js';
import { type FoundationsTools } from './foundations-tools.js';

/**
 * What the packages of the foundations may list for development: the closed
 * list. A tool joins it with its reason, in the pull request that first needs it.
 */
export const TOOLS: FoundationsTools = {
  every: [
    '@oaknational/eslint-plugin-standards',
    '@oaknational/workspace-config',
    'eslint',
    'typescript',
    'tsup',
    'vitest',
    '@vitest/coverage-v8',
    '@stryker-mutator/core',
    '@stryker-mutator/api',
    '@stryker-mutator/vitest-runner',
    '@stryker-mutator/typescript-checker',
    '@types/node',
  ],
  testSupport: ['@oaknational/type-helpers'],
};

/** Where the tools whose refusals link to the README have their source. */
const SOURCE_FOLDERS = [
  'agent-tools/src/validators/foundations-workspace-shape/',
  'packages/core/oak-eslint/src/',
];

/** The configuration that refuses an import by path, whose rule links there too. */
const CRUISER_PATH = '.dependency-cruiser.mjs';

/** The texts read one by one; the others are read as many of a kind. */
const SINGLE_TEXTS: ReadonlySet<string> = new Set([LAYERS_PATH, README_PATH, WORKSPACE_PATH]);

/**
 * Whether the gate judges the text of a tracked path.
 *
 * @param path - The path, from the repository's root.
 * @returns True for the list, the README, the workspace file, every manifest and
 * every source whose links to the README are read.
 */
export function isRead(path: string): boolean {
  return SINGLE_TEXTS.has(path) || isManifest(path) || isSource(path);
}

/**
 * Give each text read its place.
 *
 * @param entries - Every tracked entry.
 * @param files - The text of each entry that {@link isRead} names.
 * @returns What the gate judges, or the sentence that says which text is
 * missing: one that is tracked and was not read as text, or the workspace file
 * when it is not tracked. The gate itself answers a missing list or README.
 */
export function gatherTexts(
  entries: readonly TrackedEntry[],
  files: readonly ScanFile[],
): Result<FoundationsTexts, string> {
  const textOf = new Map(files.map(({ path, content }) => [path, content]));
  const dropped = entries.find(({ path }) => isRead(path) && !textOf.has(path));
  if (dropped !== undefined) {
    return err(`tracked file '${dropped.path}' is not text, so it could not be checked`);
  }
  const workspace = textOf.get(WORKSPACE_PATH);
  if (workspace === undefined) {
    return err(`'${WORKSPACE_PATH}' is not tracked, so its overrides could not be checked`);
  }
  return ok({
    layers: textOf.get(LAYERS_PATH),
    readme: textOf.get(README_PATH),
    manifests: files.filter(({ path }) => isManifest(path)),
    sources: files.filter(({ path }) => isSource(path)),
    workspace,
    entries,
  });
}

function isManifest(path: string): boolean {
  return path === 'package.json' || path.endsWith('/package.json');
}

function isSource(path: string): boolean {
  return (
    path === CRUISER_PATH ||
    (path.endsWith('.ts') &&
      !path.endsWith('.test.ts') &&
      SOURCE_FOLDERS.some((folder) => path.startsWith(folder)))
  );
}

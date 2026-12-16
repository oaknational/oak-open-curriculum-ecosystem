/**
 * What the gate of the foundations is held over: the closed list of tools, the
 * limits of a folder, and which of the files git tracks it reads, each with its
 * place among the texts.
 *
 * @remarks
 * Pure: the entries and the files are handed in.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type FolderLimits } from './foundations-folder-limits.js';
import { LAYERS_PATH, README_PATH, type FoundationsTexts } from './foundations-gate.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';
import { CONFIGURATION_FILE } from './foundations-one-configuration.js';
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

/** The most a folder of the foundations holds. A folder that needs more is divided, and these stay. */
export const LIMITS: FolderLimits = { typescriptFiles: 5, files: 7, folders: 7 };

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
 * @returns True for the list, the README, the workspace file, every manifest,
 * the lint configuration at the root of a package of the foundations, and every
 * source whose links to the README are read.
 */
export function isRead(path: string): boolean {
  return SINGLE_TEXTS.has(path) || isManifest(path) || isConfiguration(path) || isSource(path);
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
    configurations: files.filter(({ path }) => isConfiguration(path)),
    sources: files.filter(({ path }) => isSource(path)),
    workspace,
    entries,
  });
}

function isManifest(path: string): boolean {
  return path === 'package.json' || path.endsWith('/package.json');
}

/** Whether a path is the lint configuration at a package's root. */
function isConfiguration(path: string): boolean {
  const [folder, file] = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
  return file === CONFIGURATION_FILE && path === `${FOUNDATIONS_FOLDER}/${folder}/${file}`;
}

function isSource(path: string): boolean {
  return (
    path === CRUISER_PATH ||
    (path.endsWith('.ts') &&
      !path.endsWith('.test.ts') &&
      SOURCE_FOLDERS.some((folder) => path.startsWith(folder)))
  );
}

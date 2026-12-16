/**
 * The rule that every package of the foundations is linted by one
 * configuration: the same file in each, run by the same script, with no other
 * beside it and nothing tracked where it does not look.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries, the manifests and the
 * configurations are handed in.
 *
 * @packageDocumentation
 */

import { isJsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { packageFolders, readFolders, type Folder } from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/** The file that holds a package's lint configuration, at the package's root. */
export const CONFIGURATION_FILE = 'eslint.config.ts';

/** The whole text of that file, the same in every package. */
const CONFIGURATION = `import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
`;

/** The one `lint` script: a warning fails it, and it reads the whole package. */
const LINT_SCRIPT = 'eslint --max-warnings 0 .';

/** Any file ESLint takes for a configuration, of this form or the one before it. */
const ESLINT_CONFIGURATION = /^(?:eslint\.config\.|\.eslintrc)/u;

/** The folders at a package's root that the configuration ignores: what a build makes. */
const IGNORED_FOLDERS: ReadonlySet<string> = new Set([
  'dist',
  'coverage',
  'reports',
  '.turbo',
  '.stryker-tmp',
  'node_modules',
]);

const CURE =
  'Every package of the foundations is linted by one configuration with nothing ignored but ' +
  'build output. Mend the code the rule refuses.';

/**
 * Judge how each package of the foundations is linted.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @param configurations - The tracked {@link CONFIGURATION_FILE} of each package.
 * @returns In each package the list names, one finding for a configuration that
 * is missing or another text, for each further configuration, for another
 * `lint` script, and for each ignored folder that holds a tracked file.
 */
export function checkOneConfiguration(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
  configurations: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(
    [...manifests, ...configurations].map(({ path, content }) => [path, content]),
  );
  return packageFolders(layers, readFolders(entries))
    .filter(({ kind }) => kind.kind !== 'unlisted-folder')
    .flatMap(({ folder }) => [
      ...checkConfiguration(folder, textOf),
      ...furtherConfigurations(folder, entries),
      ...checkLintScript(folder, textOf),
      ...trackedWhereIgnored(folder),
    ]);
}

function checkConfiguration(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/${CONFIGURATION_FILE}`;
  const text = textOf.get(path);
  if (text === CONFIGURATION) {
    return [];
  }
  return [
    refused(
      path,
      text === undefined ? 'is not tracked.' : 'is not the one text every package has.',
    ),
  ];
}

function furtherConfigurations(
  { path: folder }: Folder,
  entries: readonly TrackedEntry[],
): readonly Finding[] {
  return entries
    .map(({ path }) => path)
    .filter((path) => path.startsWith(`${folder}/`) && path !== `${folder}/${CONFIGURATION_FILE}`)
    .filter((path) => ESLINT_CONFIGURATION.test(path.slice(path.lastIndexOf('/') + 1)))
    .map((path) => refused(path, 'is a second lint configuration.'));
}

function checkLintScript(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/package.json`;
  const manifest = manifestObject(textOf.get(path) ?? '');
  if (manifest === undefined) {
    return [];
  }
  const { scripts } = manifest;
  const isTheOne = isJsonObject(scripts) && scripts.lint === LINT_SCRIPT;
  return isTheOne ? [] : [refused(path, `has a lint script that is not "${LINT_SCRIPT}".`)];
}

function trackedWhereIgnored({ path, folders }: Folder): readonly Finding[] {
  return folders
    .filter((name) => IGNORED_FOLDERS.has(name))
    .map((name) =>
      refused(`${path}/${name}`, 'is a folder the lint ignores, and holds a tracked file.'),
    );
}

function refused(path: string, what: string): Finding {
  return { rule: 'foundations-one-configuration', path, what, cure: CURE };
}

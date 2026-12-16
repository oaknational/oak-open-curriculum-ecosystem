/**
 * The layers of the foundations as their list gives them: the list read from
 * its text, the name of each layer's package, and whose manifest a path is.
 *
 * @remarks
 * The list names the layers from the bottom up, and is the one statement of
 * their order. Nothing here names a layer: the list is an input to everything
 * that asks about one, and membership is tested on it as an array, so a folder
 * named `constructor` is a layer only when the list says so.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { parseJsonTextResult } from '../../core/json.js';

/** The folder that holds every package of the foundations, from the repository's root. */
export const FOUNDATIONS_FOLDER = 'packages/foundations';

/** The package of the last layer: the one external interface of the foundations. */
export const TOP_LAYER_PACKAGE = '@oaknational/foundations';

/** What the name of every other package of the foundations begins with. */
const INNER_PACKAGE_PREFIX = `${TOP_LAYER_PACKAGE}-`;

/** The folder of the package that holds what only tests import. */
const TEST_SUPPORT_FOLDER = 'test-support';

/** The folder of the package that holds what proves the others. */
const PROOFS_FOLDER = 'proofs';

/** The package that holds what only tests import. */
export const TEST_SUPPORT_PACKAGE = `${INNER_PACKAGE_PREFIX}${TEST_SUPPORT_FOLDER}`;

/** The package that holds what proves the others. */
export const PROOFS_PACKAGE = `${INNER_PACKAGE_PREFIX}${PROOFS_FOLDER}`;

/** The name of a layer, which is also the name of its folder, and of a folder in an importer's specifier. */
export const FOLDER_NAME = /^[a-z][a-z0-9-]*$/u;

/** The layers of the foundations, in their order. */
export interface FoundationsLayers {
  /** From the bottom up; the last is the top layer. */
  readonly names: readonly string[];
}

/** Whose manifest a `package.json` is, by where it stands. */
export type ManifestKind =
  | { readonly kind: 'layer'; readonly layer: string }
  | { readonly kind: 'test-support' | 'proofs' | 'misplaced' | 'estate' }
  | { readonly kind: 'unlisted-folder'; readonly folder: string };

/**
 * Read a list of layers: a JSON array of one or more distinct names, each the
 * name of a folder, and none of them the folder of a package that is no layer.
 *
 * @param text - The text of the list.
 * @returns The layers in the list's order, or an error that says which of
 * these failed.
 *
 * @example
 *
 * ```ts
 * parseLayers('["lower", "upper"]'); // { ok: true, value: { names: ['lower', 'upper'] } }
 * ```
 */
export function parseLayers(text: string): Result<FoundationsLayers, Error> {
  const parsed = parseJsonTextResult(text, 'the text');
  if (!parsed.ok) {
    return parsed;
  }
  if (!Array.isArray(parsed.value)) {
    return err(new Error('it is not a JSON array'));
  }
  if (parsed.value.length === 0) {
    return err(new Error('it names no layer'));
  }
  const names: string[] = [];
  for (const entry of parsed.value) {
    const name = parseLayerName(entry, names);
    if (!name.ok) {
      return name;
    }
    names.push(name.value);
  }
  return ok({ names });
}

/** Read one entry of the list as a layer's name, given the names before it. */
function parseLayerName(entry: unknown, before: readonly string[]): Result<string, Error> {
  const written = JSON.stringify(entry);
  if (typeof entry !== 'string') {
    return err(new Error(`the entry ${written} is not a string`));
  }
  if (!FOLDER_NAME.test(entry)) {
    return err(
      new Error(
        `${written} is not the name of a layer, which is lower-case letters, digits and hyphens, ` +
          'and opens with a letter',
      ),
    );
  }
  if (entry === TEST_SUPPORT_FOLDER || entry === PROOFS_FOLDER) {
    return err(new Error(`${written} is the name of a package that is no layer`));
  }
  return before.includes(entry) ? err(new Error(`${written} is there twice`)) : ok(entry);
}

/**
 * The name of a layer's package: the layer's own name after the foundations',
 * and the foundations' alone for the top layer.
 *
 * @param layers - The list of layers.
 * @param layer - A name of that list.
 * @returns The package's name, as a manifest lists it.
 */
export function packageNameOfLayer(layers: FoundationsLayers, layer: string): string {
  return layer === layers.names.at(-1) ? TOP_LAYER_PACKAGE : `${INNER_PACKAGE_PREFIX}${layer}`;
}

/**
 * Whether a name is one the packages of the foundations take: the top layer's,
 * or any name that begins as the others do.
 *
 * @param name - A package's name, as a manifest lists it.
 * @returns True for a name of the foundations, whether or not a package has it.
 */
export function isFoundationsName(name: string): boolean {
  return name === TOP_LAYER_PACKAGE || name.startsWith(INNER_PACKAGE_PREFIX);
}

/**
 * Whose manifest a `package.json` is. A package of the foundations is a folder
 * directly in theirs, with its manifest at its root, so one anywhere else under
 * that folder is misplaced; and one outside it is the estate's.
 *
 * @param layers - The list of layers.
 * @param path - The path of a `package.json`, from the repository's root, with
 * forward slashes.
 * @returns The manifest's kind.
 */
export function kindOfManifest(layers: FoundationsLayers, path: string): ManifestKind {
  if (!path.startsWith(`${FOUNDATIONS_FOLDER}/`)) {
    return { kind: 'estate' };
  }
  const [folder, ...beneath] = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
  if (beneath.length !== 1) {
    return { kind: 'misplaced' };
  }
  if (layers.names.includes(folder)) {
    return { kind: 'layer', layer: folder };
  }
  if (folder === TEST_SUPPORT_FOLDER || folder === PROOFS_FOLDER) {
    return { kind: folder };
  }
  return { kind: 'unlisted-folder', folder };
}

/**
 * The rule that a package of the foundations is entered by its elements and
 * nothing else: its `exports` names each of them, by the path of its folder, and
 * no other field opens a way in.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries and the manifests are handed in.
 *
 * @packageDocumentation
 */

import { isJsonObject, type JsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { holdsElements, packageFolders, placeFolders, readFolders } from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/**
 * Judge the `exports` of each package that holds elements.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @returns One finding for each element a package does not export, for each
 * export of anything else, for each element exported in another form, and for
 * each other field that opens a way in. A
 * manifest that is missing or no object is refused by other rules, and has no
 * finding here.
 */
export function checkExports(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(manifests.map(({ path, content }) => [path, content]));
  const folders = readFolders(entries);
  return packageFolders(layers, folders)
    .filter(({ kind }) => holdsElements(kind))
    .flatMap(({ folder }) => {
      const path = `${folder.path}/package.json`;
      const manifest = manifestObject(textOf.get(path) ?? '');
      const elements = placeFolders(folders, folder.path)
        .filter(({ place }) => place === 'element')
        .map((element) => element.folder.path.slice(folder.path.length + 1));
      return manifest === undefined
        ? []
        : [
            ...breachesOf(manifest, elements).map((what) => refused(path, what)),
            ...otherWaysIn(manifest).map((field) => secondWayIn(path, field)),
          ];
    });
}

function breachesOf({ exports = {} }: JsonObject, elements: readonly string[]): readonly string[] {
  if (!isJsonObject(exports)) {
    return ['has an exports that is not an object of subpaths.'];
  }
  const breaches = elements.flatMap((element) => breachOfElement(exports, element));
  const names = new Set(elements.map((element) => `./${element}`));
  for (const name in exports) {
    if (!names.has(name)) {
      breaches.push(`exports ${name}, which is no element of the package.`);
    }
  }
  return breaches;
}

/** The form is compared whole, order and all: a resolver takes the first condition that holds. */
function breachOfElement(exports: JsonObject, element: string): readonly string[] {
  const name = `./${element}`;
  if (exports[name] === undefined) {
    return [`does not export its element ${name}.`];
  }
  const form = JSON.stringify({
    types: `./dist/${element}/index.d.ts`,
    import: `./dist/${element}/index.js`,
  });
  return JSON.stringify(exports[name]) === form ? [] : [`exports ${name} as other than ${form}.`];
}

/** A resolver enters by `main` where it finds no exports, and publishing puts publishConfig's fields in their place. */
function otherWaysIn({ main, publishConfig }: JsonObject): readonly string[] {
  const published = isJsonObject(publishConfig) ? publishConfig : {};
  return [
    { field: 'main', value: main },
    { field: 'publishConfig.exports', value: published.exports },
    { field: 'publishConfig.main', value: published.main },
  ]
    .filter(({ value }) => value !== undefined)
    .map(({ field }) => field);
}

function secondWayIn(path: string, field: string): Finding {
  return {
    rule: 'foundations-interface-file',
    path,
    what: `states ${field}, a way in beside its exports.`,
    cure: 'Remove it: a package is entered by its exports and by nothing else.',
  };
}

function refused(path: string, what: string): Finding {
  return {
    rule: 'foundations-interface-file',
    path,
    what,
    cure:
      "A package's exports name each of its elements, by the path of its folder, and nothing " +
      'else. An element joins them when it arrives, and leaves them when it goes.',
  };
}

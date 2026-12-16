/**
 * The folders of the foundations as git's paths draw them, and what each folder
 * of a package is: an element, a part of one, or a division that holds elements.
 *
 * @remarks
 * Pure: the tracked entries are handed in, and nothing else says what a folder
 * holds. A folder with nothing tracked in it is no folder here, as for git.
 *
 * @packageDocumentation
 */

import { type TrackedEntry } from '../../core/tracked-entries.js';

import {
  FOUNDATIONS_FOLDER,
  kindOfManifest,
  type FoundationsLayers,
  type ManifestKind,
} from './foundations-layers.js';

/** One folder, and the names of what it holds directly. */
export interface Folder {
  /** The path from the repository's root, with forward slashes. */
  readonly path: string;
  readonly files: readonly string[];
  readonly folders: readonly string[];
}

/** Every folder at or under `packages/foundations`, by its path. */
export type Folders = ReadonlyMap<string, Folder>;

/**
 * What a folder of a package is, by where it stands and whether it holds a
 * file. The last two are places no folder may be.
 */
type Place = 'element' | 'part' | 'division' | 'folder-in-a-part' | 'division-in-a-division';

/** A folder of a package, and what it is there. */
export interface PlacedFolder {
  readonly place: Place;
  readonly folder: Folder;
}

/** A folder directly in `packages/foundations`. */
export interface PackageFolder {
  readonly folder: Folder;
  /** Whose package the list and the folder's name make it. */
  readonly kind: ManifestKind;
}

/**
 * Draw the folders at and under `packages/foundations`.
 *
 * @param entries - Tracked entries; those outside the folder are passed over.
 * @returns Each folder that holds something tracked, at any depth.
 */
export function readFolders(entries: readonly TrackedEntry[]): Folders {
  const folders = new Map<string, { files: Set<string>; folders: Set<string> }>();
  const at = (path: string) => {
    const known = folders.get(path) ?? { files: new Set<string>(), folders: new Set<string>() };
    folders.set(path, known);
    return known;
  };
  for (const { path } of entries) {
    if (!path.startsWith(`${FOUNDATIONS_FOLDER}/`)) {
      continue;
    }
    const names = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
    let folder = FOUNDATIONS_FOLDER;
    for (const name of names.slice(0, -1)) {
      at(folder).folders.add(name);
      folder = `${folder}/${name}`;
    }
    at(folder).files.add(path.slice(path.lastIndexOf('/') + 1));
  }
  return new Map(
    Array.from(folders, ([path, held]) => [
      path,
      { path, files: [...held.files], folders: [...held.folders] },
    ]),
  );
}

/**
 * The packages: every folder directly in `packages/foundations`, each with what
 * the list makes of its name.
 *
 * @param layers - The list of layers.
 * @param folders - The folders drawn from what git tracks.
 * @returns The packages, those the list does not name among them.
 */
export function packageFolders(
  layers: FoundationsLayers,
  folders: Folders,
): readonly PackageFolder[] {
  return foldersIn(folders, FOUNDATIONS_FOLDER).map((folder) => ({
    folder,
    kind: kindOfManifest(layers, `${folder.path}/package.json`),
  }));
}

/**
 * Whether a package is one that holds elements: a layer's, or `test-support`.
 *
 * @param kind - Whose package it is.
 * @returns False for `proofs`, and for a folder the list does not name.
 */
export function holdsElements({ kind }: ManifestKind): boolean {
  return kind === 'layer' || kind === 'test-support';
}

/**
 * Say what each folder of a package is. Directly in the package, a folder that
 * holds a file is an element, and one that holds only folders is a division. A
 * folder directly in a division is an element, and one in an element is a part.
 *
 * @param folders - The folders drawn from what git tracks.
 * @param packagePath - The path of the package.
 * @returns Every element, part and division, and the first folder of each
 * branch that goes further down than these.
 */
export function placeFolders(folders: Folders, packagePath: string): readonly PlacedFolder[] {
  return foldersIn(folders, packagePath).flatMap((folder) =>
    holdsAFile(folder)
      ? placeElement(folders, folder)
      : [{ place: 'division' as const, folder }, ...placeInDivision(folders, folder)],
  );
}

function placeInDivision(folders: Folders, division: Folder): readonly PlacedFolder[] {
  return foldersIn(folders, division.path).flatMap((folder) =>
    holdsAFile(folder)
      ? placeElement(folders, folder)
      : [{ place: 'division-in-a-division' as const, folder }],
  );
}

function placeElement(folders: Folders, element: Folder): readonly PlacedFolder[] {
  const parts = foldersIn(folders, element.path);
  return [
    { place: 'element', folder: element },
    ...parts.map((folder) => ({ place: 'part' as const, folder })),
    ...parts
      .flatMap(({ path }) => foldersIn(folders, path))
      .map((folder) => ({ place: 'folder-in-a-part' as const, folder })),
  ];
}

function foldersIn(folders: Folders, path: string): readonly Folder[] {
  return (folders.get(path)?.folders ?? []).flatMap((name) => {
    const folder = folders.get(`${path}/${name}`);
    return folder === undefined ? [] : [folder];
  });
}

function holdsAFile({ files }: Folder): boolean {
  return files.length > 0;
}

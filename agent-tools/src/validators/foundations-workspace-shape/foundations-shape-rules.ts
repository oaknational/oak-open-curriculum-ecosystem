/**
 * The rules of folders: how much one holds, that each element and part has one
 * interface and a test, and where an element sits in its package.
 *
 * @remarks
 * Pure: the list of layers, the limits and the tracked entries are handed in.
 * Nothing is left out of a count, and no folder is excused.
 *
 * @packageDocumentation
 */

import { type TrackedEntry } from '../../core/tracked-entries.js';

import { type Finding } from './foundations-findings.js';
import {
  holdsElements,
  packageFolders,
  placeFolders,
  readFolders,
  type Folder,
  type Folders,
  type PackageFolder,
  type PlacedFolder,
} from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';

/** The most a folder of the foundations holds directly. */
export interface FolderLimits {
  readonly typescriptFiles: number;
  /** Files of every kind, TypeScript files among them. */
  readonly files: number;
  readonly folders: number;
}

const TYPESCRIPT_FILE = /\.[cm]?tsx?$/u;
const TEST_FILE = /\.test\.ts$/u;

/** An interface file of any language a resolver takes for one. */
const INDEX_FILE = /^index\.(?:d\.)?[cm]?[jt]sx?$/u;
const INTERFACE_FILE = 'index.ts';

/** The one TypeScript file a package's root may hold: a tool's configuration. */
const TOOL_CONFIGURATION = /^[^.]+\.config\.ts$/u;

/**
 * Judge every folder of the foundations.
 *
 * @param layers - The list of layers.
 * @param limits - The most a folder holds.
 * @param entries - Every tracked entry.
 * @returns The folders over a limit, wherever they are; and, in each package
 * that holds elements, the folders too far down, the elements and parts without
 * one interface and a test, the source files at its root, and the elements that
 * sit where none may.
 */
export function checkShape(
  layers: FoundationsLayers,
  limits: FolderLimits,
  entries: readonly TrackedEntry[],
): readonly Finding[] {
  const folders = readFolders(entries);
  return [
    ...[...folders.values()].flatMap((folder) => checkLimits(limits, folder)),
    ...packageFolders(layers, folders)
      .filter(({ kind }) => holdsElements(kind))
      .flatMap((each) => checkPackageShape(layers, folders, each)),
  ];
}

function checkLimits(limits: FolderLimits, folder: Folder): readonly Finding[] {
  const typescriptFiles = folder.files.filter((file) => TYPESCRIPT_FILE.test(file)).length;
  return [
    { count: typescriptFiles, limit: limits.typescriptFiles, of: 'TypeScript files' },
    { count: folder.files.length, limit: limits.files, of: 'files' },
    { count: folder.folders.length, limit: limits.folders, of: 'folders' },
  ]
    .filter(({ count, limit }) => count > limit)
    .map(({ count, limit, of }) => ({
      rule: 'foundations-folder-at-its-limit',
      path: folder.path,
      what: `holds ${String(count)} ${of}; the limit is ${String(limit)}.`,
      cure:
        'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one ' +
        'strictly defined interface.',
    }));
}

function checkPackageShape(
  layers: FoundationsLayers,
  folders: Folders,
  { folder, kind }: PackageFolder,
): readonly Finding[] {
  const placed = placeFolders(folders, folder.path);
  const isTop = kind.kind === 'layer' && kind.layer === layers.names.at(-1);
  return [
    ...sourcesAtTheRoot(folder),
    ...placed.flatMap(checkPlacedFolder),
    ...(isTop ? facesAtTheRoot(folder, placed) : elementsBesideADivision(folder, placed)),
  ];
}

function sourcesAtTheRoot({ path, files }: Folder): readonly Finding[] {
  return files
    .filter((file) => TYPESCRIPT_FILE.test(file) && !TOOL_CONFIGURATION.test(file))
    .map((file) => ({
      rule: 'foundations-interface-file',
      path: `${path}/${file}`,
      what: "is a source file at a package's root.",
      cure:
        "A package's root holds folders and configuration. Put the file in the element it " +
        'belongs to.',
    }));
}

function checkPlacedFolder({ place, folder }: PlacedFolder): readonly Finding[] {
  switch (place) {
    case 'element':
    case 'part':
      return checkInterface(folder);
    case 'division':
      return [];
    case 'folder-in-a-part':
      return [
        {
          rule: 'foundations-folder-at-its-limit',
          path: folder.path,
          what: 'is a folder below the one level of parts an element has.',
          cure: 'A part that needs parts of its own has an interface worth declaring: make it an element.',
        },
      ];
    case 'division-in-a-division':
      return [
        {
          rule: 'foundations-folder-at-its-limit',
          path: folder.path,
          what: 'holds folders and no file, inside a division.',
          cure:
            'A package is divided once, and a division holds elements. Move the folders up, each ' +
            'to the division of its idea.',
        },
      ];
    default: {
      const exhaustive: never = place;
      return exhaustive;
    }
  }
}

function checkInterface({ path, files }: Folder): readonly Finding[] {
  const breaches = [
    { is: !files.includes(INTERFACE_FILE), what: 'no index.ts' },
    { is: files.filter((file) => INDEX_FILE.test(file)).length > 1, what: 'a second index file' },
    { is: !files.some((file) => TEST_FILE.test(file)), what: 'no test file' },
  ];
  return breaches
    .filter(({ is }) => is)
    .map(({ what }) => ({
      rule: 'foundations-interface-file',
      path,
      what: `holds ${what}.`,
      cure:
        'Every element and every part has exactly one interface file, index.ts, and a test ' +
        'beside it that enters through it.',
    }));
}

/** The top layer's elements are public faces, and each sits in a capability's folder. */
function facesAtTheRoot(root: Folder, placed: readonly PlacedFolder[]): readonly Finding[] {
  return elementsAtTheRoot(root, placed).map(({ folder }) => ({
    rule: 'foundations-where-an-element-sits',
    path: folder.path,
    what: 'is an element at the root of the top layer.',
    cure: "A public face sits in its capability's folder, and its specifier is fixed from its birth.",
  }));
}

/** Any other package is divided whole or not at all. */
function elementsBesideADivision(
  root: Folder,
  placed: readonly PlacedFolder[],
): readonly Finding[] {
  const isDivided = placed.some(({ place }) => place === 'division');
  if (!isDivided || elementsAtTheRoot(root, placed).length === 0) {
    return [];
  }
  return [
    {
      rule: 'foundations-where-an-element-sits',
      path: root.path,
      what: 'holds elements at its root and in divisions.',
      cure: 'A divided package holds every element in a division, each named for its idea.',
    },
  ];
}

function elementsAtTheRoot(root: Folder, placed: readonly PlacedFolder[]): readonly PlacedFolder[] {
  const atTheRoot = new Set(root.folders.map((name) => `${root.path}/${name}`));
  return placed.filter(({ place, folder }) => place === 'element' && atTheRoot.has(folder.path));
}

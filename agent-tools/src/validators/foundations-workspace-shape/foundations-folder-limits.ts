/**
 * The rule of how much one folder of the foundations holds, and how a folder
 * over a limit is mended: a crowded one is divided, and a crowded root cleared.
 *
 * @packageDocumentation
 */

import { type Finding } from './foundations-findings.js';
import { type Folder } from './foundations-folders.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';

/** The most a folder of the foundations holds directly. */
export interface FolderLimits {
  readonly typescriptFiles: number;
  /** Files of every kind, TypeScript files among them. */
  readonly files: number;
  readonly folders: number;
}

/** A TypeScript file, a test and a declaration file among them. */
export const TYPESCRIPT_FILE = /\.[cm]?tsx?$/u;

const DIVIDE =
  'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one ' +
  'strictly defined interface.';

/** A root cannot be divided as an element can, so a crowded one is mended otherwise. */
const CLEAR_THE_ROOT =
  "A package's root holds package.json, README.md, eslint.config.ts, tsconfig.json, " +
  'tsconfig.build.json, vitest.config.ts and stryker.config.json, and no other file. Move any ' +
  'other into the folder it belongs to, or give a tool its options in package.json.';

/**
 * Judge what one folder holds directly. Nothing is left out of a count.
 *
 * @param limits - The most a folder holds.
 * @param folder - The folder.
 * @returns One finding for each limit it is over.
 */
export function checkLimits(limits: FolderLimits, folder: Folder): readonly Finding[] {
  const isRoot = folder.path.split('/').length === FOUNDATIONS_FOLDER.split('/').length + 1;
  const ofFiles = isRoot ? CLEAR_THE_ROOT : DIVIDE;
  const typescriptFiles = folder.files.filter((file) => TYPESCRIPT_FILE.test(file)).length;
  return [
    {
      count: typescriptFiles,
      limit: limits.typescriptFiles,
      of: 'TypeScript files',
      cure: ofFiles,
    },
    { count: folder.files.length, limit: limits.files, of: 'files', cure: ofFiles },
    { count: folder.folders.length, limit: limits.folders, of: 'folders', cure: DIVIDE },
  ]
    .filter(({ count, limit }) => count > limit)
    .map(({ count, limit, of, cure }) => ({
      rule: 'foundations-folder-at-its-limit',
      path: folder.path,
      what: `holds ${String(count)} ${of}; the limit is ${String(limit)}.`,
      cure,
    }));
}

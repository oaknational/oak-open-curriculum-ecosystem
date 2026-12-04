/**
 * In-memory checker filesystem for the skills-adapter unit tests: a text
 * map standing in for the tree the checker and discovery read. No IO.
 */
import { sep } from 'node:path';

import type { FsRead } from '../../../src/skills-adapter-generate/carriage';
import type { CheckerFs } from '../../../src/skills-adapter-generate/checker';
import type { DiscoveryFs } from '../../../src/skills-adapter-generate/generator';

const encoder = new TextEncoder();

const ok = <T>(value: T): FsRead<T> => ({ kind: 'ok', value });

/** Discovery keeps its own plain-list seam (collapse-to-empty is its
 * documented error semantic); bridge the union-typed checker fs onto it. */
export function asDiscovery(fs: CheckerFs): DiscoveryFs {
  return {
    readFileOrUndefined: (path) => fs.readFileOrUndefined(path),
    async listSubdirectoryNames(path) {
      const listed = await fs.listSubdirectoryNames(path);
      return listed.kind === 'ok' ? [...listed.value] : [];
    },
    async holdsAnyFile(path) {
      const files = await fs.listFileNames(path);
      return files.kind !== 'ok' || files.value.length > 0;
    },
  };
}

// The product joins with the HOST separator (correct for real fs access);
// these fakes are keyed in POSIX form for readability, so lookups normalise
// the incoming path first — the fixture then recognises the same paths on
// every platform.
export const posixPath = (hostPath: string): string => hostPath.split(sep).join('/');

/** Re-key a fixture map into POSIX form so host-joined and literal keys meet. */
const posixKeyed = <V>(entries: ReadonlyMap<string, V>): ReadonlyMap<string, V> =>
  new Map([...entries].map(([key, value]) => [posixPath(key), value]));

/** A fixture's two maps, both keyed in POSIX form. */
interface Tree {
  readonly dirsByPath: ReadonlyMap<string, readonly string[]>;
  readonly filesByPath: ReadonlyMap<string, string>;
}

/** The names of a directory's subdirectories: those listed explicitly and those any file beneath it implies. */
function subdirectoryNames(tree: Tree, path: string): readonly string[] {
  const posix = posixPath(path);
  const names = new Set<string>(tree.dirsByPath.get(posix) ?? []);
  const prefix = `${posix}/`;
  for (const filePath of tree.filesByPath.keys()) {
    if (!filePath.startsWith(prefix)) {
      continue;
    }
    const remainder = filePath.slice(prefix.length);
    const separatorIndex = remainder.indexOf('/');
    if (separatorIndex > 0) {
      names.add(remainder.slice(0, separatorIndex));
    }
  }
  return [...names];
}

/** The names of the files a directory holds directly. */
function fileNames(tree: Tree, path: string): readonly string[] {
  const prefix = `${posixPath(path)}/`;
  return [...tree.filesByPath.keys()]
    .filter(
      (filePath) => filePath.startsWith(prefix) && !filePath.slice(prefix.length).includes('/'),
    )
    .map((filePath) => filePath.slice(prefix.length));
}

/**
 * Text-map semantics: a key is a regular file; a directory exists when
 * listed explicitly or implied by any file beneath it; the fixture cannot
 * express symlinks (integration suites own those).
 */
function kindOf(tree: Tree, path: string): 'file' | 'directory' | 'absent' {
  const posix = posixPath(path);
  if (tree.filesByPath.has(posix)) {
    return 'file';
  }
  const prefix = `${posix}/`;
  const isDirectory =
    tree.dirsByPath.has(posix) ||
    [...tree.dirsByPath.keys()].some((dir) => dir.startsWith(prefix) || dir === posix) ||
    [...tree.filesByPath.keys()].some((filePath) => filePath.startsWith(prefix));
  return isDirectory ? 'directory' : 'absent';
}

/**
 * In-memory checker fs. Directory listings are the union of the explicit
 * `directories` map (which can express canonically-empty directories) and
 * listings derived from the `files` keys (so carried-file fixtures stay
 * consistent with the directories that hold them by construction).
 */
export function makeTreeFs(
  directories: ReadonlyMap<string, readonly string[]>,
  files: ReadonlyMap<string, string>,
): CheckerFs {
  const tree: Tree = { dirsByPath: posixKeyed(directories), filesByPath: posixKeyed(files) };
  return {
    async readFileOrUndefined(path) {
      return tree.filesByPath.get(posixPath(path));
    },
    async readFileBytesOrUndefined(path) {
      const text = tree.filesByPath.get(posixPath(path));
      return ok(text === undefined ? undefined : encoder.encode(text));
    },
    async listSubdirectoryNames(path) {
      return ok(subdirectoryNames(tree, path));
    },
    async listFileNames(path) {
      return ok(fileNames(tree, path));
    },
    async listOtherEntryNames() {
      // A text-map fixture holds regular files only; non-regular-entry
      // behaviour is proven in the carriage unit and integration suites.
      return ok([]);
    },
    async entryKind(path) {
      return ok(kindOf(tree, path));
    },
    async isExecutableOrUndefined(path) {
      return ok(tree.filesByPath.has(posixPath(path)) ? false : undefined);
    },
    async resolveRealPath(path) {
      return ok(path); // the text-map fixture holds no symlinked ancestors
    },
  };
}

/** An in-memory checker fs over files alone; their directories are implied. */
export function makeFs(files: ReadonlyMap<string, string>): CheckerFs {
  return makeTreeFs(new Map(), files);
}

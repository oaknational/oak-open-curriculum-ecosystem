import { describe, expect, it } from 'vitest';

import type { TierDirent, TierFileSystem } from './boundary-tier-reader.js';
import { checkFoundationsComposition } from './foundations-composition.js';
import { moduleSpecifiers, readFoundations } from './foundations-reader.js';

const ROOT = '/repo/packages/foundations';

type Kind = 'dir' | 'file' | 'symlink';

function dirent(name: string, kind: Kind): TierDirent {
  return {
    name,
    isDirectory: kind === 'dir',
    isFile: kind === 'file',
    isSymbolicLink: kind === 'symlink',
  };
}

/** An in-memory filesystem from a map of path to file text; directories are implied by the paths. */
function fakeFileSystem(
  files: Record<string, string>,
  symlinks: readonly string[] = [],
): TierFileSystem {
  const children = new Map<string, Map<string, Kind>>();
  const add = (path: string, kind: Kind): void => {
    const cut = path.lastIndexOf('/');
    const parent = path.slice(0, cut);
    const entries = children.get(parent) ?? new Map<string, Kind>();
    entries.set(path.slice(cut + 1), kind);
    children.set(parent, entries);
    if (parent.length > ROOT.length) {
      add(parent, 'dir');
    }
  };
  for (const path of Object.keys(files)) {
    add(path, 'file');
  }
  for (const path of symlinks) {
    add(path, 'symlink');
  }
  return {
    classifyPath: (path) => {
      if (path === ROOT || children.has(path)) {
        return 'directory';
      }
      return path in files ? 'file' : 'absent';
    },
    readDir: (path) =>
      [...(children.get(path) ?? new Map<string, Kind>())].map(([name, kind]) =>
        dirent(name, kind),
      ),
    readTextFile: (path) => files[path] ?? '',
  };
}

function manifest(name: string, level: number, units: Record<string, string>): string {
  return JSON.stringify({
    name,
    workspaceClass: 'capability-foundations',
    capabilityFoundations: {
      level,
      units: Object.fromEntries(Object.entries(units).map(([unit, kind]) => [unit, { kind }])),
    },
  });
}

describe('moduleSpecifiers', () => {
  it('names every form of import, type-only ones included', () => {
    const source = [
      '/// <reference types="referenced" />',
      "import type { A } from './a.js';",
      "export { B } from 'b';",
      "export type { C } from 'c';",
      "type D = typeof import('d');",
      "const e = await import('e');",
      "import f = require('f');",
    ].join('\n');
    expect(moduleSpecifiers(source)).toEqual(['referenced', './a.js', 'b', 'c', 'd', 'e', 'f']);
  });
});

describe('readFoundations', () => {
  it('reads levels, units and the imports of production files, and leaves tests out', () => {
    const fileSystem = fakeFileSystem({
      [`${ROOT}/README.md`]: '# Foundations',
      [`${ROOT}/bottom/package.json`]: manifest('@oaknational/bottom', 1, { unit: 'admission' }),
      [`${ROOT}/bottom/src/index.ts`]: "export { a } from './unit/a.js';",
      [`${ROOT}/bottom/src/unit/a.ts`]: "import { b } from './b.js';",
      [`${ROOT}/bottom/src/unit/a.unit.test.ts`]: "import { it } from 'vitest';",
    });
    expect(readFoundations(fileSystem, ROOT)).toEqual({
      unreadable: [],
      workspaces: [
        {
          folder: 'bottom',
          packageName: '@oaknational/bottom',
          level: 1,
          units: { unit: 'admission' },
          unitFolders: ['unit'],
          sourceFiles: [
            { path: 'index.ts', specifiers: ['./unit/a.js'] },
            { path: 'unit/a.ts', specifiers: ['./b.js'] },
          ],
          directories: [
            { path: '', fileNames: ['index.ts'] },
            { path: 'unit', fileNames: ['a.ts', 'a.unit.test.ts'] },
          ],
        },
      ],
    });
  });

  it('feeds the policy, which refuses a type-only import from outside the folder', () => {
    const fileSystem = fakeFileSystem({
      [`${ROOT}/bottom/package.json`]: manifest('@oaknational/bottom', 1, { unit: 'admission' }),
      [`${ROOT}/bottom/src/unit/a.ts`]: "import type { Result } from '@oaknational/result';",
    });
    expect(checkFoundationsComposition(readFoundations(fileSystem, ROOT))).toEqual([
      "bottom/src/unit/a.ts: imports '@oaknational/result'; a unit at level 1 imports only from its own folder",
    ]);
  });

  it('reads an absent folder as no workspaces', () => {
    expect(readFoundations(fakeFileSystem({}), '/repo/elsewhere')).toEqual({
      workspaces: [],
      unreadable: [],
    });
  });

  it('reports a stray file, a folder with no manifest, an undeclared class, no src/ and a symbolic link', () => {
    const fileSystem = fakeFileSystem(
      {
        [`${ROOT}/notes.txt`]: '',
        [`${ROOT}/bare/src/unit/a.ts`]: '',
        [`${ROOT}/plain/package.json`]: JSON.stringify({ name: '@oaknational/plain' }),
        [`${ROOT}/plain/src/unit/a.ts`]: '',
        [`${ROOT}/nosrc/package.json`]: manifest('@oaknational/nosrc', 1, { unit: 'admission' }),
        [`${ROOT}/linked/package.json`]: manifest('@oaknational/linked', 1, { unit: 'admission' }),
        [`${ROOT}/linked/src/unit/a.ts`]: '',
      },
      [`${ROOT}/linked/src/unit/b.ts`],
    );
    expect(readFoundations(fileSystem, ROOT).unreadable).toEqual([
      'notes.txt: every entry of packages/foundations is a workspace directory',
      'bare: a workspace has a package.json',
      "plain: package.json states no workspaceClass 'capability-foundations' with a level and units",
      'nosrc: a workspace has a src/ directory',
      'linked: src/ holds symbolic links: unit/b.ts',
    ]);
  });
});

import { describe, expect, it } from 'vitest';

import {
  checkFoundationsComposition,
  type FoundationsSourceFile,
  type FoundationsWorkspace,
} from './foundations-composition.js';

function workspace(
  folder: string,
  level: number,
  sourceFiles: readonly FoundationsSourceFile[],
  units: Readonly<Record<string, string>> = { unit: 'relation' },
): FoundationsWorkspace {
  return {
    folder,
    packageName: `@oaknational/${folder}`,
    level,
    units,
    unitFolders: Object.keys(units),
    sourceFiles,
    directories: [{ path: '', fileNames: ['index.ts'] }],
  };
}

function file(path: string, ...specifiers: string[]): FoundationsSourceFile {
  return { path, specifiers };
}

const bottom = workspace('bottom', 1, [file('unit/a.ts', './b.js')]);
const middle = workspace('middle', 2, [file('unit/a.ts', '@oaknational/bottom', './b.js')]);

function failuresFor(...workspaces: FoundationsWorkspace[]): string[] {
  return checkFoundationsComposition({ workspaces, unreadable: [] });
}

describe('checkFoundationsComposition: lawful imports are admitted', () => {
  it('admits a unit importing its own folder and the entry of the level below', () => {
    expect(failuresFor(bottom, middle)).toEqual([]);
  });

  it('admits a public entry importing the files of its declared units', () => {
    const entry = workspace('bottom', 1, [file('index.ts', './unit/a.js', './unit/b.js')]);
    expect(failuresFor(entry)).toEqual([]);
  });
});

describe('checkFoundationsComposition: forbidden imports are refused', () => {
  it.each([
    ['a parent path', 'bottom', 1, '../other/a.js'],
    ['the parent folder itself', 'bottom', 1, './..'],
    ['a nested path', 'bottom', 1, './deeper/a.js'],
    ['a runtime built-in', 'bottom', 1, 'node:fs'],
    ['a package outside the foundations', 'bottom', 1, '@oaknational/result'],
    ['a workspace at its own level', 'middle', 2, '@oaknational/twin'],
    ['a workspace two levels below', 'top', 3, '@oaknational/bottom'],
    ['a deep path into the level below', 'middle', 2, '@oaknational/bottom/dist/a.js'],
  ])('refuses %s', (_name, folder, level, specifier) => {
    const twin = workspace('twin', 2, [file('unit/a.ts')]);
    const importer = workspace(folder, level, [file('unit/a.ts', specifier)]);
    expect(failuresFor(bottom, middle, twin, importer)).toEqual([
      expect.stringContaining(`imports '${specifier}'`),
    ]);
  });

  it('refuses the level below to a unit at level 1', () => {
    const lowest = workspace('lowest', 0, [file('unit/a.ts')]);
    const importer = workspace('importer', 1, [file('unit/a.ts', '@oaknational/lowest')]);
    const failures = failuresFor(lowest, importer);
    expect(failures).toContain(
      "importer/src/unit/a.ts: imports '@oaknational/lowest'; a unit at level 1 imports only from its own folder",
    );
  });

  it('refuses a public entry importing outside its declared units', () => {
    const entry = workspace('bottom', 1, [
      file('index.ts', './stray/a.js', '@oaknational/x', './../unit/a.js'),
    ]);
    expect(failuresFor(entry)).toEqual([
      expect.stringContaining("imports './stray/a.js'"),
      expect.stringContaining("imports '@oaknational/x'"),
      expect.stringContaining("imports './../unit/a.js'"),
    ]);
  });
});

describe('checkFoundationsComposition: the shape of a workspace', () => {
  it('refuses a file of src/ that is in no unit folder or nested inside one', () => {
    const shaped = workspace('bottom', 1, [file('stray.ts'), file('unit/deeper/a.ts')]);
    expect(failuresFor(shaped)).toEqual([
      'bottom/src/stray.ts: a unit is one folder; this file is not directly in one',
      'bottom/src/unit/deeper/a.ts: a unit is one folder; this file is not directly in one',
    ]);
  });

  it('refuses a file in a folder that is not a declared unit', () => {
    const shaped = {
      ...workspace('bottom', 1, [file('loose/a.ts')]),
      unitFolders: ['unit', 'loose'],
    };
    expect(failuresFor(shaped)).toEqual([
      'bottom: src/loose is not a declared unit',
      "bottom/src/loose/a.ts: 'loose' is not a declared unit",
    ]);
  });

  it('refuses a declared unit with no folder, an unknown kind, and no units at all', () => {
    const missing = { ...workspace('bottom', 1, [], { unit: 'gadget' }), unitFolders: [] };
    const empty = workspace('empty', 1, [], {});
    expect(failuresFor(missing, empty)).toEqual([
      "bottom: unit 'unit' states the kind 'gadget', which is not known",
      "bottom: unit 'unit' is declared but has no folder under src/",
      'empty: a workspace declares at least one unit',
    ]);
  });

  it.each([0, 1.5, Number.NaN])('refuses the stated level %s', (level) => {
    expect(failuresFor(workspace('bottom', level, []))).toEqual([
      'bottom: the stated level must be a whole number from 1',
    ]);
  });

  it('admits five TypeScript files and seven files in a directory, and refuses more', () => {
    const atLimit = ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts', 'f.md', 'g.md'];
    const fits = {
      ...workspace('bottom', 1, []),
      directories: [{ path: 'unit', fileNames: atLimit }],
    };
    const over = {
      ...workspace('over', 1, []),
      directories: [{ path: 'unit', fileNames: [...atLimit, 'h.ts'] }],
    };
    expect(failuresFor(fits, over)).toEqual([
      'over/src/unit: 6 TypeScript files; at most 5',
      'over/src/unit: 8 files; at most 7',
    ]);
  });

  it('reports what could not be read first', () => {
    expect(
      checkFoundationsComposition({ workspaces: [], unreadable: ['x: no package.json'] }),
    ).toEqual(['x: no package.json']);
  });
});

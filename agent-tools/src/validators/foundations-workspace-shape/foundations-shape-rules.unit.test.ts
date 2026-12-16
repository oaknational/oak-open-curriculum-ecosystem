/**
 * Proves the source of `foundations-shape-rules.ts` with the folders it reads,
 * over listings each case writes: every limit one over and at it, what an
 * element and a part must hold, and where an element sits.
 */
import { describe, expect, it } from 'vitest';

import { checkShape } from './foundations-shape-rules.js';

const LAYERS = { names: ['lower', 'upper'] };

/** Limits of the test's own, small enough that a case shows every file it counts. */
const LIMITS = { typescriptFiles: 2, files: 3, folders: 3 };

/** Paths under `packages/foundations`, as tracked files. */
function tracked(...paths: readonly string[]) {
  return paths.map((path) => ({ path: `packages/foundations/${path}`, mode: '100644' }));
}

/** An element, or a part: an interface and a test. */
function unit(path: string): readonly string[] {
  return [`${path}/index.ts`, `${path}/index.unit.test.ts`];
}

function check(...paths: readonly string[]) {
  return checkShape(LAYERS, LIMITS, tracked(...paths));
}

/** The rule and path of each finding, less the folder every path opens with. */
function refused(...paths: readonly string[]): readonly string[] {
  return check(...paths).map(
    ({ rule, path, what }) => `${path.replace('packages/foundations', '.')} ${rule}: ${what}`,
  );
}

const LIMIT = 'foundations-folder-at-its-limit';
const INTERFACE = 'foundations-interface-file';
const PLACE = 'foundations-where-an-element-sits';

describe('checkShape, the limits', () => {
  it('refuses a folder over a limit, with the limit and how it is divided', () => {
    expect(check('proofs/a/1.ts', 'proofs/a/2.ts', 'proofs/a/3.ts')).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/proofs/a',
        what: 'holds 3 TypeScript files; the limit is 2.',
        cure: 'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface.',
      },
    ]);
  });

  it.each([
    { of: 'TypeScript files', limit: 2, names: ['1.ts', '2.ts', '3.ts'] },
    { of: 'files', limit: 3, names: ['1.md', '2.md', '3.md', '4.md'] },
    { of: 'folders', limit: 3, names: ['1/a.md', '2/a.md', '3/a.md', '4/a.md'] },
  ])('refuses one over the limit of $of, and passes a folder at it', ({ of, limit, names }) => {
    const paths = names.map((name) => `proofs/${name}`);
    const over = `./proofs ${LIMIT}: holds ${String(limit + 1)} ${of}; the limit is ${String(limit)}.`;
    expect(refused(...paths)).toStrictEqual([over]);
    expect(refused(...paths.slice(1))).toStrictEqual([]);
  });

  it.each(['3.d.ts', '3.mts', '3.cts', '3.tsx', '3.d.mts', '3.unit.test.ts'])(
    'counts %s as a TypeScript file',
    (file) => {
      expect(refused('proofs/1.ts', 'proofs/2.ts', `proofs/${file}`)).toStrictEqual([
        `./proofs ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
      ]);
    },
  );

  it.each(['3.js', '3.ts.md', 'ts'])('does not count %s as a TypeScript file', (file) => {
    expect(refused('proofs/1.ts', 'proofs/2.ts', `proofs/${file}`)).toStrictEqual([]);
  });

  it.each([
    { where: 'the folder of the foundations', folder: '.', prefix: '' },
    { where: 'the root of a layer', folder: './lower', prefix: 'lower/' },
    { where: 'the root of test-support', folder: './test-support', prefix: 'test-support/' },
    { where: 'a folder the list does not name', folder: './other', prefix: 'other/' },
    { where: 'a folder far down in proofs', folder: './proofs/a/b/c', prefix: 'proofs/a/b/c/' },
  ])('holds $where to the limits', ({ folder, prefix }) => {
    expect(refused(...['1.md', '2.md', '3.md', '4.md'].map((name) => prefix + name))).toStrictEqual(
      [`${folder} ${LIMIT}: holds 4 files; the limit is 3.`],
    );
  });

  it('holds an element and a part to the limits', () => {
    const element = [...unit('lower/a'), 'lower/a/b.ts'];
    const part = [...unit('lower/a/p'), 'lower/a/p/b.ts'];
    expect(refused(...unit('lower/a'), ...part)).toStrictEqual([
      `./lower/a/p ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
    ]);
    expect(refused(...element)).toStrictEqual([
      `./lower/a ${LIMIT}: holds 3 TypeScript files; the limit is 2.`,
    ]);
  });

  it('counts nothing outside the folder of the foundations', () => {
    const entries = ['1.ts', '2.ts', '3.ts'].flatMap((name) => [
      { path: `packages/core/a/${name}`, mode: '100644' },
      { path: `packages/foundations-x/${name}`, mode: '100644' },
    ]);
    expect(checkShape(LAYERS, LIMITS, entries)).toStrictEqual([]);
  });
});

describe('checkShape, how far down a folder goes', () => {
  it.each(['lower/a', 'upper/capability/a', 'test-support/a'])(
    'passes an element at %s with a part, and refuses a folder in the part, once',
    (element) => {
      const lawful = [...unit(element), ...unit(`${element}/p`)];
      expect(refused(...lawful)).toStrictEqual([]);
      expect(check(...lawful, ...unit(`${element}/p/q`), `${element}/p/q/r/a.md`)).toStrictEqual([
        {
          rule: LIMIT,
          path: `packages/foundations/${element}/p/q`,
          what: 'is a folder below the one level of parts an element has.',
          cure: 'A part that needs parts of its own has an interface worth declaring: make it an element.',
        },
      ]);
    },
  );

  it('refuses a division inside a division, once', () => {
    expect(check(...unit('lower/d/e/a'))).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/lower/d/e',
        what: 'is a division inside a division.',
        cure: 'A package is divided once, and a division holds elements. Move the folders up, each to the division of its idea.',
      },
    ]);
  });

  it.each([
    { layer: 'lower', file: 'README.md' },
    { layer: 'upper', file: 'README.md' },
    { layer: 'test-support', file: 'shared.ts' },
  ])('refuses a division of $layer that holds $file, and for that alone', ({ layer, file }) => {
    expect(
      check(`${layer}/d/${file}`, ...unit(`${layer}/d/a`), ...unit(`${layer}/d/b`)),
    ).toStrictEqual([
      {
        rule: PLACE,
        path: `packages/foundations/${layer}/d`,
        what: `holds elements, and ${file} beside them.`,
        cure: 'A division holds elements and no file of its own. Move the file into the element it belongs to. Or, if this folder is itself an element, give it its index.ts and its test.',
      },
    ]);
  });

  it('asks nothing of the folders of proofs but the limits', () => {
    expect(refused('proofs/a/b/c/d/e.ts', 'proofs/f.ts')).toStrictEqual([]);
  });
});

describe('checkShape, the interface', () => {
  it.each(['lower/a', 'lower/d/a', 'upper/capability/a', 'test-support/a'])(
    'refuses an element at %s, and a part of it, without its interface or its test',
    (element) => {
      const part = `${element}/p`;
      expect(refused(`${element}/a.ts`, `${part}/a.ts`)).toStrictEqual(
        [element, part].flatMap((path) => [
          `./${path} ${INTERFACE}: holds no index.ts.`,
          `./${path} ${INTERFACE}: holds no test file.`,
        ]),
      );
    },
  );

  it.each(['index.mts', 'index.cts', 'index.tsx', 'index.d.ts'])(
    'refuses a second index file, %s',
    (file) => {
      const limits = { ...LIMITS, typescriptFiles: 3 };
      expect(
        checkShape(LAYERS, limits, tracked(...unit('lower/a'), `lower/a/${file}`)),
      ).toStrictEqual([
        {
          rule: INTERFACE,
          path: 'packages/foundations/lower/a',
          what: 'holds a second index file.',
          cure: 'Every element and every part has exactly one interface file, index.ts, and a test beside it that enters through it.',
        },
      ]);
    },
  );

  it.each(['index.md', 'a-index.ts', 'indexes.ts'])(
    'does not take %s for an index file',
    (file) => {
      const limits = { ...LIMITS, typescriptFiles: 3 };
      expect(
        checkShape(LAYERS, limits, tracked(...unit('lower/a'), `lower/a/${file}`)),
      ).toStrictEqual([]);
    },
  );

  it.each([
    'a.ts',
    'index.ts',
    'types.d.ts',
    'a.unit.test.ts',
    'a.config.mts',
    '.config.ts',
    'tsup.config.ts',
    'a.config.ts',
  ])("refuses %s at a package's root", (file) => {
    expect(check(`lower/${file}`)).toStrictEqual([
      {
        rule: INTERFACE,
        path: `packages/foundations/lower/${file}`,
        what: "is a TypeScript file at a package's root that configures none of its tools.",
        cure: "A package's root holds folders, and of TypeScript only eslint.config.ts and vitest.config.ts. Put the file in the element it belongs to.",
      },
    ]);
  });

  it('passes configuration at the root of a package', () => {
    expect(
      refused('lower/vitest.config.ts', 'lower/eslint.config.ts', 'lower/package.json'),
    ).toStrictEqual([]);
  });
});

describe('checkShape, JavaScript', () => {
  it.each(['lower/a.js', 'lower/a.cjs', 'lower/a/index.js', 'lower/a/p/a.mjs', 'upper/c/a/a.jsx'])(
    'refuses %s',
    (file) => {
      const element = file.startsWith('lower') ? 'lower/a' : 'upper/c/a';
      expect(check(...unit(element), ...unit(`${element}/p`), file)).toStrictEqual([
        {
          rule: INTERFACE,
          path: `packages/foundations/${file}`,
          what: 'is JavaScript, which no type check and no interface holds.',
          cure: 'Write it in TypeScript.',
        },
      ]);
    },
  );

  it('passes it in proofs, whose fixtures may need it, and passes JSON', () => {
    expect(refused('proofs/a/b.mjs', 'lower/a.json', ...unit('lower/a'))).toStrictEqual([]);
  });
});

describe('checkShape, the folders that tools write', () => {
  it.each(['dist', 'coverage', 'reports', '.turbo', '.stryker-tmp', 'node_modules'])(
    'takes %s at the root of a package for no element: its own rule refuses it',
    (folder) => {
      expect(refused(...unit('lower/a'), `lower/${folder}/b/index.js`)).toStrictEqual([]);
    },
  );

  it('takes node_modules in an element for no part, and dist there for one', () => {
    expect(refused(...unit('lower/a'), 'lower/a/node_modules/b.js')).toStrictEqual([]);
    expect(refused(...unit('lower/a'), 'lower/a/dist/b.ts')).toHaveLength(2);
  });
});

describe('checkShape, the name of a folder', () => {
  it('leaves the name of a part alone: no importer writes it', () => {
    expect(refused(...unit('lower/a'), ...unit('lower/a/A_part'))).toStrictEqual([]);
  });

  it.each(['lower/An-element', 'lower/an_element', 'lower/1-element', 'upper/a.b/an-element'])(
    'refuses the folder named in %s',
    (element) => {
      const named = element.startsWith('upper') ? 'upper/a.b' : element;
      expect(check(...unit(element))).toStrictEqual([
        {
          rule: PLACE,
          path: `packages/foundations/${named}`,
          what: 'has a name that is not lower-case letters, digits and hyphens, opening with a letter.',
          cure: 'Rename the folder: its name is part of the specifier that an importer writes.',
        },
      ]);
    },
  );
});

describe('checkShape, the root of a package over its limit', () => {
  it('divides a root of too many folders, as any other folder', () => {
    const elements = ['a', 'b', 'c', 'd'].flatMap((name) => unit(`lower/${name}`));
    expect(check(...elements)).toStrictEqual([
      {
        rule: LIMIT,
        path: 'packages/foundations/lower',
        what: 'holds 4 folders; the limit is 3.',
        cure: 'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one strictly defined interface.',
      },
    ]);
  });

  it.each(['lower', 'proofs'])('says which files the root of %s holds', (folder) => {
    const files = ['1.json', '2.json', '3.json', '4.json'].map((file) => `${folder}/${file}`);
    expect(check(...files)).toStrictEqual([
      {
        rule: LIMIT,
        path: `packages/foundations/${folder}`,
        what: 'holds 4 files; the limit is 3.',
        cure: "A package's root holds package.json, README.md, eslint.config.ts, tsconfig.json, tsconfig.build.json, vitest.config.ts and stryker.config.json, and no other file. Move any other into the folder it belongs to, or give a tool its options in package.json.",
      },
    ]);
  });
});

describe('checkShape, where an element sits', () => {
  it('takes a folder with a test of its own for an element, whatever its folders hold', () => {
    expect(refused('lower/a/index.unit.test.ts', ...unit('lower/a/p'))).toStrictEqual([
      `./lower/a ${INTERFACE}: holds no index.ts.`,
    ]);
  });

  it('refuses a public face at the root of the top layer, and passes one in a capability', () => {
    expect(refused(...unit('upper/capability/a'))).toStrictEqual([]);
    expect(refused(...unit('upper/a'), ...unit('upper/capability/b'))).toStrictEqual([
      `./upper/a ${PLACE}: is an element at the root of the top layer.`,
    ]);
  });

  it.each(['lower', 'test-support'])(
    'refuses elements of %s at its root beside a division, at the package, and passes each alone',
    (folder) => {
      const atTheRoot = [...unit(`${folder}/a`), ...unit(`${folder}/b`)];
      const divided = [...unit(`${folder}/d/a`), ...unit(`${folder}/d/b`)];
      expect(refused(...atTheRoot)).toStrictEqual([]);
      expect(refused(...divided)).toStrictEqual([]);
      expect(refused(...atTheRoot, ...divided)).toStrictEqual([
        `./${folder} ${PLACE}: holds elements at its root and in divisions.`,
      ]);
    },
  );
});

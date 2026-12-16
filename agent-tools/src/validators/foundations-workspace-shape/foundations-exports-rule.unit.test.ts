/**
 * Proves the source of `foundations-exports-rule.ts`, over packages each case
 * writes: that the exports are the elements, every one and in one form.
 */
import { describe, expect, it } from 'vitest';

import { checkExports } from './foundations-exports-rule.js';

const LAYERS = { names: ['lower', 'upper'] };

/** The one form an element is exported in. */
function built(element: string) {
  return { types: `./dist/${element}/index.d.ts`, import: `./dist/${element}/index.js` };
}

/** A package that holds the elements given, judged with the manifest given. */
function check(folder: string, elements: readonly string[], manifest: unknown) {
  const at = `packages/foundations/${folder}`;
  const manifests = [{ path: `${at}/package.json`, content: JSON.stringify(manifest) }];
  const entries = [`package.json`, ...elements.map((element) => `${element}/index.ts`)].map(
    (path) => ({ path: `${at}/${path}`, mode: '100644' }),
  );
  return checkExports(LAYERS, entries, manifests);
}

const A = { './a': built('a') };

describe('checkExports', () => {
  it.each([
    { folder: 'lower', elements: ['a', 'b'] },
    { folder: 'lower', elements: ['d/a', 'e/b'] },
    { folder: 'upper', elements: ['capability/a'] },
    { folder: 'test-support', elements: ['a'] },
  ])('passes $folder that exports its elements, $elements', ({ folder, elements }) => {
    const exports = Object.fromEntries(elements.map((element) => [`./${element}`, built(element)]));
    expect(check(folder, elements, { exports })).toStrictEqual([]);
  });

  it('does not ask for the parts of an element', () => {
    expect(check('lower', ['a', 'a/p'], { exports: A })).toStrictEqual([]);
  });

  it('refuses an element that is not exported, and says how it is mended', () => {
    expect(check('lower', ['a', 'b'], { exports: A })).toStrictEqual([
      {
        rule: 'foundations-interface-file',
        path: 'packages/foundations/lower/package.json',
        what: 'does not export its element ./b.',
        cure: "A package's exports name each of its elements, by the path of its folder, and nothing else. An element joins them when it arrives, and leaves them when it goes.",
      },
    ]);
  });

  it('refuses a package of one element and no exports', () => {
    expect(check('lower', ['a'], {})).toHaveLength(1);
  });

  it.each(['.', './a/p', './package.json', './*', './d'])('refuses an export of %s', (name) => {
    expect(check('lower', ['a', 'a/p'], { exports: { ...A, [name]: built('a') } })).toStrictEqual([
      expect.objectContaining({ what: `exports ${name}, which is no element of the package.` }),
    ]);
  });

  it.each([
    './dist/a/index.js',
    { import: './dist/a/index.js' },
    { import: './dist/a/index.js', types: './dist/a/index.d.ts' },
    { ...built('a'), require: './dist/a/index.cjs' },
    built('b'),
    { types: './a/index.ts', import: './a/index.ts' },
  ])('refuses an element exported as %j', (form) => {
    expect(check('lower', ['a'], { exports: { './a': form } })).toStrictEqual([
      expect.objectContaining({
        what: 'exports ./a as other than {"types":"./dist/a/index.d.ts","import":"./dist/a/index.js"}.',
      }),
    ]);
  });

  it.each(['./dist/a/index.js', ['./dist/a/index.js'], null])(
    'refuses the exports %j, which name no subpath',
    (exports) => {
      expect(check('lower', ['a'], { exports })).toStrictEqual([
        expect.objectContaining({ what: 'has an exports that is not an object of subpaths.' }),
      ]);
    },
  );

  it.each([
    { stated: 'main', fields: { main: './dist/a/index.js' } },
    { stated: 'publishConfig.exports', fields: { publishConfig: { exports: {} } } },
    { stated: 'publishConfig.main', fields: { publishConfig: { main: './dist/a/index.js' } } },
  ])('refuses $stated, a second way in', ({ stated, fields }) => {
    expect(check('lower', ['a'], { exports: A, ...fields })).toStrictEqual([
      {
        rule: 'foundations-interface-file',
        path: 'packages/foundations/lower/package.json',
        what: `states ${stated}, a way in beside its exports.`,
        cure: 'Remove it: a package is entered by its exports and by nothing else.',
      },
    ]);
  });

  it.each([{ publishConfig: { access: 'public' } }, { publishConfig: 'x' }, { types: './x.d.ts' }])(
    'passes %j, which opens no way in',
    (fields) => {
      expect(check('lower', ['a'], { exports: A, ...fields })).toStrictEqual([]);
    },
  );

  it('does not ask for the folders tools write', () => {
    expect(check('lower', ['a', 'dist/a'], { exports: A })).toStrictEqual([]);
  });

  it.each(['proofs', 'other'])('asks nothing of %s, which holds no element', (folder) => {
    expect(check(folder, ['a'], {})).toStrictEqual([]);
  });

  it('leaves a manifest that is missing, or no object, to the rules that refuse it', () => {
    expect(check('lower', ['a'], [])).toStrictEqual([]);
    const entries = [{ path: 'packages/foundations/lower/a/index.ts', mode: '100644' }];
    expect(checkExports(LAYERS, entries, [])).toStrictEqual([]);
  });
});

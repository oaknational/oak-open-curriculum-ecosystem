/**
 * Proves the source of `foundations-one-configuration.ts`, over packages each
 * case writes: the one text, the one script, and that nothing stands beside
 * them.
 */
import { describe, expect, it } from 'vitest';

import { checkOneConfiguration } from './foundations-one-configuration.js';

const LAYERS = { names: ['lower', 'upper'] };

const TEXT = `import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
`;

/** One package, with what each case changes of it. */
interface Given {
  readonly folder?: string;
  readonly text?: string;
  readonly manifest?: string;
  /** Further paths tracked in the package. */
  readonly others?: readonly string[];
  /** Further paths, from the repository's root. */
  readonly elsewhere?: readonly string[];
}

const MANIFEST = JSON.stringify({ scripts: { lint: 'eslint --max-warnings 0 .' } });

function check(given: Given) {
  const { folder = 'lower', text, manifest = MANIFEST } = { text: TEXT, ...given };
  const { others = [], elsewhere = [] } = given;
  const at = `packages/foundations/${folder}`;
  const manifests = [{ path: `${at}/package.json`, content: manifest }];
  const configurations =
    text === undefined ? [] : [{ path: `${at}/eslint.config.ts`, content: text }];
  const paths = [...manifests, ...configurations].map(({ path }) => path);
  const entries = [...paths, ...others.map((path) => `${at}/${path}`), ...elsewhere].map(
    (path) => ({
      path,
      mode: '100644',
    }),
  );
  return checkOneConfiguration(LAYERS, entries, manifests, configurations);
}

/** The one finding expected, at a path of the lower layer. */
function refusal(path: string, what: string) {
  return [
    {
      rule: 'foundations-one-configuration',
      path: `packages/foundations/lower/${path}`,
      what,
      cure: 'Every package of the foundations is linted by one configuration with nothing ignored but build output. Mend the code the rule refuses.',
    },
  ];
}

describe('checkOneConfiguration', () => {
  it.each(['lower', 'upper', 'test-support', 'proofs'])(
    'passes %s with the one text and script, and refuses it without the text',
    (folder) => {
      expect(check({ folder })).toStrictEqual([]);
      expect(check({ folder, text: undefined })).toStrictEqual([
        expect.objectContaining({
          path: `packages/foundations/${folder}/eslint.config.ts`,
          what: 'is not tracked.',
        }),
      ]);
    },
  );

  it.each([
    { change: 'a block appended', text: `${TEXT}\nexport const another = [];\n` },
    { change: 'a space more', text: TEXT.replace('({ dir', '( { dir') },
    { change: 'no last line ending', text: TEXT.trimEnd() },
    { change: 'nothing in it', text: '' },
  ])('refuses a configuration with $change', ({ text }) => {
    expect(check({ text })).toStrictEqual(
      refusal('eslint.config.ts', 'is not the one text every package has.'),
    );
  });

  it.each([
    'a/eslint.config.mjs',
    'a/eslint.config.ts',
    'eslint.config.js',
    '.eslintrc.json',
    'd/a/.eslintrc',
  ])('refuses %s as a second configuration', (path) => {
    expect(check({ others: [path] })).toStrictEqual(
      refusal(path, 'is a second lint configuration.'),
    );
  });

  it.each([
    { scripts: { lint: 'eslint .' } },
    { scripts: { lint: 'eslint --max-warnings 0 . --quiet' } },
    { scripts: { build: 'tsc' } },
    { scripts: 'eslint --max-warnings 0 .' },
    {},
  ])('refuses the lint script of %j', (manifest) => {
    expect(check({ manifest: JSON.stringify(manifest) })).toStrictEqual(
      refusal('package.json', 'has a lint script that is not "eslint --max-warnings 0 .".'),
    );
  });

  it.each(['dist', 'coverage', 'reports', '.turbo', '.stryker-tmp', 'node_modules'])(
    'refuses a tracked file under %s at the root, once',
    (folder) => {
      expect(check({ others: [`${folder}/a/b.ts`, `${folder}/c.ts`] })).toStrictEqual(
        refusal(folder, 'is a folder the lint ignores, and holds a tracked file.'),
      );
    },
  );

  it.each(['a/dist/b.ts', 'dist-x/b.ts', 'a/reports/b.ts', 'a/node_modules-x/b.ts'])(
    'passes %s, which the lint reads',
    (path) => {
      expect(check({ others: [path] })).toStrictEqual([]);
    },
  );

  it('refuses node_modules at any depth, where the lint never looks', () => {
    expect(check({ others: ['a/b/node_modules/c/d.ts', 'a/b/node_modules/e.ts'] })).toStrictEqual(
      refusal('a/b/node_modules', 'is a folder the lint ignores, and holds a tracked file.'),
    );
  });

  it('leaves a manifest that is not an object to the rules of manifests', () => {
    expect(check({ manifest: '[]' })).toStrictEqual([]);
  });

  it('says nothing of a folder the list does not name, nor of a configuration elsewhere', () => {
    expect(check({ folder: 'other', text: undefined, manifest: '{}' })).toStrictEqual([]);
    expect(check({ elsewhere: ['packages/core/a/eslint.config.mjs'] })).toStrictEqual([]);
    expect(check({ elsewhere: ['packages/foundations/other/node_modules/a.ts'] })).toStrictEqual(
      [],
    );
  });
});

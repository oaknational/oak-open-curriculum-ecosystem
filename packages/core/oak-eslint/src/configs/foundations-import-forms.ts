/**
 * The forms an import may take in a package of the Capability Foundations, by
 * its text: one whole option of `no-restricted-imports` for each kind of file.
 *
 * @remarks
 * A later entry of a rule replaces an earlier one, so each option is whole, and
 * a test file's keeps what the shared test rules refuse. Four ways to import are
 * no business of this rule, which never sees them: `strict` refuses `require`,
 * `import x = require()`, a type query of an import, and a dynamic `import()`.
 */
import { testRules } from '../test-rules.js';
import type { FoundationsFolder } from './foundations-folder.js';

const REACHES_OUT =
  'foundations-one-interface-a-folder: this import reaches beside its folder, past an interface or ' +
  'into its own parent. Import a file of this folder as ./name.js, the interface of a folder ' +
  'directly inside it as ./name/index.js, or an element of a lower layer by the subpath of its package. ' +
  'How: packages/foundations/README.md#one-interface-a-folder';

const TEST_REACHES_PAST =
  'foundations-one-interface-a-folder: a test enters its folder through ./index.js and names no ' +
  'other file of it. Test what the folder offers through its interface. ' +
  'How: packages/foundations/README.md#one-interface-a-folder';

const OWN_PACKAGE =
  'foundations-divisions-stay-apart: this file imports its own package. Within a layer nothing is ' +
  'more general than anything else: if one element needs another, one of them belongs to another ' +
  'layer. Step back and place each by what its contract names. ' +
  'How: packages/foundations/README.md#a-layer-divided';

const BUILT_IN =
  'foundations-nothing-leaves: a source file of the foundations imports a Node built-in. The ' +
  'foundations rest on nothing but the language; what reads a file, a clock or a process is a tool ' +
  'outside them. How: packages/foundations/README.md#nothing-leaves';

interface RestrictedPattern {
  readonly regex: string;
  readonly caseSensitive: true;
  readonly message: string;
}

function refused(regex: string, message: string): RestrictedPattern {
  return { regex, caseSensitive: true, message };
}

/** Every relative import but `./name.js` and `./name/index.js`; `./index.js` is refused. */
const RELATIVE_IN_SOURCE = String.raw`^\.(?!/(?!index\.js$)[^/]+\.js$)(?!/[^/.]+/index\.js$)`;

/** Every relative import but `./index.js`. */
const RELATIVE_IN_A_TEST = String.raw`^\.(?!/index\.js$)`;

const A_TEST = String.raw`\.test\.js$`;

const BY_ADDRESS = '^(?:/|#|file:|data:)';

/**
 * The options of `no-restricted-imports` for a package's source files, its
 * tests, and the files at its root that configure a tool.
 *
 * @param folder - The package's folder.
 * @param builtinModules - The names of Node's own modules, without their prefix.
 */
export function importForms(folder: FoundationsFolder, builtinModules: readonly string[]) {
  const isProofs = folder.kind === 'proofs';
  const ownPackage = isProofs ? [] : [refused(`^${folder.packageName}(?:/|$)`, OWN_PACKAGE)];
  const inEveryFileButATest = [
    refused(RELATIVE_IN_SOURCE, REACHES_OUT),
    refused(A_TEST, REACHES_OUT),
    refused(BY_ADDRESS, REACHES_OUT),
  ];

  return {
    configuration: { patterns: inEveryFileButATest },
    source: {
      paths: isProofs ? [] : builtinModules.map((name) => ({ name, message: BUILT_IN })),
      patterns: [
        ...inEveryFileButATest,
        ...ownPackage,
        ...(isProofs ? [] : [refused('^node:', BUILT_IN)]),
      ],
    },
    test: {
      patterns: [
        ...testRules['no-restricted-imports'][1].patterns,
        refused(RELATIVE_IN_A_TEST, TEST_REACHES_PAST),
        refused(BY_ADDRESS, TEST_REACHES_PAST),
        ...ownPackage,
      ],
    },
  };
}

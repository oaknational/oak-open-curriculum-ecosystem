import type { Linter } from 'eslint';
import type { TSESLint } from '@typescript-eslint/utils';
import globals from 'globals';

import { strict } from './strict.js';
import { createImportResolverSettings, defineConfigArray, ignores } from '../shared.js';
import { testRules } from '../test-rules.js';

/**
 * The lint of a workspace of `packages/foundations`, held once for every
 * such workspace.
 *
 * @remarks
 * The import rules here are the editor's first word on the rule of
 * composition; the gate's word is the computed check in
 * `scripts/validate-boundaries.ts`, which knows every workspace's level. A
 * unit's production file (`src/<unit>/<file>.ts`) imports only from its own
 * folder, by a `./name` path; above level 1 it may also import a package's
 * public entry, `@oaknational/<name>`, with no subpath. The public entry,
 * `src/index.ts`, imports only `./<unit>/<file>` paths. Every other
 * specifier, a `..` segment, a Node built-in and an npm package included,
 * is an error in an import declaration, a type-only import and a re-export;
 * the strict config refuses `require`, `import x = require()`, type-import
 * queries and dynamic `import()` whatever their specifier.
 */

/** A path segment that is a name, never `.` or `..`. */
const NAME = '[^/.][^/]*';
const OWN_FOLDER = String.raw`\./${NAME}`;
const PACKAGE_ENTRY = '@oaknational/[^/]+';
const UNIT_FILE = String.raw`\./${NAME}/${NAME}`;

function onlyThese(lawful: readonly string[], message: string): Linter.RulesRecord {
  return {
    'no-restricted-imports': [
      'error',
      { patterns: [{ regex: `^(?!(?:${lawful.join('|')})$)`, message }] },
    ],
  };
}

/**
 * The import rule of a unit's production files at the given level.
 *
 * @example
 * ```ts
 * const rules = foundationsUnitImportRules(1); // './name' paths only
 * ```
 */
export function foundationsUnitImportRules(level: number): Linter.RulesRecord {
  return level > 1
    ? onlyThese(
        [OWN_FOLDER, PACKAGE_ENTRY],
        "A unit imports only from its own folder, by a './name' path, and from a package's public entry.",
      )
    : onlyThese(
        [OWN_FOLDER],
        "A unit at level 1 imports only from its own folder, by a './name' path.",
      );
}

/** The import rule of a workspace's public entry, `src/index.ts`. */
export const foundationsEntryImportRules: Linter.RulesRecord = onlyThese(
  [UNIT_FILE],
  "The public entry imports only from its units' folders, by a './unit/name' path.",
);

/** What a foundations workspace tells its lint config. */
export interface FoundationsWorkspaceConfigOptions {
  /** The workspace directory (`import.meta.dirname` of its `eslint.config.ts`). */
  readonly dir: string;
  /** The level its `package.json` states. */
  readonly level: number;
}

/**
 * The whole lint config of a foundations workspace.
 *
 * @example
 * ```ts
 * import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';
 * import manifest from './package.json' with { type: 'json' };
 *
 * export default createFoundationsWorkspaceConfig({
 *   dir: import.meta.dirname,
 *   level: manifest.capabilityFoundations.level,
 * });
 * ```
 */
export function createFoundationsWorkspaceConfig(
  options: FoundationsWorkspaceConfigOptions,
): TSESLint.FlatConfig.ConfigArray {
  const project = `${options.dir}/tsconfig.json`;
  return defineConfigArray(
    { ignores: [...ignores, 'dist/**', 'coverage/**', 'reports/**', '.turbo/**'] },
    strict,
    {
      files: ['**/*.ts'],
      languageOptions: {
        globals: { ...globals.node, ...globals.es2021 },
        parserOptions: { projectService: false, project, tsconfigRootDir: options.dir },
      },
      settings: createImportResolverSettings({ project }),
    },
    {
      files: ['src/*/*.ts'],
      ignores: ['src/**/*.test.ts'],
      rules: foundationsUnitImportRules(options.level),
    },
    { files: ['src/index.ts'], rules: foundationsEntryImportRules },
    { files: ['**/*.test.ts'], rules: testRules },
  );
}

import type { Linter } from 'eslint';

/**
 * The import boundary of a self-contained Primitive: a core unit with no
 * runtime dependencies, whose production source imports only from its own
 * directory, by a `./` path.
 *
 * @remarks
 * Apply it to the unit's production source (`src/`, test files excepted). A
 * package specifier (a workspace package, an npm package, a Node built-in) or
 * a path with a `..` segment is an error in an import declaration, a
 * type-only import declaration and a re-export. The other import forms are
 * outside this entry and refused whatever their specifier by the strict
 * config: `require` and `import x = require()` by
 * `@typescript-eslint/no-require-imports`, a type-import query by
 * `@typescript-eslint/consistent-type-imports`, and a dynamic `import()` by
 * `@oaknational/no-dynamic-import`.
 * `coreBoundaryRules` forbid imports from libraries, SDKs, apps and tooling,
 * but not from other core packages or npm, so this narrower entry is the one
 * that keeps a Primitive independent. Its refusals are pinned through the real
 * strict config in `primitive-boundary.integration.test.ts`.
 */
export const selfContainedPrimitiveImportRules = {
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          // Anything that does not start with './', and any '..' segment.
          regex: '^(?!\\./)|/\\.\\.(?:/|$)',
          message:
            'A self-contained Primitive has no runtime dependencies: its source imports only from its own directory, by a ./ path.',
        },
      ],
    },
  ],
} satisfies Linter.RulesRecord;

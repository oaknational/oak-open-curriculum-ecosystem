import type { Linter } from 'eslint';

/**
 * The import boundary of BinaryTreeIndices, applied by `eslint.config.ts`
 * to its production source (`src/`, test files excepted).
 *
 * @remarks
 * The unit is a Primitive with no runtime dependencies: its source may
 * import only from its own directory, by a `./` path. A package specifier
 * (`@oaknational/result`, `node:fs`, any npm package) or a path with a `..`
 * segment is an error. A dynamic `import()` is outside this rule entry; the
 * repository's `@oaknational/no-dynamic-import` rule, on in the same config,
 * refuses every one. The repository's `coreBoundaryRules` forbid imports
 * from libraries, SDKs, apps and tooling, but not from other core packages,
 * so this narrower rule is the one that keeps the unit independent. The
 * lawful and forbidden cases are proven in
 * `tests/import-boundary.unit.test.ts`, which runs this exact entry.
 */
export const primitiveImportRules = {
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          // Anything that does not start with './', and any '..' segment.
          regex: '^(?!\\./)|/\\.\\.(?:/|$)',
          message:
            'BinaryTreeIndices is a Primitive with no runtime dependencies: its source imports only from its own directory, by a ./ path.',
        },
      ],
    },
  ],
} satisfies Linter.RulesRecord;

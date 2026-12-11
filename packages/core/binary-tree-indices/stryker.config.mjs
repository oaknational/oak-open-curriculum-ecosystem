/**
 * Stryker mutation-testing config for `@oaknational/binary-tree-indices`,
 * built on the pattern of `packages/core/type-helpers/stryker.config.mjs`
 * and the root `stryker.config.base.ts`.
 *
 * Report-only: `thresholds.break` stays `null`. The score is evidence, not
 * a gate; nothing here gates CI or `pnpm check`. Every survivor is killed
 * by a test or given a written disposition in
 * `mutation-evidence/survivor-dispositions.md`.
 *
 * `.mjs` because Stryker auto-discovers only `json|js|mjs|cjs` config
 * names, so a bare `stryker run` finds this file (type-helpers'
 * `mutation-evidence/mechanics-report.md` records the source read).
 *
 * Differences from the type-helpers config, each deliberate:
 *
 * - `checkers: ['typescript']`: a mutant that does not compile is
 *   reported as a compile error rather than run, so the score counts only
 *   mutants a TypeScript caller could ship. The checker uses the
 *   workspace's `tsconfig.json`.
 * - `concurrency: 4`: several workspaces may mutate or test on one host
 *   at once; the default (CPU count minus one) would take the whole host.
 *
 * `buildCommand` is not inherited from the base: the vitest runner runs
 * the TypeScript source directly, so a build first would duplicate work.
 *
 * @type {import('@stryker-mutator/api/core').PartialStrykerOptions}
 */
const config = {
  packageManager: 'pnpm',
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner', '@stryker-mutator/typescript-checker'],
  checkers: ['typescript'],
  tsconfigFile: 'tsconfig.json',
  coverageAnalysis: 'perTest',
  concurrency: 4,
  vitest: { configFile: 'vitest.config.ts' },

  // The whole production source; test files are excluded by extension.
  mutate: ['src/**/*.ts', '!src/**/*.test.ts'],

  // The unit tests in `src/`, which name every path and edge. Left out by
  // choice: the tree walk and the import-boundary cases (`tests/`), whose
  // 2000-odd per-size tests would multiply the run for no path they alone
  // reach (the seeded faults exercise them instead); the exhaustion check
  // (`exhaustion/`), which takes minutes per run; and the packed-package
  // E2E test and smoke (`e2e-tests/`, `smoke-tests/`), which need a build.
  testFiles: ['src/**/*.{unit,integration}.test.ts'],

  // A bad glob fails loudly, never reports a false success.
  allowEmpty: false,

  reporters: ['html', 'clear-text', 'progress', 'json'],
  htmlReporter: { fileName: 'mutation-evidence/report.html' },
  jsonReporter: { fileName: 'mutation-evidence/report.json' },

  thresholds: { break: null },
};

export default config;

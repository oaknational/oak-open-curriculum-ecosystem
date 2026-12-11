/**
 * Stryker mutation-testing config for `@oaknational/event-log-append`.
 *
 * Built on the pattern of `packages/core/type-helpers/stryker.config.mjs`
 * (itself following the root `stryker.config.base.ts`), whose docstring
 * gives the reasons this file shares: `.mjs` because Stryker auto-discovers
 * only `json|js|mjs|cjs` names; no `buildCommand`, because the vitest runner
 * runs the TypeScript source directly; the workspace's real
 * `vitest.config.ts`.
 *
 * Added here: the TypeScript checker (`checkers: ['typescript']`), which
 * type-checks each mutant before its tests run and marks a mutant that does
 * not compile as a compile error rather than counting it killed by a test.
 * An explicit `plugins` list replaces Stryker's plugin discovery, so the
 * checker is named there beside the runner. `concurrency` is set because
 * several worktrees share one host (`no-unbounded-host-load`).
 *
 * Report-only: `thresholds.break` stays `null`. The mutation score is
 * evidence, never a gate.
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

  // The whole unit source; test files are excluded by extension.
  mutate: ['src/**/*.ts', '!src/**/*.test.ts'],

  // Unit and integration tests only, per the test-scope contract; the
  // packed-consumer smoke never enters a mutation run.
  testFiles: ['src/**/*.{unit,integration}.test.ts'],

  // A bad glob must fail loudly, never report a false "success".
  allowEmpty: false,

  reporters: ['html', 'clear-text', 'progress', 'json'],
  htmlReporter: { fileName: 'mutation-evidence/report.html' },
  jsonReporter: { fileName: 'mutation-evidence/report.json' },

  thresholds: { break: null },
};

export default config;

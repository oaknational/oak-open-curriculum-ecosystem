import { defineConfig } from 'vitest/config';

/**
 * The exhaustion run for `parent`: every position of the largest tree,
 * about four thousand million calls. It is pure computation with no IO,
 * so it is a unit test, but it takes up to a minute or two, so it stays out of
 * the default `vitest run` (whose include is `src/` and `tests/`) and out of
 * Stryker's `testFiles`. It is its own turbo task, `test:exhaustion`, which
 * `pnpm check` and CI run, cached on this workspace's inputs.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['exhaustion/**/*.unit.test.ts'],
    exclude: ['node_modules', 'dist', '**/*.e2e.test.ts'],
    // Harness mechanics, not an assertion: the run takes one to two minutes.
    testTimeout: 30 * 60 * 1000,
  },
});

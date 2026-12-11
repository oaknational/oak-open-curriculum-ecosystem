import { defineConfig } from 'vitest/config';

/**
 * The exhaustion run for `parent`: every position of the largest tree,
 * about four thousand million calls. It is pure computation with no IO,
 * so it is a unit test, but it takes one to two minutes, so it stays out of the
 * default `vitest run` (whose include is `src/` and `tests/`), out of
 * Stryker's `testFiles`, and out of `pnpm check`. Run it with
 * `pnpm test:exhaustion`.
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

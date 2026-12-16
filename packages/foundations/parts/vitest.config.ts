import { defineConfig } from 'vitest/config';

/**
 * Coverage counts every source file of every element, each `index.ts` among
 * them, whether or not a test loads it, and fails under 100%.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/*.unit.test.ts'],
    exclude: [
      '**/node_modules/**',
      'dist/**',
      'coverage/**',
      '.stryker-tmp/**',
      '**/*.e2e.test.ts',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text'],
      include: ['*/**/*.ts'],
      exclude: ['**/*.test.ts', 'dist/**', 'coverage/**', '.stryker-tmp/**'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});

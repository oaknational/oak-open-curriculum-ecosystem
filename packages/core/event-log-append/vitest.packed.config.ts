/**
 * Runs the behavioural test file against the packed package, installed
 * outside the monorepo by `smoke-tests/packed-consumer.smoke.ts`.
 *
 * The file imports the package's public entry as `./index.js`; here that one
 * specifier resolves to the installed package's entry, whose path the smoke
 * passes in `EVENT_LOG_APPEND_PACKED_ENTRY`. This config is the smoke's
 * composition root: it reads that variable, refuses to run without an
 * absolute path, and injects it as the alias. No test reads the environment.
 */

import { isAbsolute } from 'node:path';

import { defineConfig } from 'vitest/config';

const entry = process.env['EVENT_LOG_APPEND_PACKED_ENTRY'];

if (entry === undefined || !isAbsolute(entry)) {
  process.stderr.write(
    'vitest.packed.config.ts: EVENT_LOG_APPEND_PACKED_ENTRY must be the absolute path of the installed package entry; run `pnpm test:e2e`.\n',
  );
  process.exit(1);
}

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/behaviour.integration.test.ts'],
  },
  resolve: {
    alias: [{ find: /^\.\/index\.js$/, replacement: entry }],
  },
});

/**
 * The packed form of `@oaknational/event-log-append`, consumed outside the
 * monorepo.
 *
 * 1. `pnpm pack` makes the tarball from the built `dist/` (the `build` task
 *    that `test:e2e` depends on makes it; this smoke never builds).
 * 2. `npm install --offline` installs the tarball into a new directory under
 *    the system temporary directory, outside the monorepo, as a consumer
 *    would. Offline, because the package has no dependencies to fetch.
 * 3. Plain `node`, in that directory, imports the package by name through its
 *    exports map, finds `decide` and the two guards, and finds a deep import refused
 *    with `ERR_PACKAGE_PATH_NOT_EXPORTED`.
 * 4. The workspace's `tsc` type-checks a TypeScript consumer in that
 *    directory against the installed declarations, under `nodenext` with
 *    `skipLibCheck` off: it imports by package name, narrows a decision on
 *    `kind`, and admits an `unknown` state with `isLogState`.
 * 5. Vitest runs `src/behaviour.integration.test.ts`, the same file the
 *    source run uses, with its `./index.js` resolved to the installed entry
 *    (`vitest.packed.config.ts`).
 *
 * Real IO and child processes make this a smoke, outside the in-process
 * test run; the workspace's `test:e2e` runs it, in `pnpm check` and CI. It
 * alters no code and removes its temporary directory.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspace = join(import.meta.dirname, '..');
const consumer = mkdtempSync(join(tmpdir(), 'event-log-append-consumer-'));

/** The plain-node consumer: the exports map, the three functions, and a refused deep import. */
const consumerProbe = `
const entry = import.meta.resolve('@oaknational/event-log-append');
const unit = await import('@oaknational/event-log-append');
if (typeof unit.decide !== 'function' || typeof unit.isLogState !== 'function' || typeof unit.isAppendCommand !== 'function') {
  throw new Error('the package does not export decide and its guards');
}
const deep = await import('@oaknational/event-log-append/dist/index.js').then(
  () => 'imported',
  (error) => error.code,
);
if (deep !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') {
  throw new Error('a deep import was not refused: ' + deep);
}
process.stdout.write(entry);
`;

/** The TypeScript consumer, checked against the installed declarations. */
const typedConsumer = `
import { decide, isLogState, type LogState } from '@oaknational/event-log-append';
const empty: LogState = { version: 0, window: 4, recentCommandIds: [] };
const decision = decide(empty, { commandId: 'a', expectedVersion: 0, payload: 'p' });
export const payload: string | undefined = decision.kind === 'appended' ? decision.effects[0].payload : undefined;
const loaded: unknown = JSON.parse('{}');
export const admitted: LogState | undefined = isLogState(loaded) ? loaded : undefined;
`;

/** The consumer's compiler options: strict, and checking the package's declarations. */
const typedConsumerConfig = {
  compilerOptions: {
    module: 'nodenext',
    moduleResolution: 'nodenext',
    target: 'es2022',
    lib: ['es2022'],
    types: [],
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    skipLibCheck: false,
    noEmit: true,
  },
  files: ['consumer.ts'],
};

/** Runs one command to completion; a non-zero exit rejects the smoke through execFileSync. */
function run(command: string, args: readonly string[], cwd: string, env = process.env): string {
  return execFileSync(command, args, {
    cwd,
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
}

/** Packs, installs and runs the consumer; resolves to a failure message, or `undefined` on success. */
function consumePackedForm(): string | undefined {
  run('pnpm', ['pack', '--pack-destination', consumer], workspace);
  const tarball = readdirSync(consumer).find((name) => name.endsWith('.tgz'));
  if (tarball === undefined) {
    return `pnpm pack wrote no tarball to ${consumer}`;
  }
  writeFileSync(
    join(consumer, 'package.json'),
    JSON.stringify({ name: 'event-log-append-consumer', private: true, type: 'module' }),
  );
  run(
    'npm',
    ['install', '--offline', '--no-audit', '--no-fund', '--ignore-scripts', `./${tarball}`],
    consumer,
  );
  const entry = fileURLToPath(
    run(process.execPath, ['--input-type=module', '--eval', consumerProbe], consumer),
  );
  process.stdout.write(`packed-consumer: plain node resolved and imported ${entry}\n`);
  writeFileSync(join(consumer, 'consumer.ts'), typedConsumer);
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify(typedConsumerConfig));
  run('pnpm', ['exec', 'tsc', '--project', join(consumer, 'tsconfig.json')], workspace);
  process.stdout.write(
    'packed-consumer: tsc type-checked a consumer against the installed declarations\n',
  );
  process.stdout.write(
    run('pnpm', ['exec', 'vitest', 'run', '--config', 'vitest.packed.config.ts'], workspace, {
      ...process.env,
      EVENT_LOG_APPEND_PACKED_ENTRY: entry,
    }),
  );
  return undefined;
}

try {
  const failure = consumePackedForm();
  if (failure !== undefined) {
    process.stderr.write(`packed-consumer: ${failure}\n`);
    process.exitCode = 1;
  }
} finally {
  rmSync(consumer, { recursive: true, force: true });
}

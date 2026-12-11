/**
 * Packed-consumer smoke for `@oaknational/binary-tree-indices`: the
 * published-package truth-set, against the package as it would ship.
 *
 * 1. `pnpm pack` the built workspace. The build is a separate, earlier step
 *    (turbo's `test:e2e` depends on `build`); this script builds nothing
 *    and alters no file in the repository.
 * 2. Install the tarball offline into a new consumer under the system
 *    temporary directory (the package has no dependencies).
 * 3. Import the one `exports` key, `.`, under plain `node` from the
 *    consumer, check that it resolves inside the consumer, and check that it
 *    gives exactly the four runtime exports.
 *
 * The package's behaviour in its packed form is proven by the E2E test,
 * `e2e-tests/packed-package.e2e.test.ts`, not here. Run this with
 * `pnpm smoke:packed`; `test:e2e` gates it.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const PACKAGE_NAME = '@oaknational/binary-tree-indices';
const RUNTIME_EXPORTS = 'MAXIMUM_LENGTH, leftChild, parent, rightChild';
const workspaceDir = resolve(import.meta.dirname, '..');

/** Run a command to completion; a non-zero exit throws with its output. */
function run(command: string, args: readonly string[], cwd: string): string {
  return execFileSync(command, [...args], { cwd, encoding: 'utf8', stdio: 'pipe' });
}

function report(line: string): void {
  process.stdout.write(`${line}\n`);
}

function packAndInstall(scratch: string): string {
  const packDir = join(scratch, 'pack');
  run('pnpm', ['pack', '--pack-destination', packDir], workspaceDir);
  const tarballs = readdirSync(packDir).filter((name) => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1, 'pnpm pack writes exactly one tarball');
  const tarball = tarballs[0] ?? '';
  const consumer = join(scratch, 'consumer');
  mkdirSync(consumer);
  writeFileSync(
    join(consumer, 'package.json'),
    `${JSON.stringify({ name: 'packed-consumer', private: true, type: 'module' }, null, 2)}\n`,
  );
  run('pnpm', ['add', '--offline', join(packDir, tarball)], consumer);
  report(`installed ${tarball} into the consumer`);
  return consumer;
}

function importUnderPlainNode(consumer: string): void {
  const probe = [
    `const resolved = import.meta.resolve('${PACKAGE_NAME}');`,
    `const module = await import('${PACKAGE_NAME}');`,
    'console.log(resolved);',
    'console.log(Object.keys(module).sort().join(", "));',
  ].join('\n');
  const [resolved = '', names = ''] = run(
    process.execPath,
    ['--input-type=module', '-e', probe],
    consumer,
  )
    .trim()
    .split('\n');
  assert.ok(
    resolved.startsWith(`file://${consumer}/node_modules/`),
    `${PACKAGE_NAME} must resolve inside the consumer, not to ${resolved}`,
  );
  assert.equal(names, RUNTIME_EXPORTS, 'the package gives exactly its four runtime exports');
  report(`plain node import of '.' resolved inside the consumer`);
  report(`runtime exports: ${names}`);
}

const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'binary-tree-indices-packed-')));
try {
  importUnderPlainNode(packAndInstall(scratch));
  report('packed-consumer smoke: passed');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

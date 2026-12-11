/**
 * Packed-consumer smoke for `@oaknational/binary-tree-indices`: the
 * published-package truth-set, against the package as it would ship.
 *
 * 1. `pnpm pack` the built workspace. The build is a separate, earlier step
 *    (turbo's `test:e2e` depends on `build`); this script builds nothing
 *    and alters no file in the repository.
 * 2. Install the tarball offline into a new consumer under the system
 *    temporary directory (the package has no dependencies).
 * 3. Read the `exports` map from the installed `package.json` and import
 *    every key under plain `node` from the consumer, checking that each
 *    resolves inside the consumer, so the import proven is the shipped form
 *    and not the workspace.
 *
 * It holds no behaviour: the unit and integration tests prove that against
 * the source. Run it with `pnpm test:e2e`, which CI runs.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

const PACKAGE_NAME = '@oaknational/binary-tree-indices';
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

/**
 * The import specifier for one static key of the exports map: `.` is the bare
 * name. A wildcard key names no module by itself; the truth-set asks for one
 * concrete subpath it matches, which this smoke does not choose, so a wildcard
 * key fails the smoke until it is taught one.
 */
function specifierFor(exportsKey: string): string {
  assert.ok(
    !exportsKey.includes('*'),
    `exports key ${exportsKey} is a wildcard; name a concrete subpath for it in this smoke`,
  );
  return exportsKey === '.' ? PACKAGE_NAME : `${PACKAGE_NAME}/${exportsKey.slice(2)}`;
}

/**
 * The part of an installed manifest this smoke reads: an exports map whose
 * keys are subpaths (`.` or `./name`). Parsed, not trusted, since the file is
 * the packed artefact's.
 */
const InstalledManifest = z.object({
  exports: z.record(z.string().startsWith('.'), z.unknown()),
});

/** The keys of the installed package's exports map. */
function installedExportsKeys(consumer: string): readonly string[] {
  const manifestPath = join(consumer, 'node_modules', PACKAGE_NAME, 'package.json');
  const manifest = InstalledManifest.parse(JSON.parse(readFileSync(manifestPath, 'utf8')));
  const keys = typeSafeKeys(manifest.exports);
  assert.ok(keys.length > 0, 'the exports map has at least one key');
  return keys;
}

function importUnderPlainNode(consumer: string, exportsKey: string): void {
  const specifier = specifierFor(exportsKey);
  const probe = [
    `console.log(import.meta.resolve('${specifier}'));`,
    `await import('${specifier}');`,
  ].join('\n');
  const resolved = run(process.execPath, ['--input-type=module', '-e', probe], consumer).trim();
  assert.ok(
    resolved.startsWith(`file://${consumer}/node_modules/`),
    `${specifier} must resolve inside the consumer, not to ${resolved}`,
  );
  report(`plain node import of '${exportsKey}' resolved inside the consumer`);
}

const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'binary-tree-indices-packed-')));
try {
  const consumer = packAndInstall(scratch);
  for (const exportsKey of installedExportsKeys(consumer)) {
    importUnderPlainNode(consumer, exportsKey);
  }
  report('packed-consumer smoke: passed');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

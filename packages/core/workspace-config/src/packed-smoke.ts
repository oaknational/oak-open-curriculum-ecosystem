/**
 * The packed-consumer smoke, held once for every workspace that ships as a
 * package and is proven in its packed form (first used by the workspaces
 * of `packages/foundations`).
 *
 * 1. `pnpm pack` the workspace and each workspace it depends on. Each is
 *    built by an earlier step; this builds nothing and alters no file in
 *    the repository.
 * 2. Install the tarballs offline into a new consumer under the system
 *    temporary directory. Each dependency is a direct dependency of the
 *    consumer and is pinned to its own tarball by an override, so one copy
 *    of each is installed and the behaviour file can use it as a user would.
 * 3. Import every key of the installed package's `exports` map under plain
 *    `node`, checking that each resolves inside the consumer.
 * 4. Run the workspace's behaviour file under plain `node` beside a
 *    `unit.js` that re-exports the installed package: what a user does with
 *    the package, with its stated results.
 * 5. Run the wrong-kind cases as plain JavaScript, where no type stands in
 *    the way: each calls one export with values of the wrong kind and
 *    expects the refusal it states.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** One call made from plain JavaScript, with JSON values, and the refusal it must return. */
export interface WrongKindCase {
  readonly call: string;
  readonly args: readonly unknown[];
  readonly expected: unknown;
}

/** What the smoke needs to know of the workspace under test. */
export interface PackedSmokeOptions {
  /** The workspace directory: the package to pack and prove. */
  readonly workspaceDir: string;
  /** Its package name. */
  readonly packageName: string;
  /** The directories of the workspaces it depends on, by package name. */
  readonly dependencies: Readonly<Record<string, string>>;
  /** A TypeScript file, runnable under plain node, that imports from `./unit.js`. */
  readonly behaviourFile: string;
  /** The wrong-kind cases, run as plain JavaScript. */
  readonly wrongKindCases: readonly WrongKindCase[];
}

function run(command: string, args: readonly string[], cwd: string): string {
  return execFileSync(command, [...args], { cwd, encoding: 'utf8', stdio: 'pipe' });
}

function report(line: string): void {
  process.stdout.write(`${line}\n`);
}

function pack(workspaceDir: string, destination: string): string {
  mkdirSync(destination, { recursive: true });
  run('pnpm', ['pack', '--pack-destination', destination], workspaceDir);
  const tarballs = readdirSync(destination).filter((name) => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1, `pnpm pack writes exactly one tarball for ${workspaceDir}`);
  return join(destination, tarballs[0] ?? '');
}

function packAndInstall(options: PackedSmokeOptions, scratch: string): string {
  const overrides = Object.fromEntries(
    Object.entries(options.dependencies).map(([name, dir], index) => {
      const folder = join(scratch, `dependency-${String(index)}`);
      return [name, `file:${pack(dir, folder)}`];
    }),
  );
  const tarball = pack(options.workspaceDir, join(scratch, 'package'));
  const consumer = join(scratch, 'consumer');
  mkdirSync(consumer);
  const manifest = {
    name: 'packed-consumer',
    private: true,
    type: 'module',
    dependencies: { ...overrides, [options.packageName]: `file:${tarball}` },
  };
  writeFileSync(join(consumer, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  // pnpm reads overrides from the workspace file; JSON is a subset of YAML.
  writeFileSync(join(consumer, 'pnpm-workspace.yaml'), `${JSON.stringify({ overrides })}\n`);
  run('pnpm', ['install', '--offline'], consumer);
  report(
    `installed ${options.packageName} and ${String(Object.keys(overrides).length)} dependencies`,
  );
  return consumer;
}

function exportsKeys(consumer: string, packageName: string): string[] {
  const manifestPath = join(consumer, 'node_modules', packageName, 'package.json');
  const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.ok(
    typeof manifest === 'object' && manifest !== null && 'exports' in manifest,
    'the installed manifest has an exports map',
  );
  const exportsMap = manifest.exports;
  assert.ok(typeof exportsMap === 'object' && exportsMap !== null, 'the exports map is an object');
  const keys = Object.keys(exportsMap);
  assert.ok(keys.length > 0, 'the exports map has at least one key');
  return keys;
}

function importUnderPlainNode(consumer: string, packageName: string, exportsKey: string): void {
  assert.ok(
    !exportsKey.includes('*'),
    `exports key ${exportsKey} is a wildcard; name a subpath for it`,
  );
  const specifier = exportsKey === '.' ? packageName : `${packageName}/${exportsKey.slice(2)}`;
  const probe = `console.log(import.meta.resolve('${specifier}')); await import('${specifier}');`;
  const resolved = run(process.execPath, ['--input-type=module', '-e', probe], consumer).trim();
  assert.ok(
    resolved.startsWith(`file://${consumer}/node_modules/`),
    `${specifier} must resolve inside the consumer, not to ${resolved}`,
  );
  report(`plain node import of '${exportsKey}' resolved inside the consumer`);
}

/** The plain JavaScript the wrong-kind cases run in: a call by name, its refusal compared as JSON. */
function wrongKindProgram(packageName: string, cases: readonly WrongKindCase[]): string {
  return [
    "import assert from 'node:assert/strict';",
    `import * as unit from '${packageName}';`,
    `const cases = ${JSON.stringify(cases)};`,
    'for (const { call, args, expected } of cases) {',
    '  const outcome = JSON.parse(JSON.stringify(unit[call](...args)));',
    '  assert.deepEqual(outcome, expected, `${call}(${JSON.stringify(args)})`);',
    '}',
    'console.log(`wrong-kind: ${cases.length} plain JavaScript calls refused as stated`);',
  ].join('\n');
}

/** Run the packed-consumer smoke; any failure throws, and the scratch directory is removed. */
export function runPackedSmoke(options: PackedSmokeOptions): void {
  const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'packed-smoke-')));
  try {
    const consumer = packAndInstall(options, scratch);
    for (const key of exportsKeys(consumer, options.packageName)) {
      importUnderPlainNode(consumer, options.packageName, key);
    }
    copyFileSync(options.behaviourFile, join(consumer, 'behaviour.ts'));
    writeFileSync(join(consumer, 'unit.js'), `export * from '${options.packageName}';\n`);
    report(run(process.execPath, ['behaviour.ts'], consumer).trim());
    writeFileSync(
      join(consumer, 'wrong-kind.mjs'),
      wrongKindProgram(options.packageName, options.wrongKindCases),
    );
    report(run(process.execPath, ['wrong-kind.mjs'], consumer).trim());
    report('packed-consumer smoke: passed');
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

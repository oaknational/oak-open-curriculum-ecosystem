/**
 * The package's behaviour as a consumer receives it: packed, installed
 * outside the monorepo, and exercised through its `exports` map only.
 *
 * Out of process by design: it packs the workspace's built `dist` (the
 * build is an earlier step, since turbo's `test:e2e` depends on `build`),
 * installs the tarball offline into a consumer under the system temporary
 * directory, and runs child processes there. No source from the monorepo is
 * reachable from the consumer.
 *
 * It proves three things against the installed package:
 *
 * - every `@example` in the installed declarations type-checks against
 *   those declarations; the misuse examples carry `@ts-expect-error`, so a
 *   type that stopped refusing a misuse fails here;
 * - every example runs under plain `node` and holds its documented result,
 *   each asserting with `node:assert`;
 * - the tree walk, `tests/tree-walk.integration.test.ts`, passes unchanged
 *   when its one import, `../src/index.js`, is a file that re-exports the
 *   installed package. The same file runs against the source in `pnpm test`.
 *
 * The packed-consumer smoke (`smoke-tests/`) proves the artefact's form;
 * this file proves its behaviour.
 */
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const PACKAGE_NAME = '@oaknational/binary-tree-indices';
const workspaceDir = resolve(import.meta.dirname, '..');
const workspaceModules = join(workspaceDir, 'node_modules');

/** A finished child process: its exit status and everything it printed. */
function run(command: string, args: readonly string[], cwd: string) {
  const result = spawnSync(command, [...args], { cwd, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

/** Pack the built workspace and install the tarball into a new consumer. */
function installPacked(scratch: string): string {
  const packDir = join(scratch, 'pack');
  const consumer = join(scratch, 'consumer');
  mkdirSync(consumer);
  writeFileSync(
    join(consumer, 'package.json'),
    `${JSON.stringify({ name: 'packed-consumer', private: true, type: 'module' })}\n`,
  );
  expect(run('pnpm', ['pack', '--pack-destination', packDir], workspaceDir).status).toBe(0);
  const tarballs = readdirSync(packDir).map((name) => join(packDir, name));
  expect(tarballs).toHaveLength(1);
  expect(run('pnpm', ['add', '--offline', ...tarballs], consumer).status).toBe(0);
  return consumer;
}

/** The code block of every `@example` in one declaration file's TSDoc. */
function examplesIn(declarationFile: string): { examples: number; blocks: string[] } {
  const text = readFileSync(declarationFile, 'utf8')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n');
  return {
    examples: text.split('@example').length - 1,
    blocks: [...text.matchAll(/```ts\n([\s\S]*?)```/g)].map((match) => match[1] ?? ''),
  };
}

let scratch = '';
let consumer = '';
let exampleFiles: string[] = [];

beforeAll(() => {
  scratch = realpathSync(mkdtempSync(join(tmpdir(), 'binary-tree-indices-e2e-')));
  consumer = installPacked(scratch);
  const distDir = join(consumer, 'node_modules', PACKAGE_NAME, 'dist');
  const found = readdirSync(distDir)
    .filter((name) => name.endsWith('.d.ts'))
    .map((name) => examplesIn(join(distDir, name)));
  // Every @example must carry exactly one ts block, or one would go unchecked.
  expect(found.map(({ examples, blocks }) => blocks.length - examples)).toEqual(found.map(() => 0));
  mkdirSync(join(consumer, 'examples'));
  exampleFiles = found
    .flatMap(({ blocks }) => blocks)
    .map((code, position) => {
      const file = join(consumer, 'examples', `example-${String(position + 1)}.ts`);
      writeFileSync(file, code);
      return file;
    });
}, 120_000);

afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

describe('the packed package, installed outside the monorepo', () => {
  it('ships documented examples in its declarations', () => {
    expect(exampleFiles.length).toBeGreaterThan(0);
  });

  it('type-checks every documented example against the installed declarations', () => {
    const tsconfig = {
      compilerOptions: {
        strict: true,
        target: 'ES2023',
        module: 'nodenext',
        moduleResolution: 'nodenext',
        noEmit: true,
        types: ['node'],
        typeRoots: [join(workspaceModules, '@types')],
      },
      include: ['examples/*.ts'],
    };
    writeFileSync(join(consumer, 'tsconfig.json'), `${JSON.stringify(tsconfig)}\n`);
    const tsc = join(workspaceModules, 'typescript/bin/tsc');

    expect(run(process.execPath, [tsc, '-p', 'tsconfig.json'], consumer)).toEqual({
      status: 0,
      output: '',
    });
  });

  it('runs every documented example under plain node, each holding its documented result', () => {
    const runner = join(consumer, 'run-examples.ts');
    writeFileSync(runner, exampleFiles.map((file) => `import '${file}';\n`).join(''));

    expect(run(process.execPath, [runner], consumer)).toEqual({ status: 0, output: '' });
  });

  it('passes the tree walk with the installed package as the code under test', () => {
    mkdirSync(join(consumer, 'src'));
    mkdirSync(join(consumer, 'tests'));
    writeFileSync(join(consumer, 'src', 'index.js'), `export * from '${PACKAGE_NAME}';\n`);
    copyFileSync(
      join(workspaceDir, 'tests', 'tree-walk.integration.test.ts'),
      join(consumer, 'tests', 'tree-walk.integration.test.ts'),
    );
    // The test runner itself, linked in; the code under test is only the package.
    symlinkSync(join(workspaceModules, 'vitest'), join(consumer, 'node_modules', 'vitest'));
    const vitest = join(workspaceModules, 'vitest/vitest.mjs');
    const walk = run(process.execPath, [vitest, 'run', '--root', consumer], consumer);

    expect(walk.status, walk.output).toBe(0);
    // Every test the file registers passed: none failed or was skipped.
    expect(walk.output).toMatch(/Tests\s+(\d+) passed \(\1\)/);
  });
});

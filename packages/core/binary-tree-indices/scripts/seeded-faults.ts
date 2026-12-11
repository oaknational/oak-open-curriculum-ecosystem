/**
 * Seeded-fault run for BinaryTreeIndices. Each fault below (a narrowing or
 * off-by-one in the index arithmetic, a coercion, or a removed bound check,
 * most of which Stryker does not generate) is applied to a copy of the
 * workspace, and the default `vitest run` must fail on it and report the
 * failure. A fault the tests pass, a run that ends without a report (a crash,
 * or a hang cut off by the harness timeout), or a failing control run makes
 * the script exit non-zero. Each caught fault lists its first failing tests.
 *
 * After validation-strategy.md "Prove the guard bites": each needle must
 * occur exactly once, and the live tree is never edited; the copy lives in a
 * temporary directory (with `tsconfig.base.json` and `node_modules` linked)
 * and is removed at the end. Run it with `pnpm seeded-faults`; the output is
 * banked in `mutation-evidence/seeded-faults.log.txt`.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

interface Fault {
  readonly id: string;
  readonly description: string;
  readonly needle: string;
  readonly replacement: string;
}

const LEFT = 'child(2 * index + 1, length)';
const RIGHT = 'child(2 * index + 2, length)';
const PARENT = 'Math.floor((index - 1) / 2)';
const INDEX_BOUNDS = 'index < 0 || index >= length';

/** Each fault: its id, what it is, the text it replaces and the text it puts in. */
const FAULTS: readonly Fault[] = (
  [
    [
      'left-or-zero',
      'left child narrowed to signed 32 bits: (2 * i + 1) | 0',
      LEFT,
      'child((2 * index + 1) | 0, length)',
    ],
    [
      'left-unsigned-shift',
      'left child narrowed to unsigned 32 bits: (2 * i + 1) >>> 0',
      LEFT,
      'child((2 * index + 1) >>> 0, length)',
    ],
    ['left-off-by-one', 'left child off by one: 2 * i', LEFT, 'child(2 * index, length)'],
    [
      'right-or-zero',
      'right child narrowed to signed 32 bits: (2 * i + 2) | 0',
      RIGHT,
      'child((2 * index + 2) | 0, length)',
    ],
    [
      'right-unsigned-shift',
      'right child narrowed to unsigned 32 bits: (2 * i + 2) >>> 0',
      RIGHT,
      'child((2 * index + 2) >>> 0, length)',
    ],
    ['right-is-left', 'right child gives the left child: 2 * i + 1', RIGHT, LEFT],
    ['parent-signed-shift', 'parent by signed shift: (i - 1) >> 1', PARENT, '(index - 1) >> 1'],
    [
      'parent-half-floor',
      'parent as half the position: Math.floor(i / 2)',
      PARENT,
      'Math.floor(index / 2)',
    ],
    ['parent-no-floor', 'parent with no floor: (i - 1) / 2', PARENT, '(index - 1) / 2'],
    [
      'index-coerced',
      'a non-number position is coerced before the integer check: Number(i)',
      'Number.isInteger(index)',
      'Number.isInteger(Number(index))',
    ],
    [
      'length-coerced',
      'a non-number length is coerced before the integer check: Number(n)',
      'Number.isInteger(length)',
      'Number.isInteger(Number(length))',
    ],
    [
      'child-bound-removed',
      'bound check removed: a child is never absent',
      'candidate < length ?',
      'true ?',
    ],
    [
      'length-bound-removed',
      'bound check removed: a length past 2^32 - 1 is admitted',
      'length < 0 || length > MAXIMUM_LENGTH',
      'length < 0',
    ],
    [
      'index-bound-removed',
      'bound check removed: a position not below the length is admitted',
      INDEX_BOUNDS,
      'index < 0',
    ],
    [
      'negative-index-admitted',
      'bound check removed: a negative position is admitted',
      INDEX_BOUNDS,
      'index >= length',
    ],
  ] as const
).map(([id, description, needle, replacement]) => ({ id, description, needle, replacement }));

interface SuiteResult {
  readonly total: number;
  readonly failed: readonly string[];
}

const workspaceDir = resolve(import.meta.dirname, '..');
const repoRoot = resolve(workspaceDir, '../../..');
const vitestBin = join(workspaceDir, 'node_modules/vitest/vitest.mjs');
const SKIPPED = new Set(['node_modules', 'dist', '.turbo', '.stryker-tmp', 'mutation-evidence']);

function report(line: string): void {
  process.stdout.write(`${line}\n`);
}

function copyWorkspace(scratch: string): string {
  const copyRoot = join(scratch, 'repo');
  const copyDir = join(copyRoot, relative(repoRoot, workspaceDir));
  mkdirSync(copyDir, { recursive: true });
  cpSync(join(repoRoot, 'tsconfig.base.json'), join(copyRoot, 'tsconfig.base.json'));
  cpSync(workspaceDir, copyDir, {
    recursive: true,
    filter: (source) => !SKIPPED.has(relative(workspaceDir, source).split('/')[0] ?? ''),
  });
  symlinkSync(join(workspaceDir, 'node_modules'), join(copyDir, 'node_modules'));
  return copyDir;
}

/** Each assertion of one file in vitest's JSON report, as `file > full name` and status. */
function assertionsOf(file: unknown): { name: string; status: string }[] {
  assert.ok(
    typeof file === 'object' && file !== null && 'name' in file && 'assertionResults' in file,
    'each vitest test result names its file and lists its assertions',
  );
  const testFile = relative(workspaceDir, String(file.name)).split('/').slice(-2).join('/');
  const results = file.assertionResults;
  assert.ok(Array.isArray(results), 'assertionResults is an array');
  return results.map((result: unknown) => {
    assert.ok(
      typeof result === 'object' && result !== null && 'fullName' in result && 'status' in result,
      'each vitest assertion result has a full name and a status',
    );
    return { name: `${testFile} > ${String(result.fullName)}`, status: String(result.status) };
  });
}

/** The suite's result, or undefined when the run ended without a report. */
function runSuite(copyDir: string, scratch: string): SuiteResult | undefined {
  const outputFile = join(scratch, 'result.json');
  rmSync(outputFile, { force: true });
  spawnSync(process.execPath, [vitestBin, 'run', '--reporter=json', `--outputFile=${outputFile}`], {
    cwd: copyDir,
    stdio: 'ignore',
    // Harness mechanics: a fault that hangs a test is reported by the
    // missing or partial report below, never waited on for ever.
    timeout: 120_000,
  });
  if (!existsSync(outputFile)) {
    return undefined;
  }
  const parsed: unknown = JSON.parse(readFileSync(outputFile, 'utf8'));
  assert.ok(
    typeof parsed === 'object' && parsed !== null && 'testResults' in parsed,
    'vitest wrote a JSON report',
  );
  const files = parsed.testResults;
  assert.ok(Array.isArray(files), 'testResults is an array');
  const assertions = files.flatMap((file: unknown) => assertionsOf(file));
  return {
    total: assertions.length,
    failed: assertions.filter((entry) => entry.status === 'failed').map((entry) => entry.name),
  };
}

function applyFault(source: string, fault: Fault): string {
  assert.equal(
    source.split(fault.needle).length - 1,
    1,
    `fault ${fault.id}: the needle occurs exactly once`,
  );
  return source.replace(fault.needle, fault.replacement);
}

const NAMES_LISTED = 20;
function describeResult(result: SuiteResult | undefined): string {
  if (result === undefined) {
    return 'NO REPORT: the run crashed or was cut off, so no test was seen to fail';
  }
  const verdict = result.failed.length > 0 ? 'CAUGHT' : 'ESCAPED';
  return `${verdict}: ${String(result.failed.length)} of ${String(result.total)} tests failed`;
}

/** Run one fault; true when at least one test fails on it and reports so. */
function tryFault(copyDir: string, scratch: string, original: string, fault: Fault): boolean {
  const sourcePath = join(copyDir, 'src/index.ts');
  writeFileSync(sourcePath, applyFault(original, fault));
  const result = runSuite(copyDir, scratch);
  writeFileSync(sourcePath, original);
  const failed = result?.failed ?? [];
  report('');
  report(`fault ${fault.id}: ${fault.description}`);
  report(`  replaced: ${fault.needle}  ->  ${fault.replacement}`);
  report(`  ${describeResult(result)}`);
  for (const name of failed.slice(0, NAMES_LISTED)) {
    report(`    - ${name}`);
  }
  if (failed.length > NAMES_LISTED) {
    report(`    ... and ${String(failed.length - NAMES_LISTED)} more`);
  }
  return failed.length > 0;
}

function main(scratch: string): number {
  const copyDir = copyWorkspace(scratch);
  const original = readFileSync(join(copyDir, 'src/index.ts'), 'utf8');
  const control = runSuite(copyDir, scratch);
  report(`control (no fault): ${describeResult(control).replace(/^\w+: /, '')}`);
  const controlClean = control !== undefined && control.total > 0 && control.failed.length === 0;
  const escaped = FAULTS.filter((fault) => !tryFault(copyDir, scratch, original, fault));
  report('');
  report(
    `${String(FAULTS.length - escaped.length)} of ${String(FAULTS.length)} seeded faults caught`,
  );
  report(`escaped: ${escaped.map((fault) => fault.id).join(', ') || 'none'}`);
  return controlClean && escaped.length === 0 ? 0 : 1;
}

const scratchDir = mkdtempSync(join(tmpdir(), 'binary-tree-indices-faults-'));
try {
  process.exitCode = main(scratchDir);
} finally {
  rmSync(scratchDir, { recursive: true, force: true });
}

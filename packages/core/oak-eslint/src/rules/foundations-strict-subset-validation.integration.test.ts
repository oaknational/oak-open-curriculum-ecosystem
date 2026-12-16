import { describe, expect, it } from 'vitest';

import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { linter } from '../configs/test-helpers/lint-fixture.js';
import { oakPlugin } from '../plugin.js';
import { strictSubsetReports } from '../test-support/strict-subset-lint.js';
import { elementAt, FOUNDATIONS, typedLint } from '../test-support/typed-lint.js';

/**
 * Only a public face tests what a value is: the cases of that, and where in the
 * foundations the strict subset is on.
 */

const TESTS_A_VALUE = { line: 2, section: 'validation-runs-in-a-public-face' };

describe('a test of what a value is', () => {
  it.each([
    'export function f(value: unknown): boolean { return typeof value === "number"; }',
    'export function f(value: unknown): boolean { return Number.isNaN(value); }',
    'export function f(value: unknown): boolean { return Array.isArray(value); }',
    'type Anything = unknown; export function f(value: Anything): boolean { return Array.isArray(value); }',
    'export function f(item: number): number { return half(item); }',
  ])('passes on a parameter declared unknown: %s', (code) => {
    expect(strictSubsetReports(code)).toStrictEqual([]);
  });

  it.each([
    'export function f(item: number): boolean { return typeof item === "number"; }',
    'export function f(item: number): boolean { return Number.isNaN(item); }',
    'export function f(item: number[]): boolean { return Array.isArray(item); }',
    'export function f(value: unknown): boolean { const kept = value; return Array.isArray(kept); }',
    'export function g(value: unknown): void {} export function f(a: number): boolean { return typeof value === "number"; }',
    'export function f(row: unknown[]): boolean { return Array.isArray(row[0]); }',
    'export function f(item: number): boolean { return isOrderable(item); }',
    'export function f(item: number): boolean { return anyOf(item); }',
    'export function f(item: string): number { return sizeOf(item); }',
    'export function check(value?: unknown): boolean { return value === 1; } export function f(a: number): boolean { return check(a); }',
    'export function check(value: unknown): boolean { return value === 1; } export function f(a: number): boolean { return check(a); }',
  ])('is refused anywhere else, and so is a call of what makes one: %s', (code) => {
    expect(strictSubsetReports(code)).toStrictEqual([TESTS_A_VALUE]);
  });
});

/** A step that asks what a value is, which belongs to a public face. */
const ASKS = `import { isOrderable } from '@oaknational/foundations-parts/orderable-number/index.js';
export function sift(row: number[], item: number): void { if (isOrderable(item)) { row.push(item); } }`;

const IS_ORDERABLE =
  "export function isOrderable(value: unknown): value is number { return typeof value === 'number'; }";

function reportsAt(path: string, layers?: readonly string[]) {
  const [folder = ''] = path.slice(`${FOUNDATIONS}/`.length).split('/');
  const messages = typedLint({
    config: foundationsBlocks(folder, layers),
    files: { [elementAt('parts', 'orderable-number')]: IS_ORDERABLE, [path]: ASKS },
    lint: path,
  });
  return reportsOf('foundations-strict-subset', messages);
}

describe('where the strict subset is on', () => {
  it('judges the source of a layer below the top', () => {
    expect(reportsAt(elementAt('steps', 'number-sift'))).toStrictEqual([TESTS_A_VALUE]);
  });

  it('judges a layer the list gains below the top', () => {
    const layers = ['parts', 'steps', 'between', 'top'];
    expect(reportsAt(elementAt('between', 'number-sift'), layers)).toStrictEqual([TESTS_A_VALUE]);
  });

  it.each([
    elementAt('top', 'heap/number-heap'),
    elementAt('test-support', 'seeded'),
    elementAt('proofs', 'timing'),
    `${FOUNDATIONS}/steps/number-sift/index.unit.test.ts`,
    `${FOUNDATIONS}/steps/vitest.config.ts`,
  ])('says nothing of %s', (path) => {
    expect(reportsAt(path)).toStrictEqual([]);
  });

  it('fails the run where there are no types, and passes no file unread', () => {
    const config = [
      {
        plugins: { '@oaknational': oakPlugin },
        rules: { '@oaknational/foundations-strict-subset': 'error' },
      },
    ] satisfies Parameters<typeof linter.verify>[1];
    expect(() => linter.verify('export const SIZE = 1;', config)).toThrow(/type information/u);
  });

  it('fails the run where the types do not say that an index may miss', () => {
    const file = elementAt('steps', 'number-sift');
    const input = {
      config: foundationsBlocks('steps'),
      files: { [file]: 'export const SIZE = 1;' },
      lint: file,
    };

    expect(() => typedLint({ ...input, options: { noUncheckedIndexedAccess: false } })).toThrow(
      /noUncheckedIndexedAccess/u,
    );
    expect(() => typedLint(input)).not.toThrow();
  });
});

describe('an interface that declares an accessor', () => {
  const LENGTH_OF = 'export function lengthOf(row: Row): number { return row.length; }';

  it.each([
    ['export interface Row { readonly length: number }', []],
    [
      'export interface Row { get length(): number }',
      [{ line: 1, section: 'no-exception-inside' }],
    ],
  ])('is refused where it is declared, and its read is not: %s', (declared, reported) => {
    const file = elementAt('steps', 'a-row');
    const messages = typedLint({
      config: foundationsBlocks('steps'),
      files: { [file]: `${declared}\n${LENGTH_OF}` },
      lint: file,
    });
    expect(reportsOf('foundations-no-accessor', messages)).toStrictEqual(reported);
    expect(reportsOf('foundations-strict-subset', messages)).toStrictEqual([]);
  });
});

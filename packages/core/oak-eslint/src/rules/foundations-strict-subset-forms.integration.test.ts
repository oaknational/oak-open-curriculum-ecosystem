import { describe, expect, it } from 'vitest';

import { NOT_ON_THE_LIST, strictSubsetReports } from '../test-support/strict-subset-lint.js';

/**
 * What an element below the top layer may hold at module level and as a class,
 * each beside its refused twin; and the whole forms of elements, as they are
 * written, which the one list must admit.
 */

const passes = (code: string): void => {
  expect(strictSubsetReports(code)).toStrictEqual([]);
};

const isRefused = (code: string): void => {
  expect(strictSubsetReports(code)).toStrictEqual([NOT_ON_THE_LIST]);
};

describe('a module', () => {
  it.each([
    'export const SIZE = 4;',
    'const SIZE = 4; export function f(): number { return SIZE; }',
    'function f(a: string): void; function f(a: number): void; function f(a: unknown): void {} export { f };',
    "export const NAME = 'a';",
    'export const SIZE = LAST + 1;',
    'export const SIZE = -(2 * LAST);',
    'export const NOTHING = Object.freeze({ ok: true, value: null, other: undefined });',
    "export const ADDED = Object.freeze({ ok: true, value: Object.freeze({ kind: 'added' }) });",
    "const KIND = Object.freeze({ kind: 'added' }); export const ADDED = Object.freeze({ ok: true, value: KIND });",
    'export const ENDS = Object.freeze({ last: LAST, width: 4 });',
    'const WIDTH = 4; export const AREA = WIDTH * WIDTH;',
    'export { half };',
    'export type Kept = Answer; export interface Other extends Answer { readonly more: number }',
    'export function f(a: string): void; export function f(a: number): void; export function f(a: unknown): void {}',
  ])('passes: %s', passes);

  it.each([
    'export let size = 4;',
    "export const NAME = Symbol('x');",
    'export const SIZE = half(4);',
    'export const SIZE = Object.freeze(LAST);',
    'export const KEPT = Object.freeze({ size: half(4) });',
    'export const ROW = [1];',
    'export const SIZE = LARGE * LARGE;',
    'export const SIZE = LAST;',
    'const WIDTH = 4; export const SIZE = WIDTH;',
    'export const AREA = WIDTH * 2; const WIDTH = 4;',
    'export const KEPT = Object.freeze({ size: WIDTH }); const WIDTH = 4;',
    'export const KEPT = Object.freeze({ size: Object.freeze({ size: half(4) }) });',
    'export const KEPT = Object.freeze({ size: Object.freeze(LAST) });',
    'function size(): number { return 1; } export const KEPT = Object.freeze({ size });',
    'export const SIZE = !1;',
    'export const SIZE = LAST + half(1);',
    'export const KEPT = Object.freeze({ ok: true }, half);',
    'declare const SIZE: number;',
    'if (LAST > 1) { half(1); }',
    'export default half;',
    "import '@oaknational/foundations-parts/kinds/index.js';",
    'export enum Kind { Low }',
    'export namespace Kind { export const low = 1; }',
  ])('is refused: %s', isRefused);
});

describe('a class', () => {
  it.each([
    `export class Late extends Error { override readonly name = 'Late'; readonly size = 1; }`,
    `export class Late extends Error { readonly at: number; constructor(message: string, at: number) { super(message); this.at = at; } }`,
    "export class Late extends Base { readonly kind = 'late'; }",
    "import { Base as Kept } from '@oaknational/foundations-parts/kinds/index.js'; export class Late extends Kept { readonly kind = 'late'; }",
    'interface Sized { readonly size: number } export class Late extends Error implements Sized { readonly size = 1; }',
    'abstract class Own extends Error { abstract readonly kind: string; } export class Late extends Own { readonly kind = "late"; }',
  ])('passes when it is an Error: %s', passes);

  it.each([
    'export class Row {}',
    'export class Row extends Plain {}',
    "import { Plain as Kept } from '@oaknational/foundations-parts/kinds/index.js'; export class Row extends Kept {}",
    'export class Late extends Error { size(): number { return 1; } }',
    'export class Late extends Error { clear(): void {} }',
    'export class Late extends Error { readonly size = half(1); }',
    'export class Late extends Error { static { half(1); } }',
    'export class Late extends Error { constructor(message: string) { super(message); half(1); } }',
    'abstract class Own extends Error { readonly at = 1; } export class Late extends Own { constructor() { super(super.at); } }',
    'abstract class Own extends Error { readonly at = 1; } export class Late extends Own { constructor() { super(this.at); } }',
    "export class Late extends Error { at = 0; constructor(at: number) { super(); this['at'] = at; } }",
    'export class Late extends Error { at = 0; constructor(at: number) { super(); this.at += at; } }',
    "export class Late extends Error { readonly ['at'] = 1; }",
    'export class Late extends Error { readonly row!: number[]; }',
    'export class Late extends Error { declare readonly row: number[]; }',
    'export class Late extends Error { constructor(readonly at: number) { super(); } }',
    'export class Late extends Error { at = 0; constructor(at: number) { super(); this.at = at + 1; } }',
  ])('is refused: %s', isRefused);
});

describe('the whole form of an element', () => {
  it.each([
    [
      'the places of a tree',
      `/** Largest index of a row. */
      export const MAX_TREE_INDEX = 4_294_967_294;
      export function parentOf(index: number): number { return (index - 1) >>> 1; }
      export function leftChildOf(index: number): number { return 2 * index + 1; }
      export function firstLeafOf(length: number): number { return length >>> 1; }`,
    ],
    [
      'a test of a number with a place in an order',
      `export function isNumberInOrder(value: unknown): value is number {
        return typeof value === 'number' && !Number.isNaN(value);
      }`,
    ],
    [
      'a test of an array',
      `export function isArrayOfAny(value: unknown): value is readonly unknown[] {
        return Array.isArray(value);
      }`,
    ],
    [
      'the two arms of an answer, and how each is made',
      `export interface Ok<T> { readonly ok: true; readonly value: T }
      export interface Err<E extends Error> { readonly ok: false; readonly error: E }
      export type Result<T, E extends Error> = Ok<T> | Err<E>;
      export function ok<T>(value: T): Ok<T> { return { ok: true, value }; }
      export function err<E extends Error>(error: E): Err<E> { return { ok: false, error }; }`,
    ],
    [
      'an error that holds its cause',
      `export abstract class OutsideError<C extends Error | undefined = undefined> extends Error {
        readonly cure = 'outside';
        abstract override readonly name: string;
        declare readonly cause: C;
        constructor(message: string, cause: C) {
          super(message, cause === undefined ? undefined : { cause });
        }
      }`,
    ],
    [
      'a walk up a row',
      `export function siftUp(row: number[], item: number, from: number): void {
        let hole = from;
        while (hole > 0) {
          const parent = half(hole - 1);
          const above = row[parent];
          if (above === undefined || item >= above) { break; }
          row[hole] = above;
          hole = parent;
        }
        row[hole] = item;
      }`,
    ],
  ])('passes: %s', (_, code) => {
    passes(code);
  });
});

describe('a class whose base has no name', () => {
  it('is judged, and ends no lint', () => {
    const made =
      'interface Coded { readonly code: string } export function f(): void {}\ndeclare const Made: new () => Error & Coded;\nexport class First extends Made {}';

    expect(strictSubsetReports(`${made}\nexport class Second extends First {}`)).toStrictEqual(
      [3, 4, 5].map((line) => ({ ...NOT_ON_THE_LIST, line })),
    );
  });
});

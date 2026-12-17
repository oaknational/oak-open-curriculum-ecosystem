import { describe, expect, it } from 'vitest';

import {
  lintOfAStep,
  NOT_ON_THE_LIST,
  strictSubsetReports,
} from '../test-support/strict-subset-lint.js';

/**
 * The sealed class, below the top layer: one that extends nothing, holds its
 * state in private fields, and offers functions over it. A private field is
 * read on an object its class made, or the read throws, so most of what is
 * refused here is a way for a method to meet another object.
 */

function passes(code: string): void {
  expect(strictSubsetReports(code)).toStrictEqual([]);
}

function isRefused(code: string): void {
  expect(strictSubsetReports(code)).toStrictEqual([NOT_ON_THE_LIST]);
}

const STATE = 'readonly #row: number[]; constructor(row: number[]) { this.#row = row; }';

/** A class of one row, with `members` after its constructor. */
function classWith(members: string): string {
  return `export class Row { ${STATE} ${members} }`;
}

describe('a sealed class', () => {
  it.each([
    classWith(''),
    classWith('first(): number | undefined { return this.#row[0]; }'),
    classWith('size(): number { return this.#row.length; }'),
    classWith('add(item: number): void { this.#row.push(item); }'),
    classWith('set(place: number, item: number): void { this.#row[place] = item; }'),
    classWith('raise(place: number): void { this.#row[place] = half(place); }'),
    'export class Kept { readonly #answer: Answer; constructor(answer: Answer) { this.#answer = answer; } value(): number { return this.#answer.value; } }',
    'export class Kept<T> { readonly #item: T; readonly #limit = 4; constructor(item: T) { this.#item = item; } item(): T { return this.#item; } limit(): number { return this.#limit; } }',
    'interface Measured { readonly size: () => number } export class Kept implements Measured { readonly #size: number; constructor(size: number) { this.#size = size; } size(): number { return this.#size; } }',
  ])('passes: %s', passes);

  it.each([
    'export class Kept { readonly size = 1; }',
    'export class Kept { static #size = 1; }',
    'export class Kept { #size = half(1); }',
    'export class Kept { #row = [1]; }',
    'export class Kept { accessor #size = 1; }',
    "export class Kept { readonly ['size'] = 1; }",
    'export class Kept { static { half(1); } }',
    'export abstract class Kept { readonly #size = 1; size(): number { return this.#size; } }',
    'export declare class Kept { readonly #size: number; }',
    'export class Late extends Error { readonly #at = 1; }',
    classWith('get size(): number { return this.#row.length; }'),
    classWith('set size(size: number) { this.#row[0] = size; }'),
    classWith('static size(): number { return 1; }'),
    classWith("['size'](): number { return 1; }"),
    classWith('async size(): Promise<void> {}'),
    classWith('*size(): unknown {}'),
    classWith('size(): number; size(): number { return 1; }'),
    classWith('size(): number { return 1; } twice(): number { return half(...[this.size()]); }'),
  ])('holds private fields, and methods that are plain functions, alone: %s', isRefused);
});

describe('a private field is read on this object alone', () => {
  it.each([
    classWith('same(other: Row): boolean { return other.#row === this.#row; }'),
    classWith('has(other: Answer): boolean { return #row in other; }'),
    classWith('self(): Row { return this; }'),
    classWith('size(): number { const self = this; return 1; }'),
    classWith('size(): number { return half(this); }'),
    classWith("size(): unknown { return this['size']; }"),
    classWith('size(): () => number { return () => this.#row.length; }'),
    classWith('size(): unknown { function inner(): unknown { return this; } return inner; }'),
  ])('is refused: %s', isRefused);
});

describe('a method is called on its object, and is no value', () => {
  it.each([
    classWith(
      '#first(): number | undefined { return this.#row[0]; } first(): unknown { return this.#first; }',
    ),
    classWith(
      '#first(): number | undefined { return this.#row[0]; } first(): unknown { const first = this.#first; return first; }',
    ),
    classWith('size(): number { return 1; } give(): unknown { return this.size; }'),
    'export function f(box: Box): unknown { return box.size; }',
    'export function f(box: Box): number { const { size } = box; return 1; }',
    "export function f(box: Box): unknown { return box['size']; }",
    'export function f(box: Box, run: (size: () => number) => number): number { return run(box.size); }',
    'export function f(box: Box | Crate): unknown { return box.size; }',
    'export function f(sized: Sized): unknown { return sized.size; }',
    'interface Maybe { readonly size: (() => number) | undefined } export function f(maybe: Maybe): unknown { return maybe.size; }',
    'export function f(box: Box): number { return box.size(); }',
    'export class Kept { readonly #less: (a: number) => boolean; constructor(less: (a: number) => boolean) { this.#less = less; } isLess(a: number): boolean { return this.#less(a); } }',
  ])('is refused: %s', isRefused);
});

/** A keyed heap's order, its private methods above the methods that call them. */
const RANKED = {
  state: 'readonly #keys: number[]; constructor(keys: number[]) { this.#keys = keys; }',
  swap: '#swap(one: number, two: number): void { const kept = this.#keys[one]; const other = this.#keys[two]; if (kept !== undefined && other !== undefined) { this.#keys[one] = other; this.#keys[two] = kept; } }',
  below:
    '#isBelow(place: number, above: number): boolean { const key = this.#keys[place]; const aboveKey = this.#keys[above]; return key !== undefined && aboveKey !== undefined && key < aboveKey; }',
  up: '#up(from: number): void { let place = from; let above = half(place - 1); while (place > 0 && this.#isBelow(place, above)) { this.#swap(place, above); place = above; above = half(place - 1); } }',
  add: 'add(key: number): void { this.#keys.push(key); this.#up(this.#keys.length - 1); }',
  reads:
    'first(): number | undefined { return this.#keys[0]; } size(): number { return this.#keys.length; }',
};

describe('a call of a method ends', () => {
  it('passes where a method calls one declared above it', () => {
    passes(
      classWith(
        '#put(item: number): void { this.#row[0] = item; } #set(item: number): void { this.#put(item); } set(item: number): void { this.#set(half(item)); }',
      ),
    );
  });

  it('passes a keyed order whose private methods stand above their callers', () => {
    const { state, swap, below, up, add, reads } = RANKED;
    const code = `export class Ranked { ${[state, swap, below, up, add, reads].join(' ')} }`;
    const others = lintOfAStep(code).filter(
      ({ ruleId }) => ruleId !== '@typescript-eslint/no-unused-vars',
    );

    passes(code);
    expect(others).toStrictEqual([]);
  });

  it('refuses the same order with a private method below its caller', () => {
    const { state, swap, below, up, add, reads } = RANKED;

    isRefused(`export class Ranked { ${[state, swap, below, add, up, reads].join(' ')} }`);
  });

  it.each([
    classWith('#down(item: number): void { this.#down(item); }'),
    classWith(
      'set(item: number): void { this.#put(item); } #put(item: number): void { this.#row[0] = item; }',
    ),
    classWith('size(): number { return 1; } twice(): number { return this.size(); }'),
    'export class Link { readonly #next: Link | undefined; constructor(next: Link | undefined) { this.#next = next; } depth(): number { return this.#next === undefined ? 0 : this.#next.depth(); } }',
    'export function depthOf(link: Link): number { return link.depth(); } export class Link { readonly #next: Link; constructor(next: Link) { this.#next = next; } depth(): number { return depthOf(this.#next); } }',
  ])('is refused otherwise: %s', isRefused);
});

describe('an object is whole before anything else sees it', () => {
  it.each([
    'export class Kept { readonly #row: number[]; constructor(row: number[]) { half(1); this.#row = row; } }',
    'export class Kept { readonly #row: number[]; #put(): void {} constructor(row: number[]) { this.#put(); this.#row = row; } }',
    'export class Kept { readonly #row: number[]; constructor(row: number[], see: (kept: Kept) => void) { see(this); this.#row = row; } }',
    'export class Kept { readonly #row: number[] | undefined; constructor(row: number[]) { if (LAST > 1) { this.#row = row; } } }',
    'export class Kept { readonly #row: number[]; constructor(row: number[]) { this.#row = [1]; } }',
    'export class Kept { readonly #size: number; constructor(size: number) { this.#size = size; return; } }',
    'export class Kept { #row!: number[]; first(): number | undefined { return this.#row[0]; } }',
    'export class Kept { #size = 1; constructor(size: number) { this.#size += size; } }',
    classWith('set(row: number[]): void { this.#row = row; }'),
    classWith('size(): number { return 1; } put(size: number): void { this.size = size; }'),
  ])('is refused: %s', isRefused);
});

describe('a method tests what a value is as a function does', () => {
  it('passes a test of a parameter declared unknown', () => {
    passes(classWith("is(value: unknown): boolean { return typeof value === 'number'; }"));
  });

  it('refuses a call of a method that makes one', () => {
    expect(
      strictSubsetReports(
        classWith(
          "#is(value: unknown): boolean { return typeof value === 'number'; } is(item: number): boolean { return this.#is(item); }",
        ),
      ),
    ).toStrictEqual([{ line: 2, section: 'validation-runs-in-a-public-face' }]);
  });
});

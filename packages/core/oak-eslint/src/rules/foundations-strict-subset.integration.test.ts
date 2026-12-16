import { describe, expect, it } from 'vitest';

import {
  lintOfAStep,
  NOT_ON_THE_LIST,
  strictSubsetReports,
} from '../test-support/strict-subset-lint.js';

/**
 * The one list of constructs an element below the top layer is written in: each
 * passes under its condition, and beside it stands the twin that does not meet
 * it. Every text is linted through the whole configuration, with its types.
 */

const passes = (code: string): void => {
  expect(strictSubsetReports(code)).toStrictEqual([]);
};

const isRefused = (code: string): void => {
  expect(strictSubsetReports(code)).toStrictEqual([NOT_ON_THE_LIST]);
};

/** A function of one row and two numbers, with a body. */
const inF = (body: string): string =>
  `export function f(row: number[], a: number, b: number): unknown { ${body} }`;

describe('functions and statements', () => {
  it.each([
    'export function f(): void {}',
    inF('if (a > b) { return a; } return a < b ? a : b;'),
    inF('let at = a; while (at > 0) { at -= 1; if (at === b) { break; } } return at;'),
    inF('for (let at = a, to = b; at < to; at += 1, to -= 1) { row[at] = to; } return row;'),
  ])('pass: %s', passes);

  it.each([
    inF('function g(): void {} return g;'),
    inF('return () => a;'),
    inF('return function g() { return a; };'),
    inF('class Late extends Error {} return Late;'),
    'export async function f(): Promise<void> {}',
    'export const f = (): number => 1;',
    'export function* f(): unknown { yield 1; }',
    'export function* f(): unknown {}',
    'export declare function f(): void;',
    inF('switch (a) { case 1: { return b; } default: { return a; } }'),
    inF('try { return a; } catch { return b; }'),
    inF('do { row.pop(); } while (a > b); return a;'),
    inF('while (a > b) { continue; } return a;'),
    inF('for (const key in row) { return key; } return a;'),
    inF('outer: while (a > b) { break outer; } return a;'),
    inF('return (a, b);'),
    inF('for (let at = a; (at > b, at > 0); at -= 1) { row.pop(); } return a;'),
    'export function f(a = 1): number { return a; }',
    'export function f({ ok }: Answer): boolean { return ok; }',
    inF('const [first] = row; return first;'),
    inF('let kept!: number[]; if (a > b) { kept = row; } return kept[0];'),
    inF('var at = a; return at;'),
    inF('return this;'),
  ])('are refused: %s', isRefused);
});

describe('values', () => {
  it.each([
    inF("return a > b ? 'a' : 1.5;"),
    inF('return a > b ? null : undefined;'),
    inF('return a > b;'),
    inF('return { ok: true, value: a };'),
    inF('return { a };'),
    inF('return [a, b, 1];'),
    inF('return -a;'),
    inF('return { ok: true } satisfies { ok: boolean };'),
    inF("return 'a' as const;"),
  ])('pass: %s', passes);

  it.each([
    inF('return `a`;'),
    inF('return /a/u;'),
    inF('return 1n;'),
    inF('return { ...row };'),
    inF('return [...row];'),
    inF('return [a, , b];'),
    inF('return { [a]: b };'),
    inF('return { f() { return a; } };'),
    inF('return row as unknown;'),
    inF('return row[0]!;'),
  ])('are refused: %s', isRefused);
});

describe('assignment', () => {
  it.each([
    inF('let at = a; at = b; at += a; at -= b; return at;'),
    inF('a = b; return a;'),
    inF('row[a] = b; if (row[0] !== undefined) { row[0] += a; row[0] -= b; } return row;'),
  ])('passes: %s', passes);

  it.each([
    inF('a *= b; return a;'),
    inF('a++; return a;'),
    'export function shrink(row: number[]): void { row.length = -1; }',
    "export function shrink(row: number[]): void { row['length'] = -1; }",
    'export function f(it: { a: number }): void { it.a = 1; }',
    'interface Box { size: number } export function f(this: Box, size: number): void { this.size = size; }',
    inF('[a, b] = [b, a]; return a;'),
    inF('row[0] += a; return row;'),
    "export function f(a: string): string { a += 'b'; return a; }",
    inF('const at = a; at = b; return at;'),
  ])('is refused: %s', isRefused);
});

describe('operators', () => {
  it.each('+ - * / % >>> >> << & | ^ < <= > >= === !== && ||'.split(' '))(
    'pass over numbers: %s',
    (operator) => {
      passes(inF(`return a ${operator} b;`));
    },
  );

  it('pass over values of any type, to compare or to choose', () => {
    passes('export function f<T>(a: T, b: T, c: boolean): boolean { return !c && a !== b; }');
  });

  it.each([
    "export function f(a: string): string { return a + 'b'; }",
    "export function f(a: string): boolean { return a < 'b'; }",
    'export function divide(a: bigint, b: bigint): bigint { return a / b; }',
    'export function before<T>(a: T, b: T): boolean { return a < b; }',
    "export function join<T>(item: T): string { return '' + item; }",
    inF('return a ** b;'),
    inF('return a == b;'),
    inF('return row[a] ?? b;'),
    inF('return a in row;'),
    inF('return row instanceof Plain;'),
    'export function drop(row: number[]): boolean { return delete row[0]; }',
    inF('return void a;'),
    inF('return ~a;'),
    'export function f(a: bigint): bigint { return -a; }',
  ])('are refused: %s', isRefused);
});

describe('a row', () => {
  it.each([
    inF('row.push(a); row.pop(); return row.length;'),
    inF('return row[a];'),
    'export function f(row: readonly string[]): number { return row.length; }',
    inF('return row[row.length - 1];'),
    inF(
      'const made = [a, b]; let sum = 0; for (let at = 0; at < made.length; at += 1) { if (made[at] === a) { sum += 1; } } return sum;',
    ),
  ])('passes: %s', passes);

  it.each([
    'export function f(row: string): number { return row.length; }',
    'export function f(row: string): unknown { return row[0]; }',
    'export function f(pile: Pile): number { return pile.push(1); }',
    "export function f(row: number[]): unknown { return row['pop']; }",
    inF('return row.pop;'),
    inF('return row.map(half);'),
    inF('row.push(...row); return a;'),
  ])('is refused: %s', isRefused);
});

describe('a tuple', () => {
  it.each([
    'export function f(pair: readonly [number, Answer]): number { return pair[0]; }',
    'type Stretch = readonly [from: number, to: number]; export function f(stretch: Stretch): number { return stretch[1]; }',
    'export function f(pair: [number, number?]): unknown { return pair[1]; }',
    'const THIRD = 2; export function f(triple: readonly [number, number, Answer]): Answer { return triple[THIRD]; }',
  ])('is read at a place it has: %s', passes);

  it.each([
    'export function f(pair: readonly [number, number]): unknown { return pair[2]; }',
    'const THIRD = 2; export function f(pair: readonly [number, number]): unknown { return pair[THIRD]; }',
    'export function f(pair: readonly [number, ...number[]]): unknown { return pair[1]; }',
    'export function f(pair: readonly [number, number], at: 0 | 1): number { return pair[at]; }',
    "export function f(pair: readonly [number, number]): unknown { return pair['0']; }",
    'export function f(pair: readonly [number, number]): number { return pair.length; }',
    'export function f(pair: [number, number]): void { pair[0] = 1; }',
  ])('is refused otherwise: %s', isRefused);
});

describe('a read of a named property', () => {
  it.each([
    'export function f(answer: Answer): boolean { return answer.ok; }',
    'interface Other { readonly ok: boolean } export function f(answer: Answer | Other): boolean { return answer.ok; }',
    'type Kept = { readonly ok: boolean }; export function f(kept: Kept): boolean { return kept.ok; }',
    'type Kept = { readonly ok: true; readonly size: number } | { readonly ok: false }; export function f(kept: Kept): number { return kept.ok ? kept.size : 0; }',
    'export function lengthOf(thing: { readonly length: number }): number { return thing.length; }',
    'export function f<T extends Answer>(answer: T): boolean { return answer.ok; }',
    'export function f(answer: Answer | { ok: boolean }): boolean { return answer.ok; }',
    'type Anon = { readonly ok: true; readonly size: number } | { readonly ok: false }; export function f(kept: Anon | undefined): number { if (kept === undefined) { return 0; } return kept.ok ? kept.size : 1; }',
    'type Anon = { readonly ok: true; readonly size: number } | { readonly ok: false }; export function f(row: readonly Anon[]): number { const kept = row[0]; if (kept === undefined) { return 0; } return kept.ok ? kept.size : 1; }',
    'export function f(answer: Readonly<Answer>): number { return answer.value; }',
    'interface Holder { readonly answer: Answer } export function f(it: Holder): boolean { return it.answer.ok; }',
    'export function f(answer: Answer | undefined): boolean { return answer !== undefined && answer.ok; }',
    'export function f(size: number | undefined): number { return size === undefined ? 0 : size; }',
    'interface Row { readonly length: number } export function lengthOf(row: Row): number { return row.length; }',
  ])('passes: %s', passes);

  it.each([
    'export function f(error: Error): string { return error.message; }',
    'type Failure = Error; export function f(error: Failure): string { return error.message; }',
    'type Bag = ReadonlyMap<string, number>; export function f(bag: Bag): number { return bag.size; }',
    'interface Bag extends ReadonlyMap<string, number> { readonly more: number } export function f(bag: Bag): number { return bag.size; }',
    'interface Named { readonly name: string } export function f(named: Named | Error): string { return named.name; }',
    'export function f(options: ErrorOptions): unknown { return options.cause; }',
    'export function f(answer?: Answer): unknown { return answer?.ok; }',
    "export function f(answer: Answer): unknown { return answer['ok']; }",
    "export function f(answer: Answer, key: 'ok'): unknown { return answer[key]; }",
  ])('is refused: %s', isRefused);
});

describe('a call', () => {
  it.each([
    inF('return half(a);'),
    'function same<T>(a: T): T { return a; } export function f(a: number): number { return same<number>(a); }',
    'function g(a: number): number { return a; } export function f(a: number): number { return g(a); }',
    'export function callIt(f: () => number): number { return f(); }',
    'function step(size: number): number { return size; } export function walk(size: number): number { return apply(step, size); }',
    'export { walk }; function walk(size: number): number { return size; }',
    'export function walk(size: number): { walk: number } { return { walk: size }; }',
    'export function f(item: number): boolean { return ask(isOrderable, item); }',
    'export function f(item: number): number { return give(half, item); }',
    'export function f<T>(Made: new () => T): T { return new Made(); }',
    'export function f(items: Iterable<number>): number { let last = 0; for (const item of items) { last = item; } return last; }',
    'export function f<A extends unknown[], T>(g: (...a: A) => T, ...a: A): T { return g(...a); }',
    'export function f<A extends unknown[], T>(Made: new (...a: A) => T, ...a: A): T { return new Made(...a); }',
  ])('passes: %s', passes);

  it.each([
    'export function ping(n: number): number { return pong(n); } function pong(n: number): number { return n; }',
    'export function f(n: number): number { return f(n); }',
    'export function walk(size: number): number { return apply(walk, size); }',
    'export function walk(size: number): number { const again = walk; return size; }',
    'export function walk(size: number): number { return apply(step, size); } function step(size: number): number { return size; }',
    inF('const g = half; return g(a);'),
    inF('return new Plain();'),
    inF('for (const item of [a, b]) { return item; } return a;'),
    'export function f(...row: number[]): number { return half(...row); }',
    inF('return half?.(a);'),
    'export function f(g: (...a: number[]) => number, row: number[]): number { return g(...row); }',
    'export function f(row: number[], items: Iterable<number>): void { for (row.length of items) { row.pop(); } }',
    inF('const kept = Object.freeze({ ok: true }); return kept;'),
    inF('return Object.freeze({ ok: true });'),
    inF('return { kept: Object.freeze({ ok: true }) };'),
  ])('is refused: %s', isRefused);
});

describe('a read that is refused', () => {
  it('says that the property is declared elsewhere', () => {
    const [report] = lintOfAStep(
      'export function f(row: string): number { return row.length; }',
    ).filter(({ ruleId }) => ruleId === '@oaknational/foundations-strict-subset');

    expect(report?.message).toContain('a read of a property the foundations do not declare');
  });
});

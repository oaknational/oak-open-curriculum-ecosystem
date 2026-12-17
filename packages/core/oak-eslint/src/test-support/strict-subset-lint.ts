/**
 * Lints a text as an element of the layer `steps`, below what it imports from an
 * element of the layer beneath, for the cases of the strict subset.
 */
import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { elementAt, typedLint } from './typed-lint.js';

const FILE = elementAt('steps', 'an-element');

/** What a case can name: functions, constants, a class and types of another file. */
const NEIGHBOUR = `
  export const LAST = 9;
  export const LARGE = 9n;
  export interface Answer { readonly ok: boolean; readonly value: number }
  export interface Pile { push(item: number): number }
  export class Plain {}
  export interface Sized { readonly size: () => number }
  export class Box { size(): number { return 1; } }
  export class Crate { size(): number { return 2; } }
  export abstract class Base extends Error { abstract readonly kind: string }
  export function half(size: number): number { return size >>> 1; }
  export function anyOf(...values: unknown[]): boolean { return values.length > 0; }
  export function sizeOf(value: string): number;
  export function sizeOf(value: number, more: number): number;
  export function sizeOf(value: unknown): number { return value === 1 ? 1 : 2; }
  export function apply(run: (size: number) => number, size: number): number { return run(size); }
  export function ask(test: (value: unknown) => boolean, item: number): boolean { return test(item); }
  export function give<A extends unknown[], T>(make: (...given: A) => T, ...given: A): T { return make(...given); }
  export function isOrderable(value: unknown): value is number { return typeof value === 'number'; }
`;

const IMPORTS =
  "import { anyOf, apply, ask, Base, give, half, isOrderable, LARGE, LAST, Plain, sizeOf, type Answer, type Box, type Crate, type Pile, type Sized } from '@oaknational/foundations-parts/kinds/index.js';";

/** What a report on the text's first line is, where the list does not name a construct. */
export const NOT_ON_THE_LIST = { line: 2, section: 'no-exception-inside' };

/** Rules of the shared configuration that ask for a construct the list does not name. */
const ASKS_FOR_ANOTHER: ReadonlySet<string | null> = new Set([
  '@typescript-eslint/prefer-for-of',
  '@typescript-eslint/prefer-nullish-coalescing',
  '@typescript-eslint/prefer-optional-chain',
  'unicorn/prefer-at',
]);

/** The whole lint of a text, whose first line is the file's second. */
export function lintOfAStep(code: string): ReturnType<typeof typedLint> {
  return typedLint({
    config: foundationsBlocks('steps'),
    files: { [elementAt('parts', 'kinds')]: NEIGHBOUR, [FILE]: `${IMPORTS}\n${code}` },
    lint: FILE,
  });
}

/**
 * What the strict subset reports in a text, whose first line is the file's second.
 * It throws where another rule asks for a construct off the list, since no text
 * could then satisfy both.
 */
export function strictSubsetReports(code: string): ReturnType<typeof reportsOf> {
  const messages = lintOfAStep(code);
  const other = messages.find(({ fatal, ruleId }) => fatal ?? ASKS_FOR_ANOTHER.has(ruleId));
  if (other) {
    throw new Error(other.message);
  }
  return reportsOf('foundations-strict-subset', messages);
}

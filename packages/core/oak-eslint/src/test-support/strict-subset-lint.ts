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
  export abstract class Base extends Error { abstract readonly kind: string }
  export function half(size: number): number { return size >>> 1; }
  export function isOrderable(value: unknown): value is number { return typeof value === 'number'; }
`;

const IMPORTS =
  "import { Base, half, isOrderable, LARGE, LAST, Plain, type Answer, type Pile } from '@oaknational/foundations-parts/kinds/index.js';";

/** What a report on the text's first line is, where the list does not name a construct. */
export const NOT_ON_THE_LIST = { line: 2, section: 'no-exception-inside' };

/** Rules of the shared configuration that ask for a construct the list does not name. */
const ASKS_FOR_ANOTHER: ReadonlySet<string | null> = new Set([
  '@typescript-eslint/prefer-for-of',
  '@typescript-eslint/prefer-nullish-coalescing',
  '@typescript-eslint/prefer-optional-chain',
  'unicorn/prefer-at',
]);

/**
 * What the strict subset reports in a text, whose first line is the file's second.
 * It throws where another rule asks for a construct off the list, since no text
 * could then satisfy both.
 */
export function strictSubsetReports(code: string): ReturnType<typeof reportsOf> {
  const messages = typedLint({
    config: foundationsBlocks('steps'),
    files: { [elementAt('parts', 'kinds')]: NEIGHBOUR, [FILE]: `${IMPORTS}\n${code}` },
    lint: FILE,
  });
  const other = messages.find(({ fatal, ruleId }) => fatal ?? ASKS_FOR_ANOTHER.has(ruleId));
  if (other) {
    throw new Error(other.message);
  }
  return reportsOf('foundations-strict-subset', messages);
}

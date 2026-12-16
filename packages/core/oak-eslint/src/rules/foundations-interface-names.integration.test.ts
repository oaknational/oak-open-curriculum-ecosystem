import * as parser from '@typescript-eslint/parser';
import { describe, expect, it } from 'vitest';

import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';
import { oakPlugin } from '../plugin.js';

/** How many names an interface offers: the count, and where the foundations limit it. */

const MANY = { line: 1, section: 'an-interface-with-many-names' };

const LIMIT_OF_THREE = [
  {
    files: ['**/*.ts'],
    languageOptions: { parser },
    plugins: { '@oaknational': oakPlugin },
    rules: { '@oaknational/foundations-interface-names': ['error', { limit: 3 }] },
  },
] satisfies Parameters<typeof lintFixture>[0];

function reports(config: Parameters<typeof lintFixture>[0], code: string, file: string) {
  return reportsOf('foundations-interface-names', lintFixture(config, code, file).messages);
}

describe('foundations-interface-names, with a limit of three', () => {
  it.each([
    'export const a = 1; export const b = 2; export function c() {} export class D {}',
    'const a = 1; export { a, a as b, a as c, a as d };',
    "export { a, b, c, d } from './part.js';",
    'export const { a, b: [b], ...c } = one, d = 1;',
    'export type A = 1; export interface B {} export type C = 1; export enum D {}',
    "export const a = 1; export type B = 1; export type { C } from './part.js'; export { d } from './part.js';",
    'export const a = 1, b = 2, c = 3; export default a;',
    "export const a = 1, b = 2, c = 3; export * as d from './part.js';",
    "const a = 1; export { a, a as b, a as c, a as 'd e' };",
  ])('refuses four names: %s', (code) => {
    expect(reports(LIMIT_OF_THREE, code, 'index.ts')).toStrictEqual([MANY]);
  });

  it.each([
    'export const a = 1; export const b = 2; export function c(x: number) { return x; }',
    'const a = 1, d = 2; run(d); export { a, a as b, a as c };',
    "export { a, b, c } from './part.js';",
    'export const { a, b: [b], ...c } = one;',
    'export type A = 1; export interface B {} export type C = 1;',
    'export const a = 1, b = 2; export default a;',
    'export function a(x: 1): 1; export function a(x: 2): 2; export function a(x: 3): 3; export function a(x: number) { return x; }',
    'export const A = 1; export type A = 1; export const B = 1; export type B = 1;',
  ])('passes three at most: %s', (code) => {
    expect(lintFixture(LIMIT_OF_THREE, code, 'index.ts').messages).toStrictEqual([]);
  });
});

function namesOffered(count: number): string {
  return Array.from({ length: count }, (_, index) => `export type Name${index} = 1;`).join(' ');
}

describe('foundations-interface-names, in the foundations', () => {
  it.each([
    ['parts', 'a/index.ts'],
    ['top', 'heap/number-heap/index.ts'],
    ['test-support', 'seeded/index.ts'],
    ['proofs', 'timing/index.ts'],
  ])('holds an interface to ten names: %s, %s', (folder, file) => {
    expect(reports(foundationsBlocks(folder), namesOffered(11), file)).toStrictEqual([MANY]);
    expect(reports(foundationsBlocks(folder), namesOffered(10), file)).toStrictEqual([]);
  });

  it('counts no name of an export of everything, which the configuration refuses', () => {
    const { ruleIds } = lintFixture(
      foundationsBlocks('parts'),
      "export * from './part.js';",
      'a/index.ts',
    );
    expect(ruleIds).toStrictEqual(['no-restricted-syntax']);
  });

  it('says nothing of a file that is no interface', () => {
    const file = 'heap/number-heap/parts.ts';
    expect(reports(foundationsBlocks('top'), namesOffered(11), file)).toStrictEqual([]);
  });
});

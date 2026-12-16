import { describe, expect, it } from 'vitest';

import { foundationsBlocks } from './test-helpers/foundations-fixture.js';
import { lintFixture } from './test-helpers/lint-fixture.js';

/**
 * The rules of clarity, each through the whole configuration of the Capability
 * Foundations: one text the rule refuses, and one beside it that it lets pass.
 */

const SOURCE_FILE = 'some-element/index.ts';
const CONFIG = foundationsBlocks('parts');

function rulesBroken(code: string, filename: string): readonly string[] {
  return lintFixture(CONFIG, code, filename).ruleIds;
}

const NESTING_CASES = [
  {
    rule: 'max-nested-callbacks',
    refused: 'run(() => run(() => run(() => stop())));',
    accepted: 'run(() => run(() => stop()));',
  },
  {
    rule: 'no-nested-ternary',
    refused: 'export const size = low ? 0 : high ? 1 : middle;',
    accepted: 'export const size = low ? 0 : middle;',
  },
  {
    rule: 'sonarjs/nested-control-flow',
    refused: 'if (first) { while (second) { if (third) { stop(); } } }',
    accepted: 'if (first) { while (second) { stop(); } }',
  },
  {
    rule: 'sonarjs/elseif-without-else',
    refused: 'if (first) { run(); } else if (second) { stop(); }',
    accepted: 'if (first) { run(); } else if (second) { stop(); } else { wait(); }',
  },
  {
    rule: 'no-else-return',
    refused:
      'export function pick(flag: boolean): number { if (flag) { return 1; } else { return 0; } }',
    accepted: 'export function pick(flag: boolean): number { if (flag) { return 1; } return 0; }',
  },
  {
    rule: 'no-lonely-if',
    refused: 'if (first) { run(); } else { if (second) { stop(); } }',
    accepted: 'if (first) { run(); } else { stop(); }',
  },
  {
    rule: 'unicorn/no-negated-condition',
    refused: 'if (!first) { run(); } else { stop(); }',
    accepted: 'if (first) { run(); } else { stop(); }',
  },
  {
    rule: 'default-case-last',
    refused: 'switch (kind) { default: { run(); break; } case 1: { stop(); break; } }',
    accepted: 'switch (kind) { case 1: { stop(); break; } default: { run(); } }',
  },
  {
    rule: 'unicorn/switch-case-braces',
    refused: 'switch (kind) { case 1: stop(); break; default: { run(); } }',
    accepted: 'switch (kind) { case 1: { stop(); break; } default: { run(); } }',
  },
] as const;

const CONTRACT_CASES = [
  {
    rule: 'sonarjs/max-union-size',
    refused: 'export function take(value: First | Second | Third | Fourth): void { run(value); }',
    accepted: 'export function take(value: First | Second | Third): void { run(value); }',
  },
  {
    rule: '@typescript-eslint/explicit-function-return-type',
    refused: 'function zero() { return 0; }',
    accepted: 'function zero(): number { return 0; }',
  },
  {
    rule: '@typescript-eslint/explicit-member-accessibility',
    refused: 'export class Row { public size = 0; }',
    accepted: 'export class Row { size = 0; }',
  },
  {
    rule: '@typescript-eslint/method-signature-style',
    refused: 'export interface Row { size(): number; }',
    accepted: 'export interface Row { readonly size: () => number; }',
  },
] as const;

const NAME_CASES = [
  {
    rule: '@typescript-eslint/naming-convention',
    refused: 'export const Added = 1;',
    accepted: 'export const ADDED = 1;',
  },
  {
    rule: '@typescript-eslint/naming-convention',
    refused: 'export const _added = 1;',
    accepted: 'export const added = 1;',
  },
  {
    rule: '@typescript-eslint/naming-convention',
    refused: 'export function make(wrapper_class: Maker): void { run(wrapper_class); }',
    accepted: 'export function make(Wrapper: Maker): void { run(Wrapper); }',
  },
  {
    rule: '@typescript-eslint/no-shadow',
    refused: 'const size = 1; export function grow(size: number): number { return size; }',
    accepted: 'const size = 1; export function grow(by: number): number { return size + by; }',
  },
  {
    rule: 'id-length',
    refused: 'export function same(x: number): number { return x; }',
    accepted: 'export function same(fn: number): number { return fn; }',
  },
] as const;

const ONE_WAY_CASES = [
  {
    rule: 'func-style',
    refused: 'export const zero = function (): number { return 0; };',
    accepted: 'export function zero(): number { return 0; }',
  },
  {
    rule: 'no-implicit-coercion',
    refused: 'export const text = !!value;',
    accepted: 'export const text = Boolean(value);',
  },
  {
    rule: 'no-param-reassign',
    refused: 'export function grow(size: number): number { size = size + 1; return size; }',
    accepted: 'export function grow(size: number): number { return size + 1; }',
  },
  {
    rule: 'prefer-template',
    refused: "export const text = 'a row of ' + size;",
    accepted: 'export const text = `a row of ${size}`;',
  },
  {
    rule: 'sonarjs/no-duplicate-string',
    refused: "run('one long text'); run('one long text'); run('one long text');",
    accepted: "run('one long text'); run('one long text');",
  },
  {
    rule: 'sonarjs/prefer-immediate-return',
    refused: 'export function zero(): number { const size = make(); return size; }',
    accepted: 'export function zero(): number { return make(); }',
  },
  {
    rule: 'unicorn/explicit-length-check',
    refused: 'if (row.length) { run(); }',
    accepted: 'if (row.length > 0) { run(); }',
  },
  {
    rule: 'unicorn/no-array-callback-reference',
    refused: 'export const sizes = rows.map(measure);',
    accepted: 'export const sizes = rows.map((row) => measure(row));',
  },
  {
    rule: 'unicorn/no-static-only-class',
    refused: 'export class Row { static size = 0; }',
    accepted: 'export class Row { size = 0; }',
  },
  {
    rule: 'unicorn/no-unreadable-array-destructuring',
    refused: 'const [, , third] = row; run(third);',
    accepted: 'const [first] = row; run(first);',
  },
  {
    rule: 'unicorn/no-unreadable-iife',
    refused: 'export const size = ((row) => (row ? 1 : 0))(given);',
    accepted: 'export const size = given ? 1 : 0;',
  },
] as const;

describe.each([...NESTING_CASES, ...CONTRACT_CASES, ...NAME_CASES, ...ONE_WAY_CASES])(
  '$rule',
  ({ rule, refused, accepted }) => {
    it(`refuses: ${refused}`, () => {
      expect(rulesBroken(refused, SOURCE_FILE)).toContain(rule);
    });

    it(`accepts: ${accepted}`, () => {
      expect(rulesBroken(accepted, SOURCE_FILE)).not.toContain(rule);
    });
  },
);

describe('unicorn/filename-case', () => {
  it('refuses a file whose name is not in kebab case', () => {
    expect(rulesBroken('export {};', 'some-element/treeWalk.ts')).toContain(
      'unicorn/filename-case',
    );
  });

  it('accepts a file whose name is in kebab case', () => {
    expect(rulesBroken('export {};', 'some-element/tree-walk.ts')).not.toContain(
      'unicorn/filename-case',
    );
  });
});

describe('a form the rules of clarity leave open', () => {
  it.each([
    'export function ok(value: number): Ok { return { ok: true, value }; }',
    'export class Full extends Error { readonly name = 1; } export class Empty extends Error { readonly name = 0; }',
  ])('accepts: %s', (code) => {
    expect(rulesBroken(code, SOURCE_FILE)).toStrictEqual([]);
  });
});

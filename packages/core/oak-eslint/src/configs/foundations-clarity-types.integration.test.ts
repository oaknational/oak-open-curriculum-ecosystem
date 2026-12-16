import { describe, expect, it } from 'vitest';

import { FOUNDATIONS, programOf, typedLint } from '../test-support/typed-lint.js';
import { foundationsBlocks } from './test-helpers/foundations-fixture.js';

/**
 * The rules of clarity that read types, each through the whole configuration of
 * the Capability Foundations, and what a typed case can see: the texts it is
 * given and nothing on the disk. They are linted as files of the top layer, since
 * the layers beneath it admit fewer constructs than these rules judge.
 */

const FILE = `${FOUNDATIONS}/top/a-capability/a-face/index.ts`;
const NEIGHBOUR = `${FOUNDATIONS}/top/a-capability/a-face/kinds.ts`;

const CONFIG = foundationsBlocks('top');

function rulesBroken(code: string): readonly (string | null)[] {
  return typedLint({ config: CONFIG, files: { [FILE]: code }, lint: FILE }).map(
    (message) => message.ruleId,
  );
}

describe('a typed case', () => {
  it('finds no file that is on the disk and not among its texts', () => {
    const onDisk = import.meta.filename;
    const program = programOf({ [FILE]: `import { one } from '${onDisk}'; run(one);` });

    expect(program.getSourceFile(onDisk)).toBeUndefined();
    expect(program.getSourceFile(FILE)).toBeDefined();
  });

  it.each([
    ['boolean', []],
    ['number | null', ['@typescript-eslint/strict-boolean-expressions']],
  ])('gets the type of a neighbour’s value: %s', (type, reported) => {
    const messages = typedLint({
      config: CONFIG,
      files: {
        [NEIGHBOUR]: `export declare const full: ${type};`,
        [FILE]: "import { full } from './kinds.js'; export const size = full ? 1 : 0;",
      },
      lint: FILE,
    });

    expect(messages.map((message) => message.ruleId)).toStrictEqual(reported);
  });
});

const CASES = [
  {
    rule: '@typescript-eslint/switch-exhaustiveness-check',
    refused: `export function size(kind: 'low' | 'high' | 'full'): number {
      switch (kind) { case 'low': { return 0; } case 'high': { return 1; } default: { return -1; } }
    }`,
    accepted: `export function size(kind: 'low' | 'high'): number {
      switch (kind) { case 'low': { return 0; } case 'high': { return 1; } default: { return -1; } }
    }`,
  },
  {
    rule: '@typescript-eslint/strict-boolean-expressions',
    refused: 'export function has(size: number | null): number { return size ? 1 : 0; }',
    accepted: 'export function has(size: number | null): number { return size === null ? 0 : 1; }',
  },
  {
    rule: '@typescript-eslint/no-unnecessary-condition',
    refused: 'export function has(size: number): boolean { return size === undefined; }',
    accepted: `export function stops(row: readonly number[], above: number, item: number): boolean {
      const held = row[above];
      return held === undefined || item >= held;
    }`,
  },
  {
    rule: '@typescript-eslint/prefer-readonly',
    refused: `export class Row { #size: number; constructor(size: number) { this.#size = size; }
      size(): number { return this.#size; } }`,
    accepted: `export class Row { readonly #size: number; constructor(size: number) { this.#size = size; }
      size(): number { return this.#size; } }`,
  },
] as const;

describe.each(CASES)('$rule', ({ rule, refused, accepted }) => {
  it(`refuses: ${refused}`, () => {
    expect(rulesBroken(refused)).toContain(rule);
  });

  it(`accepts: ${accepted}`, () => {
    expect(rulesBroken(accepted)).toStrictEqual([]);
  });
});

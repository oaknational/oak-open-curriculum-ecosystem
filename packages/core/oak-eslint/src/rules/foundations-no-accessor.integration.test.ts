import { describe, expect, it } from 'vitest';

import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/** No file of a layer makes a property that runs code when read. */

const REFUSED = { line: 2, section: 'no-exception-inside' };

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, folder = 'parts', file = 'a/index.ts') {
  const { messages } = lintFixture(foundationsBlocks(folder), `\n${code}`, file);
  return reportsOf('foundations-no-accessor', messages);
}

describe('foundations-no-accessor', () => {
  it.each([
    'export class Row { get size() { return 1; } }',
    'export class Row { set size(value) { run(value); } }',
    'export class Row { static get size() { return 1; } }',
    'export abstract class Row { abstract get size(): number; }',
    'export const answer = { get ok() { return true; } };',
    'export interface Row { get length(): number; }',
    'export interface Row { set length(value: number); }',
    'export type Row = { get length(): number };',
    'export class Row { accessor count = 0; }',
    'export abstract class Row { abstract accessor count: number; }',
    "Object.defineProperty(target, 'ok', descriptor);",
    'export const define = Object.defineProperty;',
    "export const define = Object['defineProperty'];",
    'const { defineProperty } = Object; run(defineProperty);',
    'const { defineProperty: define } = Object; run(define);',
    "Reflect.defineProperty(target, 'ok', descriptor);",
    'Object.defineProperties(target, descriptors);',
    "target.__defineGetter__('ok', run);",
    "target.__defineSetter__('ok', run);",
    'export const made = Object.create(base, descriptors);',
    'export const made = Object.create(...given);',
    "export const made = Object['create'](base, descriptors);",
    'export const made = globalThis.Object.create(base, descriptors);',
    'const { create } = Object; run(create);',
    'const make = Object.create; run(make);',
    'export const made = Object.create.call(Object, base, descriptors);',
    'run(Object.create);',
    'const { create: make } = globalThis.Object; run(make);',
    "const { ['create']: make } = Object; run(make);",
    'export const made = new Proxy(target, handler);',
    'export const made = globalThis.Proxy.revocable(target, handler);',
    'export function make(maker: typeof Proxy) { run(maker); }',
  ])('refuses: %s', (code) => {
    expect(reports(code)).toStrictEqual([REFUSED]);
  });

  it.each([
    'export class Row { size() { return 1; } }',
    'export class Row { readonly length: number = 1; }',
    'export interface Row { readonly length: number; size(): number; }',
    'export const bare = Object.create(null);',
    'export const made = factory.create(base, descriptors);',
    'export const made = Object.freeze({ ok: true });',
    'export const answer = { get: 1, set: 2 };',
    'const { ok } = answer; run(ok);',
    'const { create } = factory; run(create);',
    'const { freeze } = Object; run(freeze);',
    'for (const { create } of makers) { run(create); }',
  ])('passes: %s', (code) => {
    expect(reports(code)).toStrictEqual([]);
  });

  const GETTER = 'export class Row { get size() { return 1; } }';

  it.each([
    ['parts', 'a/index.ts'],
    ['parts', 'a/index.unit.test.ts'],
    ['parts', 'vitest.config.ts'],
    ['top', 'heap/a/index.ts'],
  ])('is on in %s, %s', (folder, file) => {
    expect(reports(GETTER, folder, file)).toStrictEqual([REFUSED]);
  });

  it.each([
    ['test-support', 'seeded/index.ts'],
    ['proofs', 'timing/run.ts'],
  ])('is off in %s, which no source imports', (folder, file) => {
    expect(reports(GETTER, folder, file)).toStrictEqual([]);
  });
});

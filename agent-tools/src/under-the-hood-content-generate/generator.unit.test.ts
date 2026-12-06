/**
 * Unit tests for the rendered module's shape. The digest derivation's tests
 * live in `digest.unit.test.ts`.
 */
import { describe, expect, it } from 'vitest';

import { renderGeneratedModule } from './generator.js';

describe('renderGeneratedModule', () => {
  it('emits a single-constant module with the generated header and escaped digest', () => {
    const module = renderGeneratedModule('# Title\n\nA "quoted" body with `ticks`.\n');
    expect(module).toContain('GENERATED FILE — DO NOT EDIT');
    expect(module).toContain('export const OAK_UNDER_THE_HOOD_ORIENTATION =');
    expect(module).toContain('as const;');
    const constantLine = module.split('\n').find((l) => l.startsWith('export const'));
    expect(constantLine).toContain(String.raw`\n`);
    expect(constantLine).toContain(String.raw`\"quoted\"`);
  });
});

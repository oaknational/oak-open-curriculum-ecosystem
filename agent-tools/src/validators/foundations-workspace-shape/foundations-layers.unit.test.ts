/**
 * Proves the source of `foundations-layers.ts`, over a list each case writes:
 * which texts are read as a list of layers, the name of a layer's package, and
 * whose manifest a path is.
 */
import { ok, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { kindOfManifest, packageNameOfLayer, parseLayers } from './foundations-layers.js';

const LAYERS = { names: ['parts', 'steps', 'structures', 'top'] };

describe('parseLayers', () => {
  it.each([
    { text: '["parts", "steps", "top"]', names: ['parts', 'steps', 'top'] },
    { text: '["alone"]', names: ['alone'] },
    { text: '["constructor", "top"]', names: ['constructor', 'top'] },
    { text: '["a-2", "top"]', names: ['a-2', 'top'] },
  ])('reads $text in its order', ({ text, names }) => {
    expect(parseLayers(text)).toEqual(ok({ names }));
  });

  it.each([
    { refused: 'text that is not JSON', text: '["parts"', says: 'not valid JSON' },
    { refused: 'JSON that is not an array', text: '{"parts": 1}', says: 'not a JSON array' },
    { refused: 'an empty array', text: '[]', says: 'names no layer' },
    { refused: 'an entry that is not a string', text: '["parts", 7]', says: '7 is not a string' },
    { refused: 'a name with a capital', text: '["Parts"]', says: '"Parts" is not the name' },
    { refused: 'a name with a slash', text: '["a/b"]', says: '"a/b" is not the name' },
    { refused: 'a name that opens with a digit', text: '["1a"]', says: '"1a" is not the name' },
    { refused: 'a name that opens with a hyphen', text: '["-a"]', says: '"-a" is not the name' },
    { refused: 'an empty name', text: '[""]', says: '"" is not the name' },
    { refused: 'a name twice', text: '["a", "b", "a"]', says: '"a" is there twice' },
    { refused: 'test-support', text: '["test-support"]', says: '"test-support" is the name of a' },
    { refused: 'proofs', text: '["a", "proofs"]', says: '"proofs" is the name of a' },
  ])('refuses $refused, and says so', ({ text, says }) => {
    expect(unwrapErr(parseLayers(text)).message).toContain(says);
  });
});

describe('packageNameOfLayer', () => {
  it('names the package of a layer below the last with the name of the layer', () => {
    expect(packageNameOfLayer(LAYERS, 'steps')).toBe('@oaknational/foundations-steps');
  });

  it('names the package of the last layer with no suffix', () => {
    expect(packageNameOfLayer(LAYERS, 'top')).toBe('@oaknational/foundations');
  });

  it('reads a layer alone in its list as the last', () => {
    expect(packageNameOfLayer({ names: ['alone'] }, 'alone')).toBe('@oaknational/foundations');
  });
});

describe('kindOfManifest', () => {
  it.each([
    { path: 'packages/foundations/parts/package.json', kind: { kind: 'layer', layer: 'parts' } },
    { path: 'packages/foundations/test-support/package.json', kind: { kind: 'test-support' } },
    { path: 'packages/foundations/proofs/package.json', kind: { kind: 'proofs' } },
    {
      path: 'packages/foundations/constructor/package.json',
      kind: { kind: 'unlisted-folder', folder: 'constructor' },
    },
    { path: 'packages/foundations/package.json', kind: { kind: 'misplaced' } },
    {
      path: 'packages/foundations/parts/tree-arithmetic/package.json',
      kind: { kind: 'misplaced' },
    },
    { path: 'packages/foundations-x/y/package.json', kind: { kind: 'estate' } },
    { path: 'package.json', kind: { kind: 'estate' } },
  ])('reads $path as of the kind $kind.kind', ({ path, kind }) => {
    expect(kindOfManifest(LAYERS, path)).toEqual(kind);
  });
});

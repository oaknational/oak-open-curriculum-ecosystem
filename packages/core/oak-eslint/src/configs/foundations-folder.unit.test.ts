import { describe, expect, it } from 'vitest';

import { foundationsFolder } from './foundations-folder.js';

/** What a folder of the foundations is, by its name and the list of layers. */

const LAYERS = '["low", "middle", "high"]';

describe('foundationsFolder', () => {
  it.each([
    ['low', 'layer', false, '@oaknational/foundations-low'],
    ['middle', 'layer', false, '@oaknational/foundations-middle'],
    ['high', 'layer', true, '@oaknational/foundations'],
    ['test-support', 'test-support', false, '@oaknational/foundations-test-support'],
    ['proofs', 'proofs', false, '@oaknational/foundations-proofs'],
  ])('reads %s', (name, kind, isTop, packageName) => {
    expect(foundationsFolder(name, LAYERS)).toStrictEqual({
      ok: true,
      folder: { name, kind, isTop, packageName },
    });
  });

  it('reads a layer named as a member every object has', () => {
    expect(foundationsFolder('constructor', '["constructor"]').ok).toBe(true);
  });

  it.each(['between', 'constructor', ''])('refuses "%s", which the list does not name', (name) => {
    expect(foundationsFolder(name, LAYERS)).toStrictEqual({
      ok: false,
      reason: expect.stringContaining(`"${name}"`),
    });
  });

  it.each([
    ['text that is not JSON', '["low"'],
    ['JSON that is no array', '{ "low": 1 }'],
    ['an empty list', '[]'],
    ['an entry that is no string', '["low", 1]'],
    ['a capital letter', '["low", "Low"]'],
    ['a path', '["low", "a/b"]'],
    ['a digit that opens a name', '["low", "1a"]'],
    ['a hyphen that opens a name', '["low", "-a"]'],
    ['an empty name', '["low", ""]'],
    ['a name twice', '["low", "low"]'],
    ['test-support as a layer', '["low", "test-support"]'],
    ['proofs as a layer', '["low", "proofs"]'],
  ])('refuses a list with %s', (_, text) => {
    expect(foundationsFolder('low', text)).toStrictEqual({
      ok: false,
      reason: expect.stringContaining('The list of layers'),
    });
  });

  it('reads a name with a digit and a hyphen', () => {
    expect(foundationsFolder('a-2', '["a-2"]').ok).toBe(true);
  });
});

/**
 * Unit tests for re-pointing the relative links of a carried supporting
 * file.
 *
 * A carried file keeps its place below the skill (`references/method.md`),
 * but the skill's directory moves from the canonical tree to an adapter's.
 * Each test describes what a link written in the canonical file must read
 * as in the carried copy: the adapter's own skill file for the skill's
 * canonical, the carried neighbour for another carried file, and the same
 * repository file for anything else. Pure inputs, no fakes, no IO.
 */
import { describe, expect, it } from 'vitest';

import {
  carriedContent,
  repointCarriedFileLinks,
} from '../../src/skills-adapter-generate/carried-file-links';

const CANONICAL_FILENAME = 'SKILL-CANONICAL.md';

const flat = {
  canonicalDir: '.agent/skills/x',
  adapterDir: '.claude/skills/oak-x',
  canonicalFilename: CANONICAL_FILENAME,
};
const concernTier = {
  canonicalDir: '.agent/skills/c/x',
  adapterDir: '.claude/skills/oak-x',
  canonicalFilename: CANONICAL_FILENAME,
};
const reference = { relativePath: 'references/phase.md' };

describe('repointCarriedFileLinks', () => {
  it.each([
    { tier: 'a concern-tier skill', skill: concernTier },
    { tier: 'a flat skill', skill: flat },
  ])('points a link to the canonical of $tier at the adapter’s skill file', ({ skill }) => {
    expect(
      repointCarriedFileLinks({
        text: 'Part of [the skill](../SKILL-CANONICAL.md).\n',
        ...reference,
        ...skill,
      }),
    ).toBe('Part of [the skill](../SKILL.md).\n');
  });

  it('keeps the fragment of a link to the skill’s canonical', () => {
    expect(
      repointCarriedFileLinks({
        text: '[rounds](../SKILL-CANONICAL.md#rounds)\n',
        ...reference,
        ...concernTier,
      }),
    ).toBe('[rounds](../SKILL.md#rounds)\n');
  });

  it('re-points a concern-tier reference’s link to a rule four levels up', () => {
    expect(
      repointCarriedFileLinks({
        text: 'See [the rule](../../../../rules/a-rule.md).\n',
        ...reference,
        ...concernTier,
      }),
    ).toBe('See [the rule](../../../../.agent/rules/a-rule.md).\n');
  });

  it('re-points a flat skill’s reference, which sits one directory nearer the rules', () => {
    expect(
      repointCarriedFileLinks({
        text: 'See [the rule](../../../rules/a-rule.md#why).\n',
        ...reference,
        ...flat,
      }),
    ).toBe('See [the rule](../../../../.agent/rules/a-rule.md#why).\n');
  });

  it('re-points for the cross-tool surface as for the Claude one', () => {
    expect(
      repointCarriedFileLinks({
        text: '[the rule](../../../../rules/a-rule.md) and [the skill](../SKILL-CANONICAL.md)\n',
        ...reference,
        ...concernTier,
        adapterDir: '.agents/skills/oak-x',
      }),
    ).toBe('[the rule](../../../../.agent/rules/a-rule.md) and [the skill](../SKILL.md)\n');
  });

  it.each([
    { what: 'a sibling reference', text: 'Then [phase two](phase-2.md).\n' },
    { what: 'a sibling reference with a fragment', text: '[the gate](./phase-2.md#the-gate)\n' },
    { what: 'a nested reference', text: '[the corpus](corpus/index.md)\n' },
    { what: 'a carried asset', text: '![shape](../assets/shape.png)\n' },
    { what: 'a carried script', text: '[the script](../scripts/render.py)\n' },
    { what: 'the references directory', text: '[all](./)\n' },
  ])('leaves a link to $what as written: the carried copy sits beside it', ({ text }) => {
    expect(repointCarriedFileLinks({ text, ...reference, ...concernTier })).toBe(text);
  });

  it('points a link to another skill’s canonical at the canonical tree, not at the adapter’s skill file', () => {
    expect(
      repointCarriedFileLinks({
        text: 'Size it with [proportionality](../../proportionality/SKILL-CANONICAL.md).\n',
        ...reference,
        ...concernTier,
      }),
    ).toBe(
      'Size it with [proportionality](../../../../.agent/skills/c/proportionality/SKILL-CANONICAL.md).\n',
    );
  });

  it('points a link into another skill’s references at the canonical tree, as a carried body does', () => {
    expect(
      repointCarriedFileLinks({
        text: '[warrant](../../specify/references/assurance.md#warrant)\n',
        ...reference,
        ...concernTier,
      }),
    ).toBe('[warrant](../../../../.agent/skills/c/specify/references/assurance.md#warrant)\n');
  });

  it('points a link to an uncarried file of the skill at the canonical tree', () => {
    expect(
      repointCarriedFileLinks({
        text: '[the cases](../evals/evals.json)\n',
        ...reference,
        ...concernTier,
      }),
    ).toBe('[the cases](../../../../.agent/skills/c/x/evals/evals.json)\n');
  });

  it('reads every link from the carried file’s own directory, however deep', () => {
    expect(
      repointCarriedFileLinks({
        text: [
          '[the skill](../../SKILL-CANONICAL.md)',
          '[the rule](../../../../../rules/a-rule.md)',
          '[the phase](../phase.md)',
          '',
        ].join('\n'),
        relativePath: 'references/corpus/index.md',
        ...concernTier,
      }),
    ).toBe(
      [
        '[the skill](../../SKILL.md)',
        '[the rule](../../../../../.agent/rules/a-rule.md)',
        '[the phase](../phase.md)',
        '',
      ].join('\n'),
    );
  });

  it.each([
    {
      form: 'a link with a title',
      text: '[skill](../SKILL-CANONICAL.md "The skill")\n',
      carried: '[skill](../SKILL.md "The skill")\n',
    },
    {
      form: 'a reference definition',
      text: '[rule]: ../../../../rules/a-rule.md#why\n',
      carried: '[rule]: ../../../../.agent/rules/a-rule.md#why\n',
    },
  ])('re-points $form, as a carried body does', ({ text, carried }) => {
    expect(repointCarriedFileLinks({ text, ...reference, ...concernTier })).toBe(carried);
  });

  it.each([
    { why: 'an absolute URL', text: '[site](https://example.org/SKILL-CANONICAL.md)\n' },
    { why: 'a pure fragment', text: '[below](#the-gate)\n' },
    { why: 'an absolute path', text: '[root](/docs/a.md)\n' },
    { why: 'a link inside inline code', text: 'Write `[skill](../SKILL-CANONICAL.md)`.\n' },
    { why: 'a link inside a fence', text: '```md\n[skill](../SKILL-CANONICAL.md)\n```\n' },
    { why: 'a link that climbs above the repository', text: '[out](../../../../../../a.md)\n' },
    { why: 'text that is no link', text: 'Read ../SKILL-CANONICAL.md and ../../../../rules/.\n' },
  ])('leaves $why as written', ({ text }) => {
    expect(repointCarriedFileLinks({ text, ...reference, ...concernTier })).toBe(text);
  });
});

describe('carriedContent', () => {
  const encoder = new TextEncoder();
  const content = carriedContent(concernTier);

  it('re-points the links of a carried markdown file', () => {
    expect(
      content('references/phase.md', encoder.encode('[the skill](../SKILL-CANONICAL.md) — nôn\n')),
    ).toEqual(encoder.encode('[the skill](../SKILL.md) — nôn\n'));
  });

  it('returns a carried file that is not markdown as the very bytes given', () => {
    const script = encoder.encode('# see [the skill](../SKILL-CANONICAL.md)\n');

    expect(content('scripts/render.py', script)).toBe(script);
  });

  it('returns a markdown file with nothing to re-point as the very bytes given', () => {
    const plain = encoder.encode('# Method\n\nThen [phase two](phase-2.md).\n');

    expect(content('references/phase.md', plain)).toBe(plain);
  });

  it('returns a markdown file that is not valid UTF-8 as the very bytes given', () => {
    const invalid = new Uint8Array([0x5b, 0x61, 0x5d, 0x28, 0xff, 0xfe, 0x29, 0x0a]);

    expect(content('references/phase.md', invalid)).toBe(invalid);
  });

  it('keeps a byte-order mark while re-pointing the links after it', () => {
    const mark = [0xef, 0xbb, 0xbf];
    const withMark = (text: string): Uint8Array =>
      new Uint8Array([...mark, ...encoder.encode(text)]);

    expect(
      content('references/phase.md', withMark('[the skill](../SKILL-CANONICAL.md)\n')),
    ).toEqual(withMark('[the skill](../SKILL.md)\n'));
  });
});

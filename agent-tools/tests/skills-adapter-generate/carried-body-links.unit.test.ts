/**
 * Unit tests for re-pointing a carried canonical body's relative links.
 *
 * Each test describes what a link written in a canonical must read as once
 * the body sits in a Claude adapter's directory: the same target file in
 * the canonical tree, reached from the adapter. Pure inputs, no fakes, no
 * IO.
 */
import { describe, expect, it } from 'vitest';

import { repointCarriedBodyLinks } from '../../src/skills-adapter-generate/carried-body-links';

const flat = { canonicalDir: '.agent/skills/x', adapterDir: '.claude/skills/oak-x' };
const concernTier = { canonicalDir: '.agent/skills/c/x', adapterDir: '.claude/skills/oak-x' };

describe('repointCarriedBodyLinks', () => {
  it('re-points a flat skill’s link out of the skills tree', () => {
    expect(
      repointCarriedBodyLinks({ body: 'See [the rule](../../rules/a-rule.md).\n', ...flat }),
    ).toBe('See [the rule](../../../.agent/rules/a-rule.md).\n');
  });

  it('re-points a concern-tier skill’s link, which sits one directory deeper than its adapter', () => {
    expect(
      repointCarriedBodyLinks({
        body: 'See [the rule](../../../rules/a-rule.md).\n',
        ...concernTier,
      }),
    ).toBe('See [the rule](../../../.agent/rules/a-rule.md).\n');
  });

  it('points a sibling-skill link at the sibling’s canonical, not at its adapter', () => {
    expect(
      repointCarriedBodyLinks({
        body: 'Hand over to [plan](../plan/SKILL-CANONICAL.md).\n',
        ...concernTier,
      }),
    ).toBe('Hand over to [plan](../../../.agent/skills/c/plan/SKILL-CANONICAL.md).\n');
  });

  it('keeps the fragment of a re-pointed link', () => {
    expect(
      repointCarriedBodyLinks({
        body: '[warrant](../specify/references/assurance.md#warrant)\n',
        ...concernTier,
      }),
    ).toBe('[warrant](../../../.agent/skills/c/specify/references/assurance.md#warrant)\n');
  });

  it('points a link into the skill’s own references at the canonical tree, not at the carried copy', () => {
    expect(
      repointCarriedBodyLinks({ body: 'Read [the method](references/method.md).\n', ...flat }),
    ).toBe('Read [the method](../../../.agent/skills/x/references/method.md).\n');
  });

  it('re-points an image as it does a link', () => {
    expect(repointCarriedBodyLinks({ body: '![shape](assets/shape.png)\n', ...flat })).toBe(
      '![shape](../../../.agent/skills/x/assets/shape.png)\n',
    );
  });

  it('keeps a link to a directory a link to a directory', () => {
    expect(repointCarriedBodyLinks({ body: '[all](references/)\n', ...flat })).toBe(
      '[all](../../../.agent/skills/x/references/)\n',
    );
  });

  it('re-points every link on a line', () => {
    expect(repointCarriedBodyLinks({ body: '[a](a.md) and [b](../y/b.md)\n', ...flat })).toBe(
      '[a](../../../.agent/skills/x/a.md) and [b](../../../.agent/skills/y/b.md)\n',
    );
  });

  it.each([
    { why: 'a link with a scheme', body: '[site](https://example.org/a.md)\n' },
    { why: 'a mail link', body: '[write](mailto:someone@example.org)\n' },
    { why: 'a pure fragment', body: '[below](#applicability)\n' },
    { why: 'an absolute path', body: '[root](/docs/a.md)\n' },
    { why: 'an angle-bracket link', body: '[spaced](<references/a file.md>)\n' },
    {
      why: 'a link that climbs above the repository',
      body: '[outside](../../../../elsewhere/a.md)\n',
    },
    {
      why: 'a link inside inline code',
      body: 'Write `[label](references/method.md)` for a link.\n',
    },
    {
      why: 'a link inside a double-backtick code span',
      body: 'Write ``[label](references/a`b.md)`` for a link.\n',
    },
    { why: 'a link inside a backtick fence', body: '```md\n[label](references/method.md)\n```\n' },
    { why: 'a link inside a tilde fence', body: '~~~\n[label](references/method.md)\n~~~\n' },
    {
      why: 'a link inside a fence that holds a shorter fence line',
      body: '````md\n```\n[label](references/method.md)\n```\n````\n',
    },
    { why: 'a link inside an indented fence', body: '- item\n\n  ```md\n  [label](a.md)\n  ```\n' },
  ])('leaves $why as written', ({ body }) => {
    expect(repointCarriedBodyLinks({ body, ...flat })).toBe(body);
  });

  it('re-points links before and after a fence, and beside inline code on one line', () => {
    const body = [
      '[before](a.md)',
      '```',
      '[inside](a.md)',
      '```',
      '[after](a.md) and `[code](a.md)` and [again](a.md)',
      '',
    ].join('\n');

    expect(repointCarriedBodyLinks({ body, ...flat })).toBe(
      [
        '[before](../../../.agent/skills/x/a.md)',
        '```',
        '[inside](a.md)',
        '```',
        '[after](../../../.agent/skills/x/a.md) and `[code](a.md)` and [again](../../../.agent/skills/x/a.md)',
        '',
      ].join('\n'),
    );
  });

  it('treats an unclosed backtick as text, so a later link on the line is still re-pointed', () => {
    expect(repointCarriedBodyLinks({ body: 'a stray ` then [a](a.md)\n', ...flat })).toBe(
      'a stray ` then [a](../../../.agent/skills/x/a.md)\n',
    );
  });

  it('keeps Windows line endings as written', () => {
    expect(repointCarriedBodyLinks({ body: '[a](a.md)\r\nnext\r\n', ...flat })).toBe(
      '[a](../../../.agent/skills/x/a.md)\r\nnext\r\n',
    );
  });
});

import { describe, expect, it } from 'vitest';

import { renderAdapter } from '../../src/skills-adapter-generate/adapter-render';
import { type ParsedCanonical } from '../../src/skills-adapter-generate/discovery';

describe('renderAdapter for concern-tier members', () => {
  const familyMember: ParsedCanonical = {
    id: 'structured-inquiry-frame',
    relativeDir: 'cognition/structured-inquiry-frame',
    frontmatter: { name: 'structured-inquiry-frame', description: 'Frame an inquiry.' },
    canonicalPath:
      '/repo/.agent/skills/structured-inquiry/skills/structured-inquiry-frame/SKILL-CANONICAL.md',
    canonicalFilename: 'SKILL-CANONICAL.md',
    body: [
      '',
      '# Frame',
      '',
      'Read [the method](references/method.md), then hand to [plan](../plan/SKILL-CANONICAL.md#when).',
      '',
    ].join('\n'),
  };

  it('carries the canonical body on the Claude surface under the marker, links re-pointed at the canonical tree', () => {
    expect(renderAdapter(familyMember, 'oak-', 'claude')).toBe(
      [
        '---',
        'name: oak-structured-inquiry-frame',
        'description: Frame an inquiry.',
        '---',
        '',
        '<!-- Generated from `.agent/skills/cognition/structured-inquiry-frame/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->',
        '',
        '# Frame',
        '',
        'Read [the method](../../../.agent/skills/cognition/structured-inquiry-frame/references/method.md), then hand to [plan](../../../.agent/skills/cognition/plan/SKILL-CANONICAL.md#when).',
        '',
      ].join('\n'),
    );
  });

  it('keeps the cross-tool surface the two-line pointer it has always been, byte for byte', () => {
    expect(renderAdapter(familyMember, 'oak-', 'agents')).toBe(
      [
        '---',
        'name: oak-structured-inquiry-frame',
        'description: Frame an inquiry.',
        '---',
        '',
        '# Structured Inquiry Frame (Cross-tool)',
        '',
        'Read and follow `.agent/skills/cognition/structured-inquiry-frame/SKILL-CANONICAL.md`.',
        '',
      ].join('\n'),
    );
  });

  it('carries a canonical with no body as the marker alone', () => {
    expect(renderAdapter({ ...familyMember, body: '' }, 'oak-', 'claude')).toBe(
      [
        '---',
        'name: oak-structured-inquiry-frame',
        'description: Frame an inquiry.',
        '---',
        '',
        '<!-- Generated from `.agent/skills/cognition/structured-inquiry-frame/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->',
        '',
      ].join('\n'),
    );
  });
});

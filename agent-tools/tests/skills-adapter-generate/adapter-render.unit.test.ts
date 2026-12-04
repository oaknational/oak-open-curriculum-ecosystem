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

  it.each(['claude', 'agents'] as const)(
    'carries the canonical body on the %s surface under the marker, links re-pointed at the canonical tree',
    (surface) => {
      expect(renderAdapter(familyMember, 'oak-', surface)).toBe(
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
    },
  );

  it.each(['claude', 'agents'] as const)(
    'carries a canonical with no body as the marker alone on the %s surface',
    (surface) => {
      expect(renderAdapter({ ...familyMember, body: '' }, 'oak-', surface)).toBe(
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
    },
  );
});

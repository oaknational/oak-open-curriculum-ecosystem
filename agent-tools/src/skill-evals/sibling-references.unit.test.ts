/**
 * Unit tests for the rewrite of links into a sibling skill's references.
 *
 * @remarks
 * Each test describes what one projected file's links must become and
 * which sibling files it therefore needs, from a source location and a
 * skill alone. Pure inputs, no fakes, no IO.
 */

import { describe, expect, it } from 'vitest';

import type { PluginSkill } from './project.js';
import { rewriteSiblingLinks } from './sibling-references.js';

const connection: PluginSkill = {
  name: 'specify-connection',
  hostSkill: 'oak-specify-connection',
  canonicalRelativeDir: '.agent/skills/specification/specify-connection',
};

function sourced(path: string, sourcePath: string, content: string) {
  return { file: { path, content, executable: false }, sourcePath };
}

function body(content: string) {
  return sourced(
    'skills/oak-specify-connection/SKILL.md',
    '.agent/skills/specification/specify-connection/SKILL-CANONICAL.md',
    content,
  );
}

describe('rewriteSiblingLinks', () => {
  it("points a body's link into a sibling's references at references/<sibling>/ and names the file it needs", () => {
    const rewritten = rewriteSiblingLinks(
      sourced(
        'skills/oak-specify-connection/SKILL.md',
        '.agent/skills/specification/specify-connection/SKILL-CANONICAL.md',
        'See [assurance](../specify/references/assurance.md#warrant) and [own](references/connection-method.md).',
      ),
      connection,
    );
    expect(rewritten.file.content).toBe(
      'See [assurance](references/specify/assurance.md#warrant) and [own](references/connection-method.md).',
    );
    expect(rewritten.needed.map((needed) => [needed.sourcePath, needed.projectedPath])).toEqual([
      [
        '.agent/skills/specification/specify/references/assurance.md',
        'skills/oak-specify-connection/references/specify/assurance.md',
      ],
    ]);
  });

  it("points a reference's link one level deeper at the sibling copy beside it", () => {
    const rewritten = rewriteSiblingLinks(
      sourced(
        'skills/oak-specify-connection/references/connection-method.md',
        '.agent/skills/specification/specify-connection/references/connection-method.md',
        'Apply [the record](../../specify/references/specification-record.md).',
      ),
      connection,
    );
    expect(rewritten.file.content).toBe('Apply [the record](specify/specification-record.md).');
    expect(rewritten.needed.map((needed) => needed.projectedPath)).toEqual([
      'skills/oak-specify-connection/references/specify/specification-record.md',
    ]);
  });

  it("points a relocated sibling copy's link back into the skill's own references at that copy beside it, needing nothing", () => {
    const rewritten = rewriteSiblingLinks(
      sourced(
        'skills/oak-specify-connection/references/specify/assurance.md',
        '.agent/skills/specification/specify/references/assurance.md',
        'Compare [the method](../../specify-connection/references/connection-method.md).',
      ),
      connection,
    );
    expect(rewritten.file.content).toBe('Compare [the method](../connection-method.md).');
    expect(rewritten.needed).toEqual([]);
  });

  it('leaves links with a scheme (with or without a double slash), absolute links, bare fragments, sibling skill files and escapes above the repository as written', () => {
    const content = [
      '[web](https://example.org/x/references/a.md)',
      '[abs](/etc/references/a.md)',
      '[frag](#references)',
      '[mail](mailto:x/references/a.md)',
      '[skill](../specify/SKILL-CANONICAL.md)',
      '[rule](../../../rules/verify-dont-trust.md)',
      '[escape](../../../../../elsewhere/references/x.md)',
    ].join(' ');
    const rewritten = rewriteSiblingLinks(body(content), connection);
    expect(rewritten.file.content).toBe(content);
    expect(rewritten.needed).toEqual([]);
  });

  it('points an angle-bracketed link, a titled link and a reference definition at the sibling copy, each keeping its form', () => {
    const rewritten = rewriteSiblingLinks(
      body(
        [
          '[angled](<../specify/references/a.md#part>) and [titled](../specify/references/b.md "t")',
          '[c]: ../specify/references/c.md',
        ].join('\n'),
      ),
      connection,
    );
    expect(rewritten.file.content).toBe(
      [
        '[angled](<references/specify/a.md#part>) and [titled](references/specify/b.md "t")',
        '[c]: references/specify/c.md',
      ].join('\n'),
    );
    expect(rewritten.needed.map((needed) => needed.target)).toEqual([
      '../specify/references/a.md#part',
      '../specify/references/b.md',
      '../specify/references/c.md',
    ]);
  });

  it('reads a link quoted in a code span or a fenced block as text: not rewritten, and no file needed for it', () => {
    const content = [
      'Add `See [a](../specify/references/a.md).` or ``[b](../specify/references/b.md) with a ` in it``.',
      '```markdown',
      '[c](../specify/references/c.md)',
      '```',
      '~~~',
      '[d](../specify/references/d.md)',
      '~~~',
    ].join('\n');
    const rewritten = rewriteSiblingLinks(body(content), connection);
    expect(rewritten.file.content).toBe(content);
    expect(rewritten.needed).toEqual([]);
  });

  it('still rewrites a real link that follows a code span, or a backtick with no partner, on its line', () => {
    const rewritten = rewriteSiblingLinks(
      body(
        [
          'Run `x` then read [a](../specify/references/a.md).',
          'A stray ` and then [b](../specify/references/b.md).',
        ].join('\n'),
      ),
      connection,
    );
    expect(rewritten.file.content).toBe(
      [
        'Run `x` then read [a](references/specify/a.md).',
        'A stray ` and then [b](references/specify/b.md).',
      ].join('\n'),
    );
    expect(rewritten.needed.map((needed) => needed.sourcePath)).toEqual([
      '.agent/skills/specification/specify/references/a.md',
      '.agent/skills/specification/specify/references/b.md',
    ]);
  });
});

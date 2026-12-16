/**
 * Proves the source of `foundations-read-whole.ts`, over texts and entries each
 * case writes: which links to the foundations' README are refused, and which
 * tracked entries are refused as symbolic links.
 */
import { describe, expect, it } from 'vitest';

import { checkLinks, checkNoSymbolicLink } from './foundations-read-whole.js';

const README = [
  '# A title',
  '',
  '## A good section',
  '',
  "## What's read, and why?",
  '',
  '### A smaller heading',
  '',
].join('\n');

const SOURCE_PATH = 'tools/a-source.ts';

/** A source that holds the given text, at the one path these cases use. */
function source(content: string) {
  return { path: SOURCE_PATH, content };
}

/** A link to a section of the README, as a refusal writes it. */
function linkTo(anchor: string): string {
  return `packages/foundations/README.md#${anchor}`;
}

/** What a finding says: its rule, its path and what is wrong. */
function said(findings: ReturnType<typeof checkLinks>) {
  return findings.map(({ rule, path, what }) => ({ rule, path, what }));
}

/** What is said of a link whose section the README lacks. */
function brokenLink(anchor: string) {
  return {
    rule: 'foundations-read-whole',
    path: SOURCE_PATH,
    what: `links to ${linkTo(anchor)}, and the README has no such section.`,
  };
}

describe('checkLinks', () => {
  it('passes a link to a section the README has', () => {
    expect(said(checkLinks(README, [source(`How: ${linkTo('a-good-section')}`)]))).toEqual([]);
  });

  it('refuses a link to a section the README lacks, naming it, at the path of its source', () => {
    expect(said(checkLinks(README, [source(`How: ${linkTo('no-such-section')}`)]))).toEqual([
      brokenLink('no-such-section'),
    ]);
  });

  it('finds a section whose heading holds punctuation by its anchor', () => {
    expect(said(checkLinks(README, [source(linkTo('whats-read-and-why'))]))).toEqual([]);
  });

  it('judges each of two links on one line', () => {
    const line = `${linkTo('a-good-section')} and ${linkTo('no-such-section')}`;

    expect(said(checkLinks(README, [source(line)]))).toEqual([brokenLink('no-such-section')]);
  });

  it('reads no heading of level three as a section', () => {
    expect(said(checkLinks(README, [source(linkTo('a-smaller-heading'))]))).toEqual([
      brokenLink('a-smaller-heading'),
    ]);
  });
});

describe('checkNoSymbolicLink', () => {
  it.each(['packages/foundations/a-layer/README.md', 'packages/foundations'])(
    'refuses %s tracked as a symbolic link',
    (path) => {
      expect(said(checkNoSymbolicLink([{ path, mode: '120000' }]))).toEqual([
        {
          rule: 'foundations-read-whole',
          path,
          what: 'is a symbolic link.',
        },
      ]);
    },
  );

  it('passes a symbolic link outside the foundations, in a folder whose name begins the same', () => {
    expect(
      said(checkNoSymbolicLink([{ path: 'packages/foundations-x/y', mode: '120000' }])),
    ).toEqual([]);
  });

  it('passes a file under the foundations', () => {
    expect(
      said(
        checkNoSymbolicLink([{ path: 'packages/foundations/a-layer/README.md', mode: '100644' }]),
      ),
    ).toEqual([]);
  });
});

/**
 * Proves the source of `foundations-read-whole.ts`, over texts and entries each
 * case writes: which links to the foundations' README are refused, and which
 * tracked entries are refused because git tracks them as no file.
 */
import { describe, expect, it } from 'vitest';

import { checkLinks, checkTrackedAsFiles } from './foundations-read-whole.js';

const README = [
  '# A title',
  '',
  '## A good section',
  '',
  "## What's read, and why?",
  '',
  '## Step 2 of a two-part walk',
  '',
  '## Closed ##',
  '',
  '## The C# snake_case name',
  '',
  '## ',
  '',
  '## !',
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

  it.each([
    { holds: 'punctuation', anchor: 'whats-read-and-why' },
    { holds: 'a digit and a hyphen', anchor: 'step-2-of-a-two-part-walk' },
    { holds: 'a closing run of hashes', anchor: 'closed' },
    { holds: 'an underscore, and a hash in a word', anchor: 'the-c-snake_case-name' },
  ])('finds a section whose heading holds $holds by its anchor', ({ anchor }) => {
    expect(said(checkLinks(README, [source(linkTo(anchor))]))).toEqual([]);
  });

  it.each([
    'A-good-section',
    'a-good-sectionX',
    'a-good-section_old',
    'a-good-section%20x',
    'a-good-section.old',
    '',
  ])('reads the anchor "%s" whole, and refuses it', (anchor) => {
    expect(said(checkLinks(README, [source(`See ${linkTo(anchor)} for how.`)]))).toEqual([
      brokenLink(anchor),
    ]);
  });

  it('refuses a link whose anchor is still to be filled in', () => {
    expect(said(checkLinks(README, [source(linkTo('${anchor}'))]))).toEqual([brokenLink('$')]);
  });

  it.each([
    { where: 'in double quotes', write: (link: string) => `"${link}"` },
    { where: 'in single quotes', write: (link: string) => `'${link}'` },
    { where: 'in backticks', write: (link: string) => `\`${link}\`` },
    { where: 'in round brackets', write: (link: string) => `[how](${link})` },
    {
      where: 'before a line break a literal writes',
      write: (link: string) => String.raw`"${link}\n"`,
    },
    { where: 'at the end of a sentence', write: (link: string) => `See ${link}.` },
  ])('reads a link $where to its end, and no further', ({ write }) => {
    expect(said(checkLinks(README, [source(write(linkTo('a-good-section')))]))).toEqual([]);
    expect(said(checkLinks(README, [source(write(linkTo('no-such-section')))]))).toEqual([
      brokenLink('no-such-section'),
    ]);
  });

  it('judges every source, each at its own path', () => {
    const another = { path: 'tools/another-source.ts', content: linkTo('no-such-section') };

    expect(said(checkLinks(README, [source(linkTo('a-good-section')), another]))).toEqual([
      { ...brokenLink('no-such-section'), path: another.path },
    ]);
  });

  it('judges each of two links on one line', () => {
    const line = `${linkTo('a-good-section')} and ${linkTo('no-such-section')}`;

    expect(said(checkLinks(README, [source(line)]))).toEqual([brokenLink('no-such-section')]);
  });

  it.each([
    { level: 'one', anchor: 'a-title' },
    { level: 'three', anchor: 'a-smaller-heading' },
  ])('reads no heading of level $level as a section', ({ anchor }) => {
    expect(said(checkLinks(README, [source(linkTo(anchor))]))).toEqual([brokenLink(anchor)]);
  });
});

describe('checkTrackedAsFiles', () => {
  it.each([
    { path: 'packages/foundations/a-layer/README.md', mode: '120000', what: 'is a symbolic link.' },
    { path: 'packages/foundations', mode: '120000', what: 'is a symbolic link.' },
    { path: 'packages/foundations/a-layer', mode: '160000', what: 'is a submodule.' },
    { path: 'packages/foundations', mode: '160000', what: 'is a submodule.' },
  ])('refuses $path of mode $mode', ({ path, mode, what }) => {
    expect(said(checkTrackedAsFiles([{ path, mode }]))).toEqual([
      { rule: 'foundations-read-whole', path, what },
    ]);
  });

  it.each(['120000', '160000'])(
    'passes mode %s outside the foundations, in a folder whose name begins the same',
    (mode) => {
      expect(said(checkTrackedAsFiles([{ path: 'packages/foundations-x/y', mode }]))).toEqual([]);
    },
  );

  it.each(['100644', '100755'])('passes a file of mode %s under the foundations', (mode) => {
    const path = 'packages/foundations/a-layer/README.md';

    expect(said(checkTrackedAsFiles([{ path, mode }]))).toEqual([]);
  });
});

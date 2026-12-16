/**
 * Two policies that keep what is said and tracked of the foundations readable:
 * every link to their README names a section it has, and nothing of theirs is
 * tracked as a symbolic link.
 *
 * @remarks
 * Pure: the README, the sources and the tracked entries are handed in.
 *
 * @packageDocumentation
 */

import { type ScanFile } from '../../core/tracked-file-scan.js';
import { atxHeadings } from '../core-host-names/markdown-headings.js';

import { type Finding } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';

/** A link to a section of the foundations' README, its anchor captured. */
const README_LINK = /packages\/foundations\/README\.md#([a-z0-9-]+)/gu;

/** What opens the line of a level-two heading, before its text. */
const LEVEL_TWO_OPENING = /^ {0,3}##[ \t]/u;

/** What an anchor drops from its heading's text: all but letters, digits, hyphens and spaces. */
const DROPPED_FROM_AN_ANCHOR = /[^\p{L}\p{N} -]/gu;

/** The mode git gives a tracked symbolic link. */
const SYMBOLIC_LINK_MODE = '120000';

/**
 * Refuse each link to a section the README lacks.
 *
 * @param readme - The text of the foundations' README.
 * @param sources - The sources whose links are read.
 * @returns One finding for each such link, at the path of the source that holds it.
 */
export function checkLinks(readme: string, sources: readonly ScanFile[]): readonly Finding[] {
  const anchors = sectionAnchors(readme);
  return sources.flatMap(({ path, content }) =>
    [...content.matchAll(README_LINK)]
      .filter(([, anchor]) => !anchors.has(anchor))
      .map(([link]): Finding => brokenLink(path, link)),
  );
}

/**
 * Refuse the foundations' folder, and anything under it, tracked as a symbolic
 * link.
 *
 * @param entries - Tracked entries, each with the mode git lists for it.
 * @returns One finding for each such entry.
 */
export function checkNoSymbolicLink(
  entries: readonly { readonly path: string; readonly mode: string }[],
): readonly Finding[] {
  return entries
    .filter(({ path, mode }) => mode === SYMBOLIC_LINK_MODE && isOfTheFoundations(path))
    .map(({ path }): Finding => ({
      rule: 'foundations-read-whole',
      path,
      what: 'is a symbolic link.',
      cure: 'Track the file itself: the checker counts and reads what git tracks.',
    }));
}

function brokenLink(path: string, link: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path,
    what: `links to ${link}, and the README has no such section.`,
    cure: 'Write the section, or mend the link: every refusal says where its mend is explained.',
  };
}

/** Whether a path is the foundations' folder or lies under it. */
function isOfTheFoundations(path: string): boolean {
  return path === FOUNDATIONS_FOLDER || path.startsWith(`${FOUNDATIONS_FOLDER}/`);
}

/** The anchor of every level-two heading of a Markdown text, fenced code apart. */
function sectionAnchors(markdown: string): ReadonlySet<string> {
  return new Set(
    atxHeadings(markdown)
      .filter(({ text }) => LEVEL_TWO_OPENING.test(text))
      .map(({ text }) => anchorOf(text.replace(LEVEL_TWO_OPENING, ''))),
  );
}

/** A heading's anchor: its text in lower case, a hyphen for each space, other punctuation dropped. */
function anchorOf(title: string): string {
  return title.trim().toLowerCase().replaceAll(DROPPED_FROM_AN_ANCHOR, '').replaceAll(' ', '-');
}

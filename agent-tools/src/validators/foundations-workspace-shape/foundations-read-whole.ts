/**
 * Two policies that keep what is said and tracked of the foundations readable:
 * every link to their README names a section it has, and everything of theirs
 * is tracked as a file.
 *
 * @remarks
 * Pure: the README, the sources and the tracked entries are handed in.
 *
 * @packageDocumentation
 */

import { atxHeadings } from '../../core/markdown/markdown-headings.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';

/**
 * A link to a section of the foundations' README, its anchor captured.
 *
 * The anchor runs to whatever ends a link where one is written (a space, a
 * quote, a bracket, a backslash), less the punctuation of a sentence it closes.
 * So an anchor is read whole before it is judged, an empty one among them.
 */
const README_LINK =
  /packages\/foundations\/README\.md#((?:[^\s"'`\\<>()[\]{}]*[^\s"'`\\<>()[\]{}.,;:!?])?)/gu;

/** What opens the line of a level-two heading, before its text. */
const LEVEL_TWO_OPENING = /^ {0,3}##[ \t]/u;

/** The run of hashes that may close a heading, which is no part of its text. */
const CLOSING_HASHES = /(?<!#)#+$/u;

/** What an anchor drops from its heading's text: all but letters, digits, underscores, hyphens and spaces. */
const DROPPED_FROM_AN_ANCHOR = /[^\p{L}\p{N}_ -]/gu;

/** What git tracks that is no file, by the mode it lists: nothing under such an entry is tracked here. */
const TRACKED_AS_NO_FILE: ReadonlyMap<string, string> = new Map([
  ['120000', 'a symbolic link'],
  ['160000', 'a submodule'],
]);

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
 * link or a submodule.
 *
 * @param entries - Tracked entries, each with the mode git lists for it.
 * @returns One finding for each such entry.
 */
export function checkTrackedAsFiles(
  entries: readonly { readonly path: string; readonly mode: string }[],
): readonly Finding[] {
  return entries
    .filter(({ path }) => isOfTheFoundations(path))
    .flatMap(({ path, mode }): readonly Finding[] => {
      const trackedAs = TRACKED_AS_NO_FILE.get(mode);
      return trackedAs === undefined ? [] : [trackedAsNoFile(path, trackedAs)];
    });
}

function trackedAsNoFile(path: string, trackedAs: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path,
    what: `is ${trackedAs}.`,
    cure: 'Track the file itself: the checker counts and reads what git tracks.',
  };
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

/** The anchor of every level-two heading of a Markdown text that has one, fenced code apart. */
function sectionAnchors(markdown: string): ReadonlySet<string> {
  return new Set(
    atxHeadings(markdown)
      .filter(({ text }) => LEVEL_TWO_OPENING.test(text))
      .map(({ text }) => anchorOf(text.replace(LEVEL_TWO_OPENING, '')))
      .filter((anchor) => anchor !== ''),
  );
}

/** A heading's anchor: its text in lower case, a hyphen for each space, other punctuation dropped. */
function anchorOf(title: string): string {
  return title
    .trim()
    .replace(CLOSING_HASHES, '')
    .trim()
    .toLowerCase()
    .replaceAll(DROPPED_FROM_AN_ANCHOR, '')
    .replaceAll(' ', '-');
}

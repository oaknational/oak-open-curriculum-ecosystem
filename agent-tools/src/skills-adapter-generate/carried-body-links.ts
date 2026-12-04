/**
 * Relative links in a canonical body carried into an adapter.
 *
 * A canonical writes its links from its own directory under
 * `.agent/skills/`. An adapter that carries the body sits elsewhere
 * (`.claude/skills/<prefix><id>/` or `.agents/skills/<prefix><id>/`), where the same relative path
 * names a different file or none. Every relative inline link is therefore
 * resolved against the canonical's directory and written again as the path
 * from the adapter's directory to the SAME file. That holds for links into
 * the skill's own `references/` too: they point at the canonical tree, the
 * single source, never at the copy carried beside the adapter.
 *
 * Left exactly as written:
 *
 * - a link with a scheme (`https://…`, `mailto:…`), a bare `#fragment`, an
 *   absolute path, and an angle-bracket link;
 * - a link that resolves above the repository root, which no path from the
 *   adapter can name any better;
 * - everything inside a fenced code block or an inline code span, where a
 *   link is an example and not a reference;
 * - reference-style definitions, titled links and links whose target holds
 *   a space, none of which the shared inline-link pattern reads.
 *
 * Fences and code spans are read line by line: a fence opens on a line of
 * three or more backticks or tildes and closes on a bare line of at least
 * as many of the same character; a code span opens and closes on one line.
 * A code span that runs over a line break is read as text, so a link
 * inside one is re-pointed; an indented (four-space) code block is read as
 * text for the same reason. Both are named bounds, not silent ones: the
 * re-pointed link still names the file the canonical named.
 *
 * Pure: both directories are repository-relative POSIX paths, and nothing
 * here reads the filesystem. Whether a target exists is not this module's
 * question.
 */
import { posix } from 'node:path';

import { INLINE_LINK, isRelativePath, splitFragment } from '../core/markdown-inline-links.js';

/** A canonical body and the two directories its links are read from and written for. */
export interface CarriedBody {
  /** The canonical's body, as written. */
  readonly body: string;
  /** The canonical's directory, relative to the repository root, POSIX form. */
  readonly canonicalDir: string;
  /** The adapter's directory, relative to the repository root, POSIX form. */
  readonly adapterDir: string;
}

type LinkDirectories = Pick<CarriedBody, 'canonicalDir' | 'adapterDir'>;

/** A URI scheme at the start of a link target (`mailto:`, `https:`), which the shared relative-path test only sees when `//` follows. */
const SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/u;

interface Fence {
  readonly character: '`' | '~';
  readonly length: number;
  /** Nothing but whitespace follows the fence characters: the only form that closes a fence. */
  readonly bare: boolean;
}

interface Span {
  readonly start: number;
  readonly end: number;
}

/** How many times the character repeats at the start of the text. */
function leadingRunLength(text: string, character: string): number {
  let length = 0;
  while (text[length] === character) {
    length += 1;
  }
  return length;
}

/** The fence of one character the text starts with: three or more of it. A backtick fence's info string holds no backtick, which is what tells it from inline code at the start of a line. */
function fenceOfCharacter(text: string, character: Fence['character']): Fence | undefined {
  const length = leadingRunLength(text, character);
  const rest = text.slice(length);
  if (length < 3 || (character === '`' && rest.includes('`'))) {
    return undefined;
  }
  return { character, length, bare: rest.trim() === '' };
}

/** The fence a line would open or close, at any indentation, or nothing when it is no fence line. */
function fenceOf(line: string): Fence | undefined {
  const text = line.trimStart();
  return fenceOfCharacter(text, '`') ?? fenceOfCharacter(text, '~');
}

/** Whether a fence line closes the open fence: bare, the same character, at least as long. */
function closesFence(line: Fence | undefined, open: Fence): boolean {
  return (
    line !== undefined &&
    line.bare &&
    line.character === open.character &&
    line.length >= open.length
  );
}

/** The inline code spans among a line's backtick runs: each opens at a run and closes at the next run of the same length; a run with no such partner is text. */
function codeSpans(runs: readonly Span[]): readonly Span[] {
  const [open, ...rest] = runs;
  if (open === undefined) {
    return [];
  }
  const closeAt = rest.findIndex((run) => run.end - run.start === open.end - open.start);
  const close = rest[closeAt];
  return close === undefined
    ? codeSpans(rest)
    : [{ start: open.start, end: close.end }, ...codeSpans(rest.slice(closeAt + 1))];
}

/** One link target as the adapter must write it, or nothing when it is left as written. */
function repointedTarget(target: string, directories: LinkDirectories): string | undefined {
  if (!isRelativePath(target) || SCHEME.test(target)) {
    return undefined;
  }
  const { path, fragment } = splitFragment(target);
  const resolved = posix.normalize(posix.join(directories.canonicalDir, path));
  if (resolved === '..' || resolved.startsWith('../')) {
    return undefined;
  }
  const fromAdapter = posix.relative(directories.adapterDir, resolved);
  const directoryMark = path.endsWith('/') ? '/' : '';
  return `${fromAdapter === '' ? '.' : fromAdapter}${directoryMark}${fragment}`;
}

/** A stretch of text outside any code, every relative link in it re-pointed. */
function repointText(text: string, directories: LinkDirectories): string {
  return text.replaceAll(INLINE_LINK, (link: string, target: string) => {
    const repointed = repointedTarget(target, directories);
    return repointed === undefined ? link : `](${repointed})`;
  });
}

/** One line outside any fence: its inline code spans kept, the text between them re-pointed. */
function repointLine(line: string, directories: LinkDirectories): string {
  const runs = [...line.matchAll(/`+/gu)].map((run) => ({
    start: run.index,
    end: run.index + run[0].length,
  }));
  let repointed = '';
  let cursor = 0;
  for (const span of codeSpans(runs)) {
    repointed += repointText(line.slice(cursor, span.start), directories);
    repointed += line.slice(span.start, span.end);
    cursor = span.end;
  }
  return repointed + repointText(line.slice(cursor), directories);
}

/**
 * Re-point a carried canonical body's relative links so each names, from
 * the adapter's directory, the file it named from the canonical's.
 *
 * @param carried - The body and the two directories.
 * @returns The body with its relative inline links re-pointed; every other byte as written.
 *
 * @example
 * ```ts
 * repointCarriedBodyLinks({
 *   body: 'See [the rule](../../../rules/a-rule.md).',
 *   canonicalDir: '.agent/skills/planning/plan',
 *   adapterDir: '.claude/skills/oak-plan',
 * });
 * // 'See [the rule](../../../.agent/rules/a-rule.md).'
 * ```
 */
export function repointCarriedBodyLinks(carried: CarriedBody): string {
  const lines: string[] = [];
  let openFence: Fence | undefined;
  for (const line of carried.body.split('\n')) {
    const fence = fenceOf(line);
    if (openFence !== undefined) {
      openFence = closesFence(fence, openFence) ? undefined : openFence;
      lines.push(line);
    } else if (fence !== undefined) {
      openFence = fence;
      lines.push(line);
    } else {
      lines.push(repointLine(line, carried));
    }
  }
  return lines.join('\n');
}

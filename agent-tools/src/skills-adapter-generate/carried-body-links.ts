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
 * A link is read in each form markdown gives it: inline, inline with a
 * title, inline in angle brackets (where the target may hold a space), and
 * a reference definition on its own line. The title and brackets are kept.
 *
 * Left exactly as written:
 *
 * - a link with a scheme (`https://…`, `mailto:…`), a bare `#fragment`, and
 *   an absolute path;
 * - a link that resolves above the repository root, which no path from the
 *   adapter can name any better;
 * - everything inside a fenced code block or an inline code span, where a
 *   link is an example and not a reference;
 * - a footnote definition, which is prose and no link.
 *
 * Fences (`code-fences.ts`) and code spans are read line by line; a code
 * span opens and closes on one line.
 * A code span that runs over a line break is read as text, so a link
 * inside one is re-pointed; an indented (four-space) code block is read as
 * text for the same reason. Both are named bounds, not silent ones: the
 * re-pointed link still names the file the canonical named.
 *
 * A supporting file carried beside the adapter has its links re-pointed by
 * the same reading (`carried-file-links.ts`), through
 * {@link repointRelativeLinks}: it gives its own two directories and says
 * where each linked file sits for the adapter's reader.
 *
 * Pure: both directories are repository-relative POSIX paths, and nothing
 * here reads the filesystem. Whether a target exists is not this module's
 * question. A test that asks it reads the same links through
 * `relativeLinkTargets`, so it sees what the generator sees.
 */
import { posix } from 'node:path';

import { isRelativePath, splitFragment } from '../core/markdown-inline-links.js';

import { mapLinesOutsideFences } from './code-fences.js';

/** A canonical body and the two directories its links are read from and written for. */
export interface CarriedBody {
  /** The canonical's body, as written. */
  readonly body: string;
  /** The canonical's directory, relative to the repository root, POSIX form. */
  readonly canonicalDir: string;
  /** The adapter's directory, relative to the repository root, POSIX form. */
  readonly adapterDir: string;
}

/**
 * Where the file a link names sits for the relocated text's reader. Called
 * once for each relative link that resolves inside the base, in document
 * order.
 *
 * @param resolved - The file the link names where it was written, relative to the repository root, POSIX form, no trailing slash.
 * @param target - The link's target as written, fragment included, for a caller that reports the link.
 * @returns The path the link must name, from the same base as `toDir`; nothing when the link stays as written.
 */
export type LinkPlacement = (resolved: string, target: string) => string | undefined;

/**
 * A markdown text, the directory its links were written from, and the one
 * they are written again for. `toDir` and what `placeOf` returns share one
 * base, which need not be the repository root: the skill eval projector
 * gives both relative to its plugin.
 */
export interface RelocatedText {
  readonly text: string;
  /** The directory the text's links were written from, relative to the repository root, POSIX form. */
  readonly fromDir: string;
  /** The directory the text now sits in, POSIX form, from the base `placeOf` answers in. */
  readonly toDir: string;
  readonly placeOf: LinkPlacement;
}

type LinkDirectories = Omit<RelocatedText, 'text'>;

/** A URI scheme at the start of a link target (`mailto:`, `https:`), which the shared relative-path test only sees when `//` follows. */
const SCHEME = /^[A-Za-z][A-Za-z0-9+.-]*:/u;

interface Span {
  readonly start: number;
  readonly end: number;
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

/** An inline link's destination, bare or in angle brackets, and the title that may follow it. */
const INLINE_DESTINATION = /\]\((<[^<>]*>|[^)\s]+)(\s+(?:"[^"]*"|'[^']*'))?\)/gu;

/** A reference definition on its own line: the label, the destination, and whatever follows. A footnote's label opens with a caret and is no link. */
const REFERENCE_DEFINITION = /^( {0,3}\[(?!\^)[^\]]+\]:[ \t]*)(<[^<>]*>|\S+)(\s[\s\S]*)?$/u;

/** What a relative link target becomes; nothing when it stays as written. */
type TargetMap = (target: string) => string | undefined;

/** Whether a link target is a path relative to the file that holds it. */
function isRelativeTarget(target: string): boolean {
  return isRelativePath(target) && !SCHEME.test(target);
}

/** A destination with its relative target mapped, its angle brackets kept; nothing when it stays as written. */
function mapDestination(destination: string, map: TargetMap): string | undefined {
  const angled = destination.startsWith('<') && destination.endsWith('>');
  const target = angled ? destination.slice(1, -1) : destination;
  const mapped = isRelativeTarget(target) ? map(target) : undefined;
  if (mapped === undefined) {
    return undefined;
  }
  return angled ? `<${mapped}>` : mapped;
}

/** One relative link target as the adapter must write it, or nothing when it is left as written. */
function repointedTarget(target: string, directories: LinkDirectories): string | undefined {
  const { path, fragment } = splitFragment(target);
  const resolved = posix.normalize(posix.join(directories.fromDir, path));
  if (resolved === '..' || resolved.startsWith('../')) {
    return undefined;
  }
  const placed = directories.placeOf(resolved.replace(/\/$/u, ''), target);
  if (placed === undefined) {
    return undefined;
  }
  const fromAdapter = posix.relative(directories.toDir, placed);
  const directoryMark = path.endsWith('/') ? '/' : '';
  return `${fromAdapter === '' ? '.' : fromAdapter}${directoryMark}${fragment}`;
}

/** A stretch of text outside any code, every relative inline link in it mapped. */
function mapText(text: string, map: TargetMap): string {
  return text.replaceAll(INLINE_DESTINATION, (link: string, destination: string, title = '') => {
    const mapped = mapDestination(destination, map);
    return mapped === undefined ? link : `](${mapped}${String(title)})`;
  });
}

/** One line outside any fence: a reference definition's target mapped, or its inline code spans kept and the links between them mapped. */
function mapLine(line: string, map: TargetMap): string {
  const definition = REFERENCE_DEFINITION.exec(line);
  if (definition !== null) {
    const [, label = '', destination = '', rest = ''] = definition;
    return `${label}${mapDestination(destination, map) ?? destination}${rest}`;
  }
  const runs = [...line.matchAll(/`+/gu)].map((run) => ({
    start: run.index,
    end: run.index + run[0].length,
  }));
  let repointed = '';
  let cursor = 0;
  for (const span of codeSpans(runs)) {
    repointed += mapText(line.slice(cursor, span.start), map);
    repointed += line.slice(span.start, span.end);
    cursor = span.end;
  }
  return repointed + mapText(line.slice(cursor), map);
}

/**
 * The relative link targets of a markdown text, read as the generator
 * reads them: every form it re-points, and nothing inside code.
 *
 * @param text - A markdown text.
 * @returns Each target as written, without brackets or title, in order.
 */
export function relativeLinkTargets(text: string): readonly string[] {
  const targets: string[] = [];
  const note: TargetMap = (target) => {
    targets.push(target);
    return undefined;
  };
  mapLinesOutsideFences(text, (line) => mapLine(line, note));
  return targets;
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
  return repointRelativeLinks({
    text: carried.body,
    fromDir: carried.canonicalDir,
    toDir: carried.adapterDir,
    placeOf: (resolved) => resolved,
  });
}

/**
 * Re-point a relocated markdown text's relative links: each is resolved
 * from the directory it was written in, placed, and written again as the
 * path from the directory the text now sits in.
 *
 * @param relocated - The text, its two directories, and where each linked file sits for the reader.
 * @returns The text with its relative links re-pointed; every other byte as written.
 */
export function repointRelativeLinks(relocated: RelocatedText): string {
  const repoint: TargetMap = (target) => repointedTarget(target, relocated);
  return mapLinesOutsideFences(relocated.text, (line) => mapLine(line, repoint)).join('\n');
}

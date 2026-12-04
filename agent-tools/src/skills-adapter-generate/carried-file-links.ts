/**
 * Relative links in a supporting file carried beside an adapter.
 *
 * A carried file keeps its place below the skill (`references/method.md`),
 * but the skill's directory moves from the canonical tree to the adapter's
 * (`.claude/skills/<prefix><id>/` or `.agents/skills/<prefix><id>/`), at
 * another depth. A relative link copied as written would name a different
 * file from there, or none. Every relative link in a carried markdown file
 * is therefore resolved from the canonical file's own directory and
 * written again from the carried copy's:
 *
 * - a link to the skill's own canonical names the adapter's skill file,
 *   the same skill as the reader of the carried copy has it;
 * - a link to a file carried with it (the skill's `assets/`, `references/`
 *   or `scripts/`) is left exactly as written, since both files moved
 *   together and the carried neighbour is the one beside the reader;
 * - any other link names the SAME repository file from the carried copy's
 *   directory, as a carried body's links do (`carried-body-links.ts`):
 *   another skill's canonical or references, a rule, a file of this skill
 *   that is not carried.
 *
 * The links are read by the carried body's own reader, so the forms that
 * are re-pointed and the ones left as written (a scheme, a bare fragment,
 * an absolute path, code) are the same in both.
 *
 * Only markdown text is touched. A carried file with another extension, a
 * markdown file that is not valid UTF-8, and one with no link to re-point
 * are returned as the very bytes given, so everything else is still
 * carried byte for byte.
 *
 * Pure: every path is repository-relative POSIX, and nothing here reads
 * the filesystem. The generator and the drift checker both take their
 * carried content from {@link carriedContentFor}, so what one writes is
 * what the other expects.
 */
import { posix } from 'node:path';

import { skillLinkDirectories, type AdapterSurface } from './adapter-render.js';
import { ADAPTER_ENTRY_FILENAME, CARRIED_DIRECTORY_NAMES } from './carriage-walk.js';
import type { CarriedContent } from './carriage-compare.js';
import { repointRelativeLinks, type LinkPlacement } from './carried-body-links.js';
import type { ParsedCanonical } from './discovery.js';

/** A skill's canonical and adapter directories, and the name of its canonical file. */
export interface CarriedSkill {
  /** The canonical's directory, relative to the repository root, POSIX form. */
  readonly canonicalDir: string;
  /** The adapter's directory, relative to the repository root, POSIX form. */
  readonly adapterDir: string;
  /** The canonical's filename, in its own directory. */
  readonly canonicalFilename: string;
}

/** A carried markdown file's text and its place below the skill. */
export interface CarriedFile extends CarriedSkill {
  /** The file's text, as the canonical wrote it. */
  readonly text: string;
  /** The file's path below the skill's directory, POSIX form (`references/method.md`). */
  readonly relativePath: string;
}

/** Whether a repository path sits in, or is, one of a skill's carried directories. */
function isCarriedWith(resolved: string, canonicalDir: string): boolean {
  return CARRIED_DIRECTORY_NAMES.some((name) => {
    const carriedDir = posix.join(canonicalDir, name);
    return resolved === carriedDir || resolved.startsWith(`${carriedDir}/`);
  });
}

/** Where a file linked from one of a skill's carried files sits for the adapter's reader. */
function placementFor(skill: CarriedSkill): LinkPlacement {
  const canonical = posix.join(skill.canonicalDir, skill.canonicalFilename);
  return (resolved) => {
    if (resolved === canonical) {
      return posix.join(skill.adapterDir, ADAPTER_ENTRY_FILENAME);
    }
    return isCarriedWith(resolved, skill.canonicalDir) ? undefined : resolved;
  };
}

/**
 * Re-point a carried markdown file's relative links so each names, from
 * the carried copy's directory, the file the adapter's reader is meant to
 * reach.
 *
 * @param carried - The file's text, its place below the skill, and the skill's two directories.
 * @returns The text with its relative links re-pointed; every other byte as written.
 *
 * @example
 * ```ts
 * repointCarriedFileLinks({
 *   text: 'Part of [the skill](../SKILL-CANONICAL.md); see [the rule](../../../../rules/a-rule.md).',
 *   relativePath: 'references/method.md',
 *   canonicalDir: '.agent/skills/planning/plan',
 *   adapterDir: '.claude/skills/oak-plan',
 *   canonicalFilename: 'SKILL-CANONICAL.md',
 * });
 * // 'Part of [the skill](../SKILL.md); see [the rule](../../../../.agent/rules/a-rule.md).'
 * ```
 */
export function repointCarriedFileLinks(carried: CarriedFile): string {
  const below = posix.dirname(carried.relativePath);
  return repointRelativeLinks({
    text: carried.text,
    fromDir: posix.join(carried.canonicalDir, below),
    toDir: posix.join(carried.adapterDir, below),
    placeOf: placementFor(carried),
  });
}

/** A carried file's text when it is valid UTF-8, a byte-order mark kept in it; nothing otherwise. */
function utf8Text(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

/**
 * The bytes each of a skill's carried files must hold beside its adapter.
 *
 * @param skill - The skill's two directories and its canonical's filename.
 * @returns For a carried file's path below the skill and its canonical bytes, the bytes to carry: a markdown file's with its links re-pointed, anything else the very bytes given.
 */
export function carriedContent(skill: CarriedSkill): CarriedContent {
  return (relativePath, canonical) => {
    const text = relativePath.endsWith('.md') ? utf8Text(canonical) : undefined;
    if (text === undefined) {
      return canonical;
    }
    const repointed = repointCarriedFileLinks({ text, relativePath, ...skill });
    return repointed === text ? canonical : new TextEncoder().encode(repointed);
  };
}

/**
 * The carried content of one canonical's supporting files on one surface:
 * the single source the generator writes from and the checker compares
 * against.
 *
 * @param parsed - The canonical.
 * @param prefix - The owned-skill prefix the projection name carries.
 * @param surface - Which surface the adapter is for.
 * @returns The bytes each carried file must hold on that surface.
 */
export function carriedContentFor(
  parsed: Pick<ParsedCanonical, 'id' | 'relativeDir' | 'canonicalFilename'>,
  prefix: string,
  surface: AdapterSurface,
): CarriedContent {
  return carriedContent({
    ...skillLinkDirectories(parsed, prefix, surface),
    canonicalFilename: parsed.canonicalFilename,
  });
}

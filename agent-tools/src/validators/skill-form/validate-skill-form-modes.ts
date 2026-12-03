/**
 * The modes a skill declares, and the standards the declaration is held to.
 *
 * @remarks
 * The estate's rule (`.agent/rules/skill-naming-and-description-quality.md`)
 * gives a skill's `description` 250 characters, and 400 where the skill has
 * several modes: one skill that answers several distinct requests, each by its
 * own reference file. A skill says so in its frontmatter, under the
 * specification's free `metadata` map: `metadata.modes` holds the path of each
 * mode's file, relative to the skill's directory, separated by white space.
 *
 * The declaration is recomputed and never taken on its word. A mode's path is
 * a Markdown file under the skill's `references/` folder, written in its
 * plainest form: `references/write.md`, never `./references/write.md`, never
 * a path with `..` or a backslash, and never the canonical file or an eval
 * file. The longer bound is given only where two or more different paths are
 * declared and every one of them is a regular file. Two paths that differ
 * only in letter case are one path, since some file systems hold them as one
 * file. A declaration that falls short is itself a finding, so a skill cannot
 * claim the longer bound by naming a file twice or one that is not there.
 *
 * Two things are not guarded. A folder under `references/` that is a link to
 * a folder elsewhere is followed, since only the last entry of a path is
 * probed; the estate holds no such link. A declared path that runs through a
 * regular file (`references/a.md/b.md`) fails its probe, and the scan is
 * refused with the path named.
 *
 * Nothing in this module reads a file. The readings
 * (`validate-skill-form-readings.ts`) probe each declared path.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { SkillFormFinding } from './validate-skill-form-finding.js';

/** The `metadata` key a skill declares its modes under. */
const MODES_METADATA_KEY = 'modes';

/** The fewest different declared modes that make a skill one with several modes. */
const FEWEST_MODES = 2;

/** The folder of a skill that holds its mode files, with the slash after it. */
const MODES_FOLDER_PREFIX = 'references/';

/** The ending of a mode file's name. */
const MODE_FILE_ENDING = '.md';

/**
 * What is at the path one declared mode names: the kind of entry the probe
 * found, or `not-a-mode-path` for a path that is not a plain Markdown path
 * under `references/`, which is never probed.
 */
export type ModeEntryKind = 'file' | 'directory' | 'other' | 'absent' | 'not-a-mode-path';

/** One path a skill declares as a mode, with what is at it. */
export interface DeclaredMode {
  /** The path as declared, relative to the skill's directory. */
  readonly path: string;
  /** What is at the path. */
  readonly found: ModeEntryKind;
}

/** What a skill's frontmatter declares under `metadata.modes`: nothing, or its paths in order. */
export type ModesObservation =
  | { readonly kind: 'none-declared' }
  | { readonly kind: 'declared'; readonly entries: readonly DeclaredMode[] };

/**
 * The paths a frontmatter's `metadata` declares as modes.
 *
 * @param metadata - The frontmatter's `metadata` map, or `undefined` where it has none.
 * @returns The declared paths in order, empty where the key holds only white
 * space, or `undefined` where the map has no `modes` key.
 */
export function declaredModePaths(
  metadata: Readonly<Record<string, string>> | undefined,
): readonly string[] | undefined {
  const value = metadata?.[MODES_METADATA_KEY];
  if (value === undefined) {
    return undefined;
  }
  return value.split(/\s+/u).filter((path) => path.length > 0);
}

/**
 * Whether a declared path is one a mode file can have: a Markdown file under
 * the skill's `references/` folder, written in its plainest form.
 *
 * @param path - The path as declared.
 * @returns `false` for a path outside `references/`, one that does not end
 * `.md`, one that holds a backslash, and one that normalising would change
 * (a `.` or `..` segment, a doubled or trailing slash).
 */
export function isModePath(path: string): boolean {
  return (
    path.startsWith(MODES_FOLDER_PREFIX) &&
    path.endsWith(MODE_FILE_ENDING) &&
    !path.includes('\\') &&
    posix.normalize(path) === path
  );
}

/** How many different paths a declaration names, letter case set aside. */
function countDistinctPaths(entries: readonly DeclaredMode[]): number {
  return new Set(entries.map((entry) => entry.path.toLowerCase())).size;
}

/**
 * Whether a skill has several modes: it declares two or more different paths,
 * and each is a regular file under its `references/` folder.
 *
 * @param modes - What the skill declares.
 * @returns `true` where the longer description bound applies.
 */
export function hasSeveralModes(modes: ModesObservation): boolean {
  return (
    modes.kind === 'declared' &&
    countDistinctPaths(modes.entries) >= FEWEST_MODES &&
    modes.entries.every((entry) => entry.found === 'file')
  );
}

/** What was found at a declared path, in a finding's words. */
const FOUND_IN_WORDS: Readonly<Record<Exclude<ModeEntryKind, 'file'>, string>> = {
  absent: 'nothing is there',
  directory: 'a directory',
  other: 'neither a regular file nor a directory',
  'not-a-mode-path': 'not a plain `.md` path under `references/`',
};

/**
 * The findings on a skill's declared modes.
 *
 * @param file - The canonical file, relative to the repository root.
 * @param modes - What the skill declares.
 * @returns The findings, the count before the files. Empty where the skill
 * declares no modes.
 */
export function findModesFindings(file: string, modes: ModesObservation): SkillFormFinding[] {
  if (modes.kind === 'none-declared') {
    return [];
  }
  const findings: SkillFormFinding[] = [];
  const distinct = countDistinctPaths(modes.entries);
  if (distinct < FEWEST_MODES) {
    findings.push({
      file,
      standard: 'modes-at-least-two',
      measured: `${String(distinct)} different path(s) declared in \`metadata.modes\``,
      limit: 'two or more different paths, separated by white space, or no `modes` key at all',
    });
  }
  const notFiles = modes.entries.flatMap((entry) =>
    entry.found === 'file' ? [] : [`${entry.path} (${FOUND_IN_WORDS[entry.found]})`],
  );
  if (notFiles.length > 0) {
    findings.push({
      file,
      standard: 'modes-are-files',
      measured: notFiles.join(', '),
      limit: "each path in `metadata.modes` a regular `.md` file under the skill's `references/`",
    });
  }
  return findings;
}

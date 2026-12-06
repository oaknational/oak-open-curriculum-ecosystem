/**
 * What the skill-form validator reads through its file view: the estate's
 * skill prefix, and the observation of one skill.
 *
 * @remarks
 * The file view distinguishes failure from absence on every call, and every
 * reading here carries a failure back as its error. Nothing is read as absent
 * because it could not be read.
 *
 * The skill prefix is the value the estate declares in `.agent/family/host.json`
 * (`skill_prefix`). The family conformance validator holds the root
 * `skills:check` and `skills:generate` scripts, which hand the adapter
 * generator its prefix, to that same value, so it is the prefix the adapters
 * are generated with. It is read here through the family's own guard for that
 * file (`compileFamilySchemas` and `validateWithSchema` in
 * `validators/family-conformance/family-conformance-manifest.ts`), which is
 * compiled from the family schema document; both files are therefore read.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { parseJsonTextResult } from '../../core/json.js';
import type { FrontmatterRead } from '../../skills-adapter-generate/canonical-frontmatter.js';
import type { FsRead } from '../../skills-adapter-generate/carriage-fs.js';
import { parseFrontmatter } from '../../skills-adapter-generate/canonical-document.js';
import {
  compileFamilySchemas,
  FAMILY_CONFORMANCE_SCHEMA_REL_PATH,
  HOST_VALUES_REL_PATH,
  validateWithSchema,
} from '../family-conformance/family-conformance-manifest.js';

import {
  evalsDirectoryOf,
  evalsFileOf,
  triggersFileOf,
  type EvalsObservation,
} from './validate-skill-form-evals.js';
import {
  declaredModePaths,
  isModePath,
  type DeclaredMode,
  type ModesObservation,
} from './validate-skill-form-modes.js';
import { countRetainedResults } from './validate-skill-form-results.js';
import { measureCanonicalSize } from './validate-skill-form-size.js';
import type { SkillObservation } from './validate-skill-form-standards.js';

/**
 * The file view the validator reads through.
 *
 * @remarks
 * Every path is relative to the repository root and written with forward
 * slashes; the entry file joins it to the root for the host. Each method
 * answers with the value or with a typed failure, and absence is a value.
 */
export interface SkillFormFs {
  /** The names of the directories directly inside a directory; none when it is absent. */
  listSubdirectoryNames(relativeDirectory: string): Promise<FsRead<readonly string[]>>;
  /** What an entry is, a link never followed; `absent` when nothing is there. */
  entryKind(relativePath: string): Promise<FsRead<'file' | 'directory' | 'other' | 'absent'>>;
  /** The text of a regular file; `undefined` when no regular file is at the path. */
  readRegularFileText(relativePath: string): Promise<FsRead<string | undefined>>;
}

/** The one read the skill prefix needs of the file view: a regular file's text. */
type RegularFileReader = Pick<SkillFormFs, 'readRegularFileText'>;

/** The text of a file the scan cannot be made without, or why it was not read. */
async function readRequiredText(
  fs: RegularFileReader,
  relativePath: string,
): Promise<Result<string, string>> {
  const read = await fs.readRegularFileText(relativePath);
  if (read.kind === 'failure') {
    return err(read.message);
  }
  if (read.value === undefined) {
    return err(`${relativePath}: no regular file is there to read (a link is not followed)`);
  }
  return ok(read.value);
}

/** A JSON document the scan cannot be made without, or why it was not read. */
async function readRequiredJson(
  fs: RegularFileReader,
  relativePath: string,
): Promise<Result<unknown, string>> {
  const text = await readRequiredText(fs, relativePath);
  if (!text.ok) {
    return text;
  }
  const parsed = parseJsonTextResult(text.value, relativePath);
  return parsed.ok ? parsed : err(parsed.error.message);
}

/**
 * The estate's skill prefix, as `.agent/family/host.json` declares it.
 *
 * @param fs - The file view to read the estate through. Only the text of a
 * regular file is read, so a caller that holds no more than that (the
 * `skill-use` topic, which reads the same prefix) can pass it.
 * @returns The prefix, or why it could not be read: a file that failed to
 * read or is not there, text that is not JSON, a schema document that does
 * not compile, or host values the family's guard refuses.
 */
export async function readSkillPrefix(fs: RegularFileReader): Promise<Result<string, string>> {
  const schemaDocument = await readRequiredJson(fs, FAMILY_CONFORMANCE_SCHEMA_REL_PATH);
  if (!schemaDocument.ok) {
    return schemaDocument;
  }
  const hostDocument = await readRequiredJson(fs, HOST_VALUES_REL_PATH);
  if (!hostDocument.ok) {
    return hostDocument;
  }
  const guards = compileFamilySchemas(schemaDocument.value);
  if (!guards.ok) {
    return err(`${FAMILY_CONFORMANCE_SCHEMA_REL_PATH}: ${guards.error.message}`);
  }
  const host = validateWithSchema(guards.value.host, hostDocument.value, HOST_VALUES_REL_PATH);
  return host.ok ? ok(host.value.skill_prefix) : err(host.error.message);
}

/** What a skill's directory holds under the name `evals`, or why it could not be read. */
async function observeEvals(
  fs: SkillFormFs,
  canonicalPath: string,
): Promise<Result<EvalsObservation, string>> {
  const entry = await fs.entryKind(evalsDirectoryOf(canonicalPath));
  if (entry.kind === 'failure') {
    return err(entry.message);
  }
  if (entry.value === 'absent') {
    return ok({ kind: 'no-evals-entry' });
  }
  if (entry.value !== 'directory') {
    return ok({ kind: 'evals-not-a-folder', found: entry.value });
  }
  const file = await fs.readRegularFileText(evalsFileOf(canonicalPath));
  if (file.kind === 'failure') {
    return err(file.message);
  }
  if (file.value === undefined) {
    return ok({ kind: 'evals-json-absent' });
  }
  const triggersText = await readOptionalTriggersText(fs, triggersFileOf(canonicalPath));
  if (!triggersText.ok) {
    return triggersText;
  }
  const retainedResultCount = await countRetainedResults(fs, evalsDirectoryOf(canonicalPath));
  if (!retainedResultCount.ok) {
    return retainedResultCount;
  }
  return ok({
    kind: 'evals-json',
    text: file.value,
    triggersText: triggersText.value,
    retainedResultCount: retainedResultCount.value,
  });
}

/**
 * The text of a skill's trigger file, `undefined` where nothing is at its
 * path, or why it could not be read. An entry there that is not a regular file
 * cannot be judged, so the scan is refused. A directory there fails the eval
 * runner's load too.
 */
async function readOptionalTriggersText(
  fs: SkillFormFs,
  triggersPath: string,
): Promise<Result<string | undefined, string>> {
  const entry = await fs.entryKind(triggersPath);
  if (entry.kind === 'failure') {
    return err(entry.message);
  }
  if (entry.value === 'absent') {
    return ok(undefined);
  }
  return readRequiredText(fs, triggersPath);
}

/**
 * The modes a skill's frontmatter declares, each path probed inside the
 * skill's directory, or why a probe failed. A path that is not a mode path
 * is not probed. A frontmatter the reader refused declares nothing here: its
 * refusal is already a finding.
 */
async function observeModes(
  fs: SkillFormFs,
  canonicalPath: string,
  frontmatter: FrontmatterRead,
): Promise<Result<ModesObservation, string>> {
  const paths = frontmatter.ok ? declaredModePaths(frontmatter.value.metadata) : undefined;
  if (paths === undefined) {
    return ok({ kind: 'none-declared' });
  }
  const entries: DeclaredMode[] = [];
  for (const path of paths) {
    if (!isModePath(path)) {
      entries.push({ path, found: 'not-a-mode-path' });
      continue;
    }
    const entry = await fs.entryKind(posix.join(posix.dirname(canonicalPath), path));
    if (entry.kind === 'failure') {
      return err(entry.message);
    }
    entries.push({ path, found: entry.value });
  }
  return ok({ kind: 'declared', entries });
}

/**
 * What was read about one skill.
 *
 * @param fs - The file view to read the estate through.
 * @param canonicalPath - The skill's canonical file, relative to the repository root.
 * @returns The observation, or why the skill could not be read: a read or a
 * probe that failed, or a canonical file or a trigger file that is not a
 * regular file.
 */
export async function observeSkill(
  fs: SkillFormFs,
  canonicalPath: string,
): Promise<Result<SkillObservation, string>> {
  const canonical = await readRequiredText(fs, canonicalPath);
  if (!canonical.ok) {
    return canonical;
  }
  const evals = await observeEvals(fs, canonicalPath);
  if (!evals.ok) {
    return evals;
  }
  const frontmatter = parseFrontmatter(canonical.value);
  const modes = await observeModes(fs, canonicalPath, frontmatter);
  if (!modes.ok) {
    return modes;
  }
  return ok({
    canonicalPath,
    frontmatter,
    modes: modes.value,
    size: measureCanonicalSize(canonical.value),
    evals: evals.value,
  });
}

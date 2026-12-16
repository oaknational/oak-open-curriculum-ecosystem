/**
 * What the policies over the foundations read of a manifest: the package's
 * name, the names its dependency fields list, and whether each is the name of
 * the package that is installed.
 *
 * @remarks
 * The policies judge a dependency by its name, so a specifier that puts another
 * package behind a name, or a folder, would pass them all. Each such specifier
 * is kept with the name it stands beside.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import { isJsonObject, parseJsonTextResult, type JsonObject } from '../../core/json.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

const DEVELOPMENT_FIELD = 'devDependencies';

/** The fields by which a manifest lists another package. */
const DEPENDENCY_FIELDS = [
  'dependencies',
  DEVELOPMENT_FIELD,
  'peerDependencies',
  'optionalDependencies',
] as const;

/** What opens a specifier that gives the package another name or a path, whatever follows. */
const RENAMING_PROTOCOLS = ['npm:', 'link:', 'file:', 'portal:'];

/** What opens a specifier that resolves to a workspace of the repository. */
const WORKSPACE_PROTOCOL = 'workspace:';

/** What may stand before a version in a range, or alone in one. */
const RANGE_OPERATOR = /^(?:[<>]=?|[=~^-])/u;

/** A version, whole or in part, with or without a pre-release or build. */
const VERSION = /^v?(?:\d+|[x*])(?:\.(?:\d+|[x*])){0,2}(?:[-+][\w.+-]+)?$/iu;

/** A name a manifest lists. */
export interface ListedName {
  readonly name: string;
  /** Whether `devDependencies` is the one field that lists it. */
  readonly onlyForDevelopment: boolean;
  /** The specifiers beside it that give the package another name or a path, each once. */
  readonly renamedBy: readonly string[];
}

/** What the policies read of a manifest. */
interface ManifestReading {
  /** The package's own name; a manifest may give none. */
  readonly name: string | undefined;
  /** Every name it lists in any dependency field, each once. */
  readonly listed: readonly ListedName[];
}

/** One name in one dependency field. */
interface Entry {
  readonly field: string;
  readonly name: string;
  readonly specifier: string;
}

/**
 * Read what the policies ask of a manifest: its name, and the names it lists.
 *
 * @param manifest - The manifest's path and text.
 * @returns The reading, or an error that says what could not be read: the text
 * is not a JSON object, a dependency field is not one, or a specifier is not a
 * string. The error leaves the path to the caller, who has it.
 */
export function readManifest({ content }: ScanFile): Result<ManifestReading, Error> {
  const parsed = parseJsonTextResult(content, 'Its text');
  if (!parsed.ok) {
    return parsed;
  }
  const manifest = parsed.value;
  if (!isJsonObject(manifest)) {
    return err(new Error('Its text is JSON, and is not an object'));
  }
  const name = typeof manifest.name === 'string' ? manifest.name : undefined;
  return map(readEntries(manifest), (entries) => ({ name, listed: listedNames(entries) }));
}

/** Every name in every dependency field, field by field. */
function readEntries(manifest: JsonObject): Result<readonly Entry[], Error> {
  const entries: Entry[] = [];
  for (const field of DEPENDENCY_FIELDS) {
    const names = manifest[field] === undefined ? {} : manifest[field];
    if (!isJsonObject(names)) {
      return err(new Error(`Its field ${field} is not an object`));
    }
    for (const name in names) {
      const specifier = names[name];
      if (typeof specifier !== 'string') {
        return err(new Error(`Its field ${field} gives ${name} a specifier that is not a string`));
      }
      entries.push({ field, name, specifier });
    }
  }
  return ok(entries);
}

/** The entries by name: each name once, in the order first met. */
function listedNames(entries: readonly Entry[]): readonly ListedName[] {
  const names = new Set(entries.map(({ name }) => name));
  return Array.from(names, (name) => {
    const ofName = entries.filter((entry) => entry.name === name);
    const specifiers = new Set(ofName.map(({ specifier }) => specifier));
    return {
      name,
      onlyForDevelopment: ofName.every(({ field }) => field === DEVELOPMENT_FIELD),
      renamedBy: Array.from(specifiers).filter(givesAnotherNameOrAPath),
    };
  });
}

/** Whether a specifier puts a package of another name, or a path, behind the name it stands beside. */
function givesAnotherNameOrAPath(specifier: string): boolean {
  if (specifier.startsWith(WORKSPACE_PROTOCOL)) {
    return !isVersionOrRange(specifier.slice(WORKSPACE_PROTOCOL.length));
  }
  return RENAMING_PROTOCOLS.some((protocol) => specifier.startsWith(protocol));
}

/** Whether a text is a version or a range and nothing else; `*`, `^` and `~` alone are ranges. */
function isVersionOrRange(text: string): boolean {
  const parts = text.split(/\s|\|\|/u).filter((part) => part !== '');
  return parts.length > 0 && parts.every(isOperatorOrVersion);
}

/** Whether one part of a range is an operator, a version, or a version after an operator. */
function isOperatorOrVersion(part: string): boolean {
  const version = part.replace(RANGE_OPERATOR, '');
  return version === '' || VERSION.test(version);
}

/**
 * The policy over the workspace file's overrides. An override changes what a
 * name installs in every manifest at once, so one that names a package of the
 * foundations would pass every rule that reads a manifest.
 *
 * @remarks
 * Pure: the text of the workspace file is handed in.
 *
 * The workspace file is the one place an override takes effect. Tried on pnpm
 * 12.17.0: it ignores `pnpm.overrides` in the root `package.json`, with a
 * warning, and `resolutions` and `overrides` there without one.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { parse } from 'yaml';

import { isJsonObject } from '../../core/json.js';

import { type Finding } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER, isFoundationsName } from './foundations-layers.js';

/** The file that holds the repository's overrides, from its root. */
export const WORKSPACE_PATH = 'pnpm-workspace.yaml';

/** A scoped package's name, wherever one stands in an override's key or specifier. */
const SCOPED_NAME = /@[\w.-]+\/[\w.-]+/gu;

/** One override: what it applies to, and what it installs there. */
interface Override {
  readonly name: string;
  readonly specifier: string;
}

/**
 * Refuse each override whose key or specifier names a package of the
 * foundations, or a folder of theirs.
 *
 * @param workspace - The text of the workspace file.
 * @returns One finding for each such override; or one alone for a file whose
 * overrides cannot be read.
 */
export function checkOverrides(workspace: string): readonly Finding[] {
  const overrides = readOverrides(workspace);
  if (!overrides.ok) {
    return [unreadable(overrides.error)];
  }
  return overrides.value
    .filter(({ name, specifier }) => namesAFoundation(name) || namesAFoundation(specifier))
    .map(overridden);
}

function readOverrides(workspace: string): Result<readonly Override[], string> {
  const file = parseYaml(workspace);
  if (!file.ok) {
    return file;
  }
  if (!isJsonObject(file.value)) {
    return err('The file is not a mapping');
  }
  const overrides = file.value.overrides === undefined ? {} : file.value.overrides;
  if (!isJsonObject(overrides)) {
    return err('The overrides are not a mapping');
  }
  const read: Override[] = [];
  for (const name in overrides) {
    const specifier = overrides[name];
    if (typeof specifier !== 'string') {
      return err(`The override of ${name} is not a string`);
    }
    read.push({ name, specifier });
  }
  return ok(read);
}

/** The parser's reason is its message's first line; the lines after it quote the file. */
function parseYaml(text: string): Result<unknown, string> {
  try {
    const value: unknown = parse(text);
    return ok(value);
  } catch (error) {
    const [reason] = (error instanceof Error ? error.message : String(error)).split(/:?\n/u);
    return err(`The file is not YAML: ${reason}`);
  }
}

function namesAFoundation(text: string): boolean {
  const names = text.match(SCOPED_NAME) ?? [];
  return (
    names.some(isFoundationsName) ||
    text.endsWith(FOUNDATIONS_FOLDER) ||
    text.includes(`${FOUNDATIONS_FOLDER}/`)
  );
}

function overridden({ name, specifier }: Override): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what:
      `overrides ${name} with ${specifier}, so the package a manifest lists by name may not be ` +
      'the one installed.',
    cure: 'Remove the override: a package of the foundations is installed as the manifests list it.',
  };
}

function unreadable(reason: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what: `has overrides that could not be read, so none could be checked. ${reason}.`,
    cure: 'Mend the file so that it can be read.',
  };
}

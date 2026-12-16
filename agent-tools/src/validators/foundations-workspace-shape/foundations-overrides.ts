/**
 * The policy over the workspace file's overrides. An override changes what a
 * name installs in every manifest at once, so one that names a package of the
 * foundations, or puts another package behind the name of one of their tools,
 * would pass every rule that reads a manifest.
 *
 * @remarks
 * Pure: the text of the workspace file is handed in.
 *
 * The workspace file is the one place an override takes effect. Tried on pnpm
 * 12.17.0: it ignores `pnpm.overrides` in the root `package.json`, with a
 * warning, and `resolutions` and `overrides` there without one. Two other means
 * of pnpm give a package a dependency its manifest does not list:
 * `packageExtensions` and a pnpmfile. The repository uses neither, and nothing
 * here reads them.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { parse } from 'yaml';

import { isJsonObject } from '../../core/json.js';

import { type Finding } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER, isFoundationsName } from './foundations-layers.js';
import { isVersionOrRange } from './foundations-manifest-reading.js';
import { type FoundationsTools } from './foundations-tools.js';

/** The file that holds the repository's overrides, from its root. */
export const WORKSPACE_PATH = 'pnpm-workspace.yaml';

/** A scoped package's name, wherever one stands in an override's key or specifier. */
const SCOPED_NAME = /@[\w.-]+\/[\w.-]+/gu;

/** The protocol that may open a path. */
const PATH_PROTOCOL = /^[a-z]+:/u;

/** One override: what it applies to, and what it installs there. */
interface Override {
  readonly name: string;
  readonly specifier: string;
}

/**
 * Refuse each override that names a package of the foundations or a folder of
 * theirs, and each that puts another package behind the name of one of their
 * tools. An override of anything else may install what it likes.
 *
 * @param workspace - The text of the workspace file.
 * @param tools - The closed list of tools.
 * @returns One finding for each such override; or one alone for a file whose
 * overrides cannot be read.
 */
export function checkOverrides(workspace: string, tools: FoundationsTools): readonly Finding[] {
  const overrides = readOverrides(workspace);
  if (!overrides.ok) {
    return [unreadable(overrides.error)];
  }
  return overrides.value.flatMap((override) => {
    if (namesAFoundation(override)) {
      return [overridden(override)];
    }
    return replacesATool(override, tools) ? [toolReplaced(override)] : [];
  });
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

function namesAFoundation({ name, specifier }: Override): boolean {
  const names = `${name} ${specifier}`.match(SCOPED_NAME) ?? [];
  return names.some(isFoundationsName) || leadsToTheFoundations(specifier);
}

/** Whether a path is the foundations' folder or lies in it, however the path is written. */
function leadsToTheFoundations(specifier: string): boolean {
  const normal = path.posix.normalize(specifier.replace(PATH_PROTOCOL, ''));
  return `/${normal}/`.includes(`/${FOUNDATIONS_FOLDER}/`);
}

/**
 * Whether an override installs something else by the name of a tool. A `$` takes
 * the version the root manifest lists, so the package stays the one named. An
 * override for one dependent alone (`a>b`) leaves what the foundations list.
 */
function replacesATool({ name, specifier }: Override, tools: FoundationsTools): boolean {
  const overriddenName = withoutVersion(name);
  const isTool = tools.every.includes(overriddenName) || tools.testSupport.includes(overriddenName);
  return isTool && !isVersionOrRange(specifier) && !specifier.startsWith('$');
}

/** A name less the version that may follow it; an `@` that opens the name is its scope's. */
function withoutVersion(name: string): string {
  const version = name.indexOf('@', 1);
  return version === -1 ? name : name.slice(0, version);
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

function toolReplaced({ name, specifier }: Override): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what:
      `overrides ${name} with ${specifier}, so the tool the foundations list by that name may ` +
      'not be the one installed.',
    cure: 'Override a tool of the foundations with a version or a range, or remove the override.',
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

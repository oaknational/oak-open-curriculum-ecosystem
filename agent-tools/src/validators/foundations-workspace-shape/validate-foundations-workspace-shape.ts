#!/usr/bin/env node

/**
 * The validator of the foundations: the packages of `packages/foundations` are
 * built in layers, and this holds the order of the layers, what may enter and
 * leave them, and the folders inside each package, over what git tracks.
 *
 * It reads the list of layers, the foundations' README, every `package.json` of
 * the repository, the overrides of the workspace file, the lint configuration of
 * each package, and the source of the tools whose refusals link to the README. It reads no import: a package reaches
 * another through its manifest.
 *
 * It runs in the root `repo-validators:check`, which `pnpm check` runs at the
 * push hook and CI runs in its static checks.
 *
 * Exit 0 when nothing is refused; exit 1 when something is, each finding printed
 * with the section of the README that says how it is mended; exit 2 when the
 * check could not be made (git could not list what it tracks, or a tracked file
 * could not be read as text).
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { resolveRepoRoot } from '../../core/repo-root.js';
import { describeGitReadFailure } from '../../core/repository-paths.js';
import { writeErrorLine, writeLine } from '../../core/terminal-output.js';
import { listTrackedEntries, type TrackedEntry } from '../../core/tracked-entries.js';
import { describeUnreadable, readScanFiles } from '../../core/tracked-file-scan.js';

import {
  checkFoundations,
  formatFinding,
  LAYERS_PATH,
  README_PATH,
  type FoundationsTexts,
} from './foundations-gate.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';
import { CONFIGURATION_FILE } from './foundations-one-configuration.js';
import { WORKSPACE_PATH } from './foundations-overrides.js';
import { type FolderLimits } from './foundations-folder-limits.js';
import { type FoundationsTools } from './foundations-tools.js';

const TOOL = 'validate-foundations-workspace-shape';

/**
 * What the packages of the foundations may list for development: the closed
 * list. A tool joins it with its reason, in the pull request that first needs it.
 */
const TOOLS: FoundationsTools = {
  every: [
    '@oaknational/eslint-plugin-standards',
    '@oaknational/workspace-config',
    'eslint',
    'typescript',
    'tsup',
    'vitest',
    '@vitest/coverage-v8',
    '@stryker-mutator/core',
    '@stryker-mutator/api',
    '@stryker-mutator/vitest-runner',
    '@stryker-mutator/typescript-checker',
    '@types/node',
  ],
  testSupport: ['@oaknational/type-helpers'],
};

/** The most a folder of the foundations holds. A folder that needs more is divided, and these stay. */
const LIMITS: FolderLimits = { typescriptFiles: 5, files: 7, folders: 7 };

/** The folders of the tools whose refusals link to the README. */
const SOURCE_FOLDERS = [
  'agent-tools/src/validators/foundations-workspace-shape/',
  'packages/core/oak-eslint/src/',
];

/** The texts read one by one; the others are read as many of a kind. */
const SINGLE_TEXTS = new Set([LAYERS_PATH, README_PATH, WORKSPACE_PATH]);

function isManifest(path: string): boolean {
  return path === 'package.json' || path.endsWith('/package.json');
}

/** Whether a path is the lint configuration at a package's root. */
function isConfiguration(path: string): boolean {
  const [folder, file] = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
  return file === CONFIGURATION_FILE && path === `${FOUNDATIONS_FOLDER}/${folder}/${file}`;
}

/** Whether a path is one whose text the gate judges. */
function isRead(path: string): boolean {
  return SINGLE_TEXTS.has(path) || isManifest(path) || isConfiguration(path) || isSource(path);
}

function isSource(path: string): boolean {
  return (
    path.endsWith('.ts') &&
    !path.endsWith('.test.ts') &&
    SOURCE_FOLDERS.some((folder) => path.startsWith(folder))
  );
}

/** The texts the gate judges, or the line that says which could not be read. */
function readTexts(
  repoRoot: string,
  entries: readonly TrackedEntry[],
): Result<FoundationsTexts, string> {
  const wanted = entries.map(({ path }) => path).filter(isRead);
  const read = readScanFiles(repoRoot, wanted);
  if (!read.ok) {
    return err(describeUnreadable(read.error));
  }
  const textOf = new Map(read.value.map(({ path, content }) => [path, content]));
  const dropped = wanted.find((path) => !textOf.has(path));
  if (dropped !== undefined) {
    return err(`tracked file '${dropped}' is not text, so it could not be checked`);
  }
  const workspace = textOf.get(WORKSPACE_PATH);
  if (workspace === undefined) {
    return err(`'${WORKSPACE_PATH}' is not tracked, so its overrides could not be checked`);
  }
  return ok({
    layers: textOf.get(LAYERS_PATH),
    readme: textOf.get(README_PATH),
    manifests: read.value.filter(({ path }) => isManifest(path)),
    configurations: read.value.filter(({ path }) => isConfiguration(path)),
    sources: read.value.filter(({ path }) => isSource(path)),
    workspace,
    entries,
  });
}

const repoRoot = resolveRepoRoot(import.meta.url);

const listing = listTrackedEntries(repoRoot);
if (!listing.ok) {
  writeErrorLine(`${TOOL}: cannot list tracked files — ${describeGitReadFailure(listing.error)}`);
  process.exit(2);
}

const texts = readTexts(repoRoot, listing.value);
if (!texts.ok) {
  writeErrorLine(`${TOOL}: ${texts.error}`);
  process.exit(2);
}

const findings = checkFoundations(texts.value, { tools: TOOLS, limits: LIMITS });
if (findings.length > 0) {
  writeErrorLine(`✖ ${TOOL}: ${String(findings.length)} refused:`);
  for (const finding of findings) {
    writeErrorLine(formatFinding(finding));
  }
  process.exit(1);
}

const inFoundations = listing.value.filter(({ path }) => path.startsWith(`${FOUNDATIONS_FOLDER}/`));
writeLine(
  `✓ ${TOOL}: ${String(texts.value.manifests.length)} manifests, ` +
    `${String(texts.value.sources.length)} sources and ` +
    `${String(inFoundations.length)} entries under ${FOUNDATIONS_FOLDER} read, nothing refused`,
);

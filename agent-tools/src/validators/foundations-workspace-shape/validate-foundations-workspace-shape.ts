#!/usr/bin/env node

/**
 * The validator of the foundations: the packages of `packages/foundations` are
 * built in layers, and this holds the order of the layers, what may enter and
 * leave them, and the folders inside each package, over what git tracks.
 *
 * It reads the list of layers, the foundations' README, every `package.json` of
 * the repository, the overrides and the packages of the workspace file, the lint
 * configuration of each package, and the source of the tools whose refusals link
 * to the README. It reads no import, so one that goes by a path is not its to
 * see.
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

import { resolveRepoRoot } from '../../core/repo-root.js';
import { describeGitReadFailure } from '../../core/repository-paths.js';
import { writeErrorLine, writeLine } from '../../core/terminal-output.js';
import { listTrackedEntries } from '../../core/tracked-entries.js';
import { describeUnreadable, readScanFiles } from '../../core/tracked-file-scan.js';

import { checkFoundations, formatFinding } from './foundations-gate.js';
import { FOUNDATIONS_FOLDER } from './foundations-layers.js';
import { gatherTexts, isRead, LIMITS, TOOLS } from './foundations-scope.js';

const TOOL = 'validate-foundations-workspace-shape';

const repoRoot = resolveRepoRoot(import.meta.url);

const listing = listTrackedEntries(repoRoot);
if (!listing.ok) {
  writeErrorLine(`${TOOL}: cannot list tracked files — ${describeGitReadFailure(listing.error)}`);
  process.exit(2);
}

const read = readScanFiles(repoRoot, listing.value.map(({ path }) => path).filter(isRead));
if (!read.ok) {
  writeErrorLine(`${TOOL}: ${describeUnreadable(read.error)}`);
  process.exit(2);
}

const texts = gatherTexts(listing.value, read.value);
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

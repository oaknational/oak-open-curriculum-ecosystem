/**
 * The gate of the foundations: every policy over their list, their README, the
 * repository's manifests and overrides, and what git tracks, run together, and
 * how a finding is printed.
 *
 * @remarks
 * Pure: the texts and the tools are handed in. The policies take the order of
 * the layers from the list, so a list that cannot be read is answered alone.
 *
 * @packageDocumentation
 */

import { err, mapErr, type Result } from '@oaknational/result';

import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding, type FoundationsRule } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER, parseLayers, type FoundationsLayers } from './foundations-layers.js';
import { checkManifests } from './foundations-manifest-rules.js';
import { checkOverrides } from './foundations-overrides.js';
import { checkLinks, checkTrackedAsFiles } from './foundations-read-whole.js';
import { checkToolsRestOnNoFoundation, type FoundationsTools } from './foundations-tools.js';

/** The list of the layers, from the repository's root. */
export const LAYERS_PATH = `${FOUNDATIONS_FOLDER}/layers.json`;

/** The README that says how each refusal is mended, from the repository's root. */
export const README_PATH = `${FOUNDATIONS_FOLDER}/README.md`;

/**
 * Where the README explains each rule. Every link is written whole, as one
 * literal, so the gate finds it when it reads its own source for broken links.
 */
const LINKS: Readonly<Record<FoundationsRule, string>> = {
  'foundations-layers-import-downward':
    'packages/foundations/README.md#when-the-gate-refuses-an-import',
  'foundations-entered-by-the-top-layer': 'packages/foundations/README.md#the-top-layer',
  'foundations-nothing-leaves': 'packages/foundations/README.md#nothing-leaves',
  'foundations-packages-are-the-list':
    'packages/foundations/README.md#the-layers-and-their-packages',
  'foundations-read-whole': 'packages/foundations/README.md#what-the-checker-reads',
};

/** What the gate judges, as read from the repository. */
export interface FoundationsTexts {
  /** The text of the list of layers; `undefined` when it is not tracked. */
  readonly layers: string | undefined;
  /** The text of the README; `undefined` when it is not tracked. */
  readonly readme: string | undefined;
  /** Every tracked `package.json`. */
  readonly manifests: readonly ScanFile[];
  /** The sources whose links to the README are read. */
  readonly sources: readonly ScanFile[];
  /** The text of the workspace file, whose overrides are read. */
  readonly workspace: string;
  /** Every tracked entry. */
  readonly entries: readonly TrackedEntry[];
}

/**
 * Judge the foundations by every policy.
 *
 * @param texts - What was read from the repository.
 * @param tools - The closed list of tools.
 * @returns Every finding. A list of layers that is missing or refused gives its
 * one finding and no other; a missing README gives its own, and no link is read.
 */
export function checkFoundations(
  texts: FoundationsTexts,
  tools: FoundationsTools,
): readonly Finding[] {
  const layers = readLayers(texts.layers);
  if (!layers.ok) {
    return [layers.error];
  }
  return [
    ...checkReadme(texts),
    ...checkTrackedAsFiles(texts.entries),
    ...checkManifests(layers.value, tools, texts.manifests),
    ...checkToolsRestOnNoFoundation(tools, texts.manifests),
    ...checkOverrides(texts.workspace, tools),
  ];
}

/**
 * Print a finding on two lines: where it is and what is wrong, then how it is
 * mended and the section that explains the mend.
 *
 * @param finding - The finding.
 * @returns The two lines, with no line ending after the second.
 */
export function formatFinding({ rule, path, what, cure }: Finding): string {
  return `${rule}: ${path} ${what}\n  ${cure} How: ${LINKS[rule]}`;
}

function readLayers(text: string | undefined): Result<FoundationsLayers, Finding> {
  if (text === undefined) {
    return err(notTracked(LAYERS_PATH));
  }
  return mapErr(parseLayers(text), ({ message }) => ({
    rule: 'foundations-read-whole',
    path: LAYERS_PATH,
    what: `is not a list of layers: ${message}.`,
    cure: "Write a JSON array of the layers' names, from the bottom up, each once.",
  }));
}

function checkReadme({ readme, sources }: FoundationsTexts): readonly Finding[] {
  return readme === undefined ? [notTracked(README_PATH)] : checkLinks(readme, sources);
}

function notTracked(path: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path,
    what: 'is not tracked.',
    cure:
      'Restore the file: the list names and orders the layers, and the README holds how each ' +
      'refusal is mended.',
  };
}

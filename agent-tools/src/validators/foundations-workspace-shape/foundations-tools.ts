/**
 * The tools the foundations are developed with, and the rule that keeps the
 * foundations' build free of a cycle: a tool that is a workspace of the estate
 * rests on no foundation, itself or through any workspace it lists.
 *
 * @remarks
 * A tool that is a workspace is found by its name among the manifests given, so
 * no second list of those workspaces is kept. Pure: the tools and the manifests
 * are handed in.
 *
 * @packageDocumentation
 */

import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { isFoundationsName } from './foundations-layers.js';
import { readManifest } from './foundations-manifest-reading.js';

/** The names the packages of the foundations may list for development. */
export interface FoundationsTools {
  /** For every layer and for `test-support`. */
  readonly every: readonly string[];
  /** For `test-support` as well. */
  readonly testSupport: readonly string[];
}

/** A workspace of the repository, as the walk reads it. */
interface Workspace {
  /** The path of its manifest. */
  readonly path: string;
  readonly name: string;
  /** Every name its manifest lists, in any dependency field. */
  readonly lists: readonly string[];
}

/**
 * Refuse each tool that reaches a package of the foundations.
 *
 * @param tools - The closed list of tools.
 * @param manifests - Every `package.json` of the repository. One that cannot be
 * read is passed over: `checkManifests` finds it.
 * @returns One finding for each such tool, at its manifest, with the shortest
 * chain of names from the tool to the foundation.
 */
export function checkToolsRestOnNoFoundation(
  tools: FoundationsTools,
  manifests: readonly ScanFile[],
): readonly Finding[] {
  const workspaces = manifests.flatMap(readWorkspace);
  return workspaces
    .filter(({ name }) => tools.every.includes(name) || tools.testSupport.includes(name))
    .flatMap((tool) => {
      const chain = shortestChainToAFoundation(tool, workspaces);
      return chain === undefined ? [] : [restsOnAFoundation(tool.path, chain)];
    });
}

/** The workspace a manifest describes, or none when it cannot be read or gives no name. */
function readWorkspace(manifest: ScanFile): readonly Workspace[] {
  const reading = readManifest(manifest);
  if (!reading.ok || reading.value.name === undefined) {
    return [];
  }
  const { name, listed } = reading.value;
  return [{ path: manifest.path, name, lists: listed.map((each) => each.name) }];
}

/**
 * The shortest chain of names from a workspace to a package of the foundations,
 * or `undefined` when it reaches none.
 *
 * @remarks
 * Breadth first, so the first chain found is a shortest one. Each name is
 * followed once, so workspaces that list each other end the walk.
 */
function shortestChainToAFoundation(
  from: Workspace,
  workspaces: readonly Workspace[],
): readonly string[] | undefined {
  const visited = new Set([from.name]);
  let frontier = [{ chain: [from.name], lists: from.lists }];
  while (frontier.length > 0) {
    const reached = frontier.flatMap(({ chain, lists }) =>
      lists.map((name) => ({ name, chain: [...chain, name] })),
    );
    const found = reached.find(({ name }) => isFoundationsName(name));
    if (found !== undefined) {
      return found.chain;
    }
    const unvisited = reached.filter(({ name }) => {
      const isNew = !visited.has(name);
      visited.add(name);
      return isNew;
    });
    frontier = unvisited.flatMap(({ name, chain }) =>
      workspaces
        .filter((workspace) => workspace.name === name)
        .map(({ lists }) => ({ chain, lists })),
    );
  }
  return undefined;
}

function restsOnAFoundation(path: string, chain: readonly string[]): Finding {
  return {
    rule: 'foundations-nothing-leaves',
    path,
    what: `is a tool of the foundations and rests on a foundation: ${chain.join(' > ')}.`,
    cure:
      'What the foundations are developed with rests on no foundation, or the build has a cycle. ' +
      'Remove the dependency from the tool.',
  };
}

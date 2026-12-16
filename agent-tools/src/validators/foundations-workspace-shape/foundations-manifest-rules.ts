/**
 * The rules of the foundations that a manifest can break: a layer is built from
 * the layers earlier in the list and nothing else, the estate enters by the top
 * layer's package, and the tools a package is developed with are a closed list.
 *
 * @remarks
 * These rules read manifests and no import: they see what a package is given by
 * name, and not an import that goes by a path. Pure: the list of layers, the tools and the
 * manifests are handed in. Each name a manifest lists is answered once, by the
 * first rule it breaks, however many fields list it; and since it is judged by
 * its name, a specifier that is no version or range is refused too.
 *
 * @packageDocumentation
 */

import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import {
  isFoundationsName,
  kindOfManifest,
  packageNameOfLayer,
  PROOFS_PACKAGE,
  TEST_SUPPORT_PACKAGE,
  TOP_LAYER_PACKAGE,
  type FoundationsLayers,
  type ManifestKind,
} from './foundations-layers.js';
import { readManifest, type ListedName } from './foundations-manifest-reading.js';
import { type FoundationsTools } from './foundations-tools.js';

/** What is wrong and how it is mended, before the path at fault is known. */
type Breach = Omit<Finding, 'path'>;

const MISPLACED: Breach = {
  rule: 'foundations-packages-are-the-list',
  what: 'is a manifest that is not at the root of a package of the foundations.',
  cure:
    'A package is a folder directly in packages/foundations, with one manifest at its root. ' +
    'Remove this manifest: what its folder holds is an element, or belongs in a package of its ' +
    'own that the list names.',
};

const LISTS_PROOFS: Breach = {
  rule: 'foundations-nothing-leaves',
  what: `lists ${PROOFS_PACKAGE}: nothing depends on proofs.`,
  cure: 'A proof is run by its own task and imported by nothing. Remove the dependency.',
};

/**
 * Judge every manifest given by the rules of its kind.
 *
 * @param layers - The list of layers.
 * @param tools - The closed list of tools.
 * @param manifests - Every `package.json` of the repository, the root's among them.
 * @returns One finding for each manifest that is misplaced or cannot be read, or
 * that takes a name of the foundations elsewhere, and one for each name a
 * manifest lists and may not.
 */
export function checkManifests(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  manifests: readonly ScanFile[],
): readonly Finding[] {
  return manifests.flatMap((manifest) =>
    breachesOf(layers, tools, manifest).map((breach) => ({ ...breach, path: manifest.path })),
  );
}

function breachesOf(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  manifest: ScanFile,
): readonly Breach[] {
  const kind = kindOfManifest(layers, manifest.path);
  if (kind.kind === 'misplaced') {
    return [MISPLACED];
  }
  const reading = readManifest(manifest);
  if (!reading.ok) {
    return [unreadable(reading.error)];
  }
  const { name, listed } = reading.value;
  const ofItsName =
    kind.kind === 'estate' && name !== undefined && isFoundationsName(name)
      ? [namedAsAFoundation(name)]
      : [];
  return [
    ...ofItsName,
    ...listed.flatMap((each) => {
      const breach = breachOfListing(layers, tools, kind, each);
      const unchecked = each.unchecked.map((specifier) => listedAs(each.name, specifier));
      return breach === undefined ? unchecked : [breach, ...unchecked];
    }),
  ];
}

/** What is wrong with one name a manifest lists, by the kind of the manifest. */
function breachOfListing(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  kind: ManifestKind,
  listed: ListedName,
): Breach | undefined {
  if (listed.name === PROOFS_PACKAGE) {
    return LISTS_PROOFS;
  }
  switch (kind.kind) {
    case 'layer':
      return breachOfLayer(layers, tools, kind.layer, listed);
    case 'test-support':
      return breachOfTestSupport(tools, listed);
    case 'estate':
      return breachOfEstate(listed);
    // These are held to the rule above alone.
    case 'proofs':
    case 'unlisted-folder':
    case 'misplaced':
      return undefined;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

/** What a layer may list: earlier layers; and for development, test-support and the tools too. */
function breachOfLayer(
  layers: FoundationsLayers,
  tools: FoundationsTools,
  layer: string,
  { name, onlyForDevelopment }: ListedName,
): Breach | undefined {
  const place = layers.names.findIndex((each) => packageNameOfLayer(layers, each) === name);
  if (place !== -1) {
    return place < layers.names.indexOf(layer) ? undefined : notAnEarlierLayer(name, layer);
  }
  const isForDevelopment = name === TEST_SUPPORT_PACKAGE || tools.every.includes(name);
  if (isForDevelopment) {
    return onlyForDevelopment ? undefined : outsideDevelopment(name);
  }
  if (!onlyForDevelopment) {
    return {
      rule: 'foundations-nothing-leaves',
      what: `lists ${name}, and a layer depends on nothing but earlier layers.`,
      cure:
        'The foundations rest on nothing but the language. Remove the dependency, or build what ' +
        'is needed as an element.',
    };
  }
  return notATool(name);
}

/** What `test-support` may list: the tools, its own among them, for development alone. */
function breachOfTestSupport(
  tools: FoundationsTools,
  { name, onlyForDevelopment }: ListedName,
): Breach | undefined {
  if (isFoundationsName(name)) {
    return {
      rule: 'foundations-nothing-leaves',
      what: `lists ${name}: test-support depends on no layer.`,
      cure: 'Have the test hand the helper the values it needs.',
    };
  }
  const isTool = tools.every.includes(name) || tools.testSupport.includes(name);
  if (!isTool) {
    return notATool(name);
  }
  return onlyForDevelopment ? undefined : outsideDevelopment(name);
}

/** What the estate may list of the foundations: the top layer's package. */
function breachOfEstate({ name }: ListedName): Breach | undefined {
  if (!isFoundationsName(name) || name === TOP_LAYER_PACKAGE) {
    return undefined;
  }
  return {
    rule: 'foundations-entered-by-the-top-layer',
    what: `lists ${name}, a package inside the foundations.`,
    cure:
      `The only external interface is the top layer's package, ${TOP_LAYER_PACKAGE}. List that ` +
      'package and import the public face you need by its subpath; if no face offers it, the ' +
      "capability's design is where that is settled.",
  };
}

function notAnEarlierLayer(name: string, layer: string): Breach {
  return {
    rule: 'foundations-layers-import-downward',
    what: `lists ${name}, which is not a layer earlier in packages/foundations/layers.json than ${layer}.`,
    cure:
      'A layer is built only from layers earlier in the list. Step back: divide the importing ' +
      'element where two things of different generality part, or move what is shared down to the ' +
      'layer its contract gives.',
  };
}

function outsideDevelopment(name: string): Breach {
  return {
    rule: 'foundations-nothing-leaves',
    what: `lists ${name} outside devDependencies.`,
    cure: 'It is for development alone. Move it to devDependencies.',
  };
}

function namedAsAFoundation(name: string): Breach {
  return {
    rule: 'foundations-packages-are-the-list',
    what: `is named ${name}, a name of the foundations, and stands outside packages/foundations.`,
    cure:
      'Give the package another name. A package of the foundations is a folder of ' +
      'packages/foundations.',
  };
}

function notATool(name: string): Breach {
  return {
    rule: 'foundations-nothing-leaves',
    what: `lists ${name}, which is not among the tools of the foundations.`,
    cure:
      'A package of the foundations is developed with one closed list of tools. Remove the ' +
      'dependency; a tool joins the list with its reason, in the pull request that first needs it.',
  };
}

/** The error's message says which part of the sentence before it is so. */
function unreadable(error: Error): Breach {
  return {
    rule: 'foundations-read-whole',
    what:
      'is not a JSON object whose dependency fields are objects of strings, so nothing in it ' +
      `could be checked. ${error.message}.`,
    cure: 'Mend the file so that it can be read.',
  };
}

function listedAs(name: string, specifier: string): Breach {
  return {
    rule: 'foundations-read-whole',
    what: `lists ${name} as ${specifier}, so the package it names could not be checked.`,
    cure: 'List the package by its own name, with a version or with workspace:*.',
  };
}

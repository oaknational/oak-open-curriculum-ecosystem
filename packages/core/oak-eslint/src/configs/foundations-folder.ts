/**
 * What the folder of a package of the Capability Foundations is, read from its
 * name and from the list of layers.
 *
 * @remarks
 * The validator of the foundations judges a list and names a package by the
 * same rules. They are stated again here because this plugin can use no package
 * that comes to rest on a foundation, and the validator's module does. The
 * package holds the two together: its manifest gives the name the validator
 * asks for, and its own files are refused that name here.
 */
import { z } from 'zod';

const TOP_LAYER_PACKAGE = '@oaknational/foundations';

const NO_LAYER = ['test-support', 'proofs'] as const;

/** The folder of one package of the foundations. */
export interface FoundationsFolder {
  /** A layer's name, `test-support` or `proofs`. */
  readonly name: string;
  readonly kind: 'layer' | (typeof NO_LAYER)[number];
  /** Whether it is the last layer of the list, where the public faces are. */
  readonly isTop: boolean;
  readonly packageName: string;
}

export type FoundationsFolderAnswer =
  | { readonly ok: true; readonly folder: FoundationsFolder }
  | { readonly ok: false; readonly reason: string };

const layersSchema = z
  .array(
    z
      .string()
      .regex(/^[a-z][a-z0-9-]*$/u, 'a layer is lower-case letters, digits and hyphens')
      .refine((name) => !NO_LAYER.some((other) => other === name), 'it is a package and no layer'),
  )
  .nonempty('it names no layer')
  .refine((names) => new Set(names).size === names.length, 'a layer is there twice');

type LayersAnswer =
  | { readonly ok: true; readonly names: readonly string[] }
  | { readonly ok: false; readonly reason: string };

function readLayers(text: string): LayersAnswer {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'The list of layers is not JSON.' };
  }
  const layers = layersSchema.safeParse(value);
  return layers.success
    ? { ok: true, names: layers.data }
    : { ok: false, reason: `The list of layers cannot be read. ${z.prettifyError(layers.error)}` };
}

/**
 * Says what a folder directly inside the foundations' own is.
 *
 * @param name - The folder's name.
 * @param layersText - The text of the list of layers, from the bottom up.
 * @returns The folder, or why it is none of the foundations'.
 */
export function foundationsFolder(name: string, layersText: string): FoundationsFolderAnswer {
  const layers = readLayers(layersText);
  if (!layers.ok) {
    return layers;
  }
  const kind = layers.names.includes(name) ? 'layer' : NO_LAYER.find((other) => other === name);
  if (kind === undefined) {
    return {
      ok: false,
      reason: `"${name}" is no layer of the list, and neither of the packages beside the layers.`,
    };
  }
  const isTop = name === layers.names.at(-1);
  const packageName = isTop ? TOP_LAYER_PACKAGE : `${TOP_LAYER_PACKAGE}-${name}`;
  return { ok: true, folder: { name, kind, isTop, packageName } };
}

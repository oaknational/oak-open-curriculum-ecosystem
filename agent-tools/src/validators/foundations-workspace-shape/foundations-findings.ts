/**
 * What a policy over the foundations answers with: a finding, and the name of
 * the rule it breaks.
 *
 * @packageDocumentation
 */

/** The rules of the foundations, by the name each refusal carries. */
export type FoundationsRule =
  | 'foundations-layers-import-downward'
  | 'foundations-entered-by-the-top-layer'
  | 'foundations-nothing-leaves'
  | 'foundations-folder-at-its-limit'
  | 'foundations-interface-file'
  | 'foundations-where-an-element-sits'
  | 'foundations-packages-are-the-list'
  | 'foundations-one-configuration'
  | 'foundations-read-whole';

/** One breach of one rule, at one path. */
export interface Finding {
  readonly rule: FoundationsRule;
  /** The path at fault, from the repository's root, with forward slashes. */
  readonly path: string;
  /** What is wrong there: a sentence whose subject is the path. */
  readonly what: string;
  /** How it is mended, at the level that mends it. */
  readonly cure: string;
}

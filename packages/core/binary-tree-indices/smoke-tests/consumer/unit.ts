/**
 * The unit as `behaviour.ts` reaches it. In the workspace this re-exports the
 * source, so lint and type-check see the real signatures. In the packed
 * consumer the smoke writes `unit.js` beside a copy of `behaviour.ts`,
 * re-exporting the installed package instead, so plain `node` runs the same
 * behaviour against the shipped form.
 */
export { leftChild, MAXIMUM_LENGTH, parent, rightChild } from '../../src/index.js';
export type { ParentOutcome } from '../../src/index.js';

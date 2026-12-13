/**
 * The source stand-in for the `unit.js` the smoke writes beside
 * `behaviour.ts` in the consumer, where it re-exports the installed package.
 * It lets the behaviour file type-check here against the source.
 */
export { admitCount, admitPosition, isCount, isPosition } from '../../src/index.js';

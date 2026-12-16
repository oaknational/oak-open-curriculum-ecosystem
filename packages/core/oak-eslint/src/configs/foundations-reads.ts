/**
 * What a source file of the Capability Foundations may not read. The language
 * itself reads the clock, the locale and chance, and an answer made from one of
 * them is not made from the arguments alone.
 */
import type { Linter } from 'eslint';

import { STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const HOST_READ =
  'foundations-nothing-leaves: a source file of the foundations reads the clock, the locale or ' +
  'chance, so its answer is not made from its arguments alone. Take the value as a parameter. ' +
  'How: packages/foundations/README.md#nothing-leaves';

export const hostReadRules = {
  'no-restricted-globals': [
    'error',
    {
      globals: ['Date', 'Intl'].map((name) => ({ name, message: HOST_READ })),
      checkGlobalObject: true,
    },
  ],
  'no-restricted-properties': [
    'error',
    ...STRICT_RESTRICTED_PROPERTIES,
    { object: 'Math', property: 'random', message: HOST_READ },
  ],
} satisfies Linter.RulesRecord;

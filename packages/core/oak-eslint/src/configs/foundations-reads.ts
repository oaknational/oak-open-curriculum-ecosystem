/**
 * What a source file of the Capability Foundations may not read. The language
 * and its host read the clock, the locale, chance and the process, and an answer
 * made from one of them is not made from the arguments alone.
 */
import type { Linter } from 'eslint';

import { STRICT_RESTRICTED_PROPERTIES } from './strict.js';

const HOST_READ =
  'foundations-nothing-leaves: a source file of the foundations reads the clock, the locale, ' +
  'chance or its process, so its answer is not made from its arguments alone. Take the value as a parameter. ' +
  'How: packages/foundations/README.md#nothing-leaves';

/** `globalThis` and `global` reach every other name here, so they are refused themselves. */
const HOST_GLOBALS = ['Date', 'Intl', 'crypto', 'global', 'globalThis', 'performance', 'process'];

/** The members of a string, a number or a date that answer by the locale of the host. */
const LOCALE_MEMBERS = [
  'localeCompare',
  'toLocaleDateString',
  'toLocaleLowerCase',
  'toLocaleString',
  'toLocaleTimeString',
  'toLocaleUpperCase',
];

export const hostReadRules = {
  'no-restricted-globals': ['error', ...HOST_GLOBALS.map((name) => ({ name, message: HOST_READ }))],
  'no-restricted-properties': [
    'error',
    ...STRICT_RESTRICTED_PROPERTIES,
    { object: 'Math', property: 'random', message: HOST_READ },
    ...LOCALE_MEMBERS.map((property) => ({ property, message: HOST_READ })),
  ],
} satisfies Linter.RulesRecord;

import type { Rule } from 'eslint';
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { foundationsBlocks } from './test-helpers/foundations-fixture.js';

/**
 * Which files of the Capability Foundations may import what a manifest lists
 * for development alone: the options each file's `no-extraneous-dependencies`
 * is given. The rule reads manifests from the disk, so a stand-in takes its
 * place here and reports its options.
 */

const RULE = 'import-x/no-extraneous-dependencies';

const tellsItsOptions: Rule.RuleModule = {
  meta: { schema: false },
  create: (context) => ({
    Program: (node) => {
      context.report({ node, message: JSON.stringify(context.options[0]) });
    },
  }),
};

const STAND_IN = { rules: { 'no-extraneous-dependencies': tellsItsOptions } };

/** The options of the rule for a file, as the blocks of its package settle them. */
function optionsFor(folder: string, filename: string): unknown {
  const settings = foundationsBlocks(folder).flatMap(({ files, ignores, rules }) =>
    rules?.[RULE] === undefined
      ? []
      : [
          {
            ...(files === undefined ? {} : { files }),
            ...(ignores === undefined ? {} : { ignores }),
            plugins: { 'import-x': STAND_IN },
            rules: { [RULE]: rules[RULE] },
          },
        ],
  );
  const [report] = new Linter().verify('export {};', [{ files: ['**/*.ts'] }, ...settings], {
    filename,
  });
  return JSON.parse(report?.message ?? 'null');
}

const SOURCE_FILE = 'answer/a/index.ts';
const TEST_FILE = 'answer/a/index.unit.test.ts';
const TOOL_FILE = 'vitest.config.ts';

describe('what a manifest lists for development', () => {
  it.each([
    ['parts', SOURCE_FILE],
    ['top', SOURCE_FILE],
  ])('is not for a source file of a layer: %s %s', (folder, file) => {
    expect(optionsFor(folder, file)).toMatchObject({ devDependencies: false });
  });

  it.each([
    ['parts', TEST_FILE],
    ['parts', TOOL_FILE],
    ['test-support', SOURCE_FILE],
    ['proofs', SOURCE_FILE],
  ])('is for a test, a tool, and a package that is no layer: %s %s', (folder, file) => {
    expect(optionsFor(folder, file)).toMatchObject({ devDependencies: true });
  });
});

describe('every file', () => {
  it.each([SOURCE_FILE, TEST_FILE, TOOL_FILE])(
    'is held to the listed packages for its types, and to no optional or peer one: %s',
    (file) => {
      expect(optionsFor('parts', file)).toMatchObject({
        includeTypes: true,
        optionalDependencies: false,
        peerDependencies: false,
      });
    },
  );
});

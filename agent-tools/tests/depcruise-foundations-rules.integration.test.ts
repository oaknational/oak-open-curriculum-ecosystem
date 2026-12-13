/**
 * Red-proof and green-proof of the foundations fence in the real
 * `.dependency-cruiser.mjs`: production source of a workspace under
 * `packages/foundations` reaches nothing outside `packages/foundations`.
 * The finer rule of composition, exactly one level below, is computed from
 * the stated levels by `validate-boundaries`; this fence keeps the whole
 * folder closed against the rest of the estate and against npm and Node.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  cruiseFixture,
  makeDepcruiseFixture,
  type DepcruiseFixture,
  type FixtureViolation,
} from './test-helpers/depcruise-fixture.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RULE = 'no-foundations-to-outside';

let fixture: DepcruiseFixture;
let violations: readonly FixtureViolation[];

function fenceViolationsFrom(from: string): readonly (string | undefined)[] {
  return violations
    .filter((violation) => violation.ruleName === RULE && violation.from === from)
    .map((violation) => violation.to);
}

beforeAll(async () => {
  fixture = makeDepcruiseFixture('oak-depcruise-foundations-');
  const write = fixture.writeFile;
  write('packages/core/outside/src/index.js', 'export const outside = 1;\n');
  write('packages/foundations/lower/src/unit/brick.js', 'export const brick = 1;\n');
  write(
    'packages/foundations/upper/src/unit/leaky.js',
    [
      "import { outside } from '../../../../core/outside/src/index.js';",
      'export const leaky = outside;',
      '',
    ].join('\n'),
  );
  write(
    'packages/foundations/upper/src/unit/lawful.js',
    [
      "import { brick } from '../../../lower/src/unit/brick.js';",
      'export const lawful = brick;',
      '',
    ].join('\n'),
  );
  write(
    'packages/foundations/upper/src/unit/lawful.unit.test.js',
    [
      "import { outside } from '../../../../core/outside/src/index.js';",
      'export const seen = outside;',
      '',
    ].join('\n'),
  );
  violations = await cruiseFixture({
    repoRoot,
    fixtureDir: fixture.dir,
    ruleNames: [RULE],
    scanDir: 'packages',
  });
});

afterAll(() => {
  fixture.remove();
});

describe('no-foundations-to-outside (against the real config)', () => {
  it('refuses production source reaching a module outside packages/foundations', () => {
    expect(fenceViolationsFrom('packages/foundations/upper/src/unit/leaky.js')).toEqual([
      'packages/core/outside/src/index.js',
    ]);
  });

  it('admits production source reaching another foundations workspace, and leaves tests out', () => {
    expect([
      ...fenceViolationsFrom('packages/foundations/upper/src/unit/lawful.js'),
      ...fenceViolationsFrom('packages/foundations/upper/src/unit/lawful.unit.test.js'),
    ]).toEqual([]);
  });
});

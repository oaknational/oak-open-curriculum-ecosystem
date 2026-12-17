import { describe, expect, it } from 'vitest';

import { foundationsBlocks } from './test-helpers/foundations-fixture.js';
import { lintFixture, linter, TYPED_RULES_OVERRIDE } from './test-helpers/lint-fixture.js';

/**
 * What a workspace of the Capability Foundations is held to: the limits on size
 * and complexity, in source and in tests alike; no comment that loosens a rule;
 * and the refusals the shared test rules give a test file.
 */

const SOURCE_FILE = 'some-element/index.ts';
const TEST_FILE = 'some-element/index.unit.test.ts';
const CONFIG = foundationsBlocks('parts');

function rulesBroken(code: string, filename: string): readonly string[] {
  return lintFixture(CONFIG, code, filename).ruleIds;
}

function repeated(line: string, times: number): string[] {
  return Array.from({ length: times }, () => line);
}

/** A function of exactly `lines` lines, its first and last being its braces. */
function functionOfLines(lines: number, filler: string): string {
  return ['export function work(): void {', ...repeated(filler, lines - 2), '}'].join('\n');
}

const LIMITS = [
  {
    rule: 'complexity',
    over: 'function pick(): void { if (one) { run(); } if (two) { run(); } if (six) { run(); } if (ten) { run(); } }',
    at: 'function pick(): void { if (one) { run(); } if (two) { run(); } if (six) { run(); } }',
  },
  {
    rule: 'max-depth',
    over: 'function pick(): void { if (one) { if (two) { if (six) { run(); } } } }',
    at: 'function pick(): void { if (one) { if (two) { run(); } } }',
  },
  {
    rule: 'max-statements',
    over: `function work(): void { ${repeated('run();', 11).join(' ')} }`,
    at: `function work(): void { ${repeated('run();', 10).join(' ')} }`,
  },
  {
    rule: 'max-lines-per-function',
    over: functionOfLines(26, '  run();'),
    at: functionOfLines(25, '  run();'),
  },
  {
    rule: 'max-lines',
    over: repeated('run();', 101).join('\n'),
    at: repeated('run();', 100).join('\n'),
  },
  {
    rule: 'sonarjs/cognitive-complexity',
    over: 'function pick(): void { if (one) { if (two) { if (six) { run(); } } } if (ten) { run(); } }',
    at: 'function pick(): void { if (one) { if (two) { if (six) { run(); } } } }',
  },
  {
    rule: 'sonarjs/no-nested-functions',
    over: 'function one(): void { function two(): void { function six(): void { run(); } } }',
    at: 'function one(): void { function two(): void { run(); } }',
  },
  {
    rule: '@typescript-eslint/max-params',
    over: 'function work(one: number, two: number, six: number, ten: number): void { run(); }',
    at: 'function work(one: number, two: number, six: number): void { run(); }',
  },
  {
    rule: 'sonarjs/expression-complexity',
    over: 'export const all = one && two && six && ten && last;',
    at: 'export const all = one && two && six && ten;',
  },
] as const;

describe.each([SOURCE_FILE, TEST_FILE])('the limits in %s', (filename) => {
  it.each(LIMITS)('$rule refuses a text one over its limit', ({ rule, over }) => {
    expect(rulesBroken(over, filename)).toContain(rule);
  });

  it.each(LIMITS)('$rule accepts a text at its limit', ({ rule, at }) => {
    expect(rulesBroken(at, filename)).not.toContain(rule);
  });
});

describe.each(['', '  // a comment'])('a line holding "%s" counts as a line', (filler) => {
  it('of a function', () => {
    expect(rulesBroken(functionOfLines(26, filler), SOURCE_FILE)).toContain(
      'max-lines-per-function',
    );
  });

  it('of a function, and one at its limit is accepted', () => {
    expect(rulesBroken(functionOfLines(25, filler), SOURCE_FILE)).not.toContain(
      'max-lines-per-function',
    );
  });

  it('of a file', () => {
    const file = [...repeated(filler, 100), 'run();'].join('\n');

    expect(rulesBroken(file, SOURCE_FILE)).toContain('max-lines');
  });

  it('of a file, and one at its limit is accepted', () => {
    const file = [...repeated(filler, 99), 'run();'].join('\n');

    expect(rulesBroken(file, SOURCE_FILE)).not.toContain('max-lines');
  });
});

/**
 * Comments that ask for a rule to be loosened. Each is assembled here, so that
 * no tracked file holds one.
 */
const LINT_OFF = ['eslint', 'disable'].join('-');
const LINT_SET = ['eslint', 'max-lines: "off"'].join(' ');
const APPROVED = 'JC:';
const COMPILER_QUIET = ['@ts', 'expect', 'error'].join('-');

describe('a comment loosens nothing', () => {
  const tooLong = repeated('run();', 101).join('\n');

  it.each([
    `/* ${LINT_SET} */`,
    `/* ${LINT_OFF} */`,
    `/* ${LINT_OFF} max-lines -- a reason given at length */`,
    `/* ${LINT_OFF} max-lines -- ${APPROVED} a reason given at length */`,
  ])('a file over its limit is refused under %s', (comment) => {
    expect(rulesBroken(`${comment}\n${tooLong}`, SOURCE_FILE)).toContain('max-lines');
  });

  it.each([`// ${COMPILER_QUIET}`, `// ${COMPILER_QUIET} a reason given at length`])(
    '%s is refused',
    (comment) => {
      expect(rulesBroken(`${comment}\nrun();`, SOURCE_FILE)).toContain(
        '@typescript-eslint/ban-ts-comment',
      );
    },
  );
});

describe('a number with no name', () => {
  const code = 'export function leftOf(index: number): number { return 2 * index + 1; }';

  it('is refused in source', () => {
    expect(rulesBroken(code, SOURCE_FILE)).toContain('@typescript-eslint/no-magic-numbers');
  });

  it('is accepted in a test, where cases are numbers written where they are used', () => {
    expect(rulesBroken(code, TEST_FILE)).not.toContain('@typescript-eslint/no-magic-numbers');
  });
});

describe('a test file keeps the refusals of the shared test rules and of strict', () => {
  it('a module mock is refused', () => {
    expect(rulesBroken("vi.mock('./other.js');", TEST_FILE)).toContain('no-restricted-properties');
  });

  it.each(['Object.keys(row)', "Reflect.get(row, 'length')"])(
    '%s is refused, as it is in source',
    (read) => {
      const code = `run(${read});`;

      expect(rulesBroken(code, SOURCE_FILE)).toContain('no-restricted-properties');
      expect(rulesBroken(code, TEST_FILE)).toContain('no-restricted-properties');
    },
  );

  it('a read of the environment is refused', () => {
    expect(rulesBroken('run(process.env);', TEST_FILE)).toContain('no-restricted-syntax');
  });
});

describe('a report of the configuration', () => {
  it('ends with the section that says how it is mended', () => {
    const [over] = LIMITS;
    const report = lintFixture(CONFIG, over.over, SOURCE_FILE).messages.find(
      (message) => message.ruleId === over.rule,
    );

    expect(report?.message).toMatch(/ How: packages\/foundations\/README\.md#[a-z-]+$/u);
  });

  it('keeps the fix of its rule', () => {
    const fixed = linter.verifyAndFix(
      'export function zero(): number { let size = 0; return -size; }',
      [...CONFIG, TYPED_RULES_OVERRIDE],
      { filename: SOURCE_FILE },
    );

    expect(fixed.output).toContain('const size = 0;');
  });
});

/**
 * Refuses the workspace when a TSDoc `@example` block in `src/` is not run,
 * exactly, by `src/examples.integration.test.ts`.
 *
 * For each block: the test file has a test named with the block's title (the
 * text after `@example`), and the block's code lines, each trimmed, appear in
 * that test in order with no other line between them. Run by the workspace's
 * `lint` script: `node scripts/check-documented-examples.ts`. It reads files
 * and writes nothing.
 *
 * It refuses, rather than skips, an `@example` line not followed by a `ts`
 * fence that closes, and a title given to two blocks.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

interface Example {
  readonly file: string;
  readonly title: string;
  readonly lines: readonly string[];
}

const srcDir = join(import.meta.dirname, '..', 'src');
const examplesFile = join(srcDir, 'examples.integration.test.ts');

/** The TSDoc line's text, without its leading `*` and one space. */
function docText(line: string): string {
  return line.replace(/^\s*\* ?/, '');
}

/** Every `@example` block in one source file's text, or why one is malformed. */
function examplesIn(file: string, text: string): readonly (Example | string)[] {
  const lines = text.split('\n').map(docText);
  return lines.flatMap<Example | string>((line, index) => {
    const title = /^@example (.+)$/.exec(line)?.[1];
    if (title === undefined) {
      return [];
    }
    const end = lines.indexOf('```', index + 2);
    if (lines[index + 1] !== '```ts' || end === -1) {
      return [`${file}: @example ${title}: not followed by a closed \`\`\`ts block`];
    }
    return [{ file, title, lines: lines.slice(index + 2, end).map((l) => l.trim()) }];
  });
}

/** Why the test file does not run `example` exactly, or `undefined` when it does. */
function mismatch(example: Example, testLines: readonly string[]): string | undefined {
  const start = testLines.indexOf(`it('${example.title}', () => {`);
  const asyncStart = testLines.indexOf(`it('${example.title}', async () => {`);
  const opening = Math.max(start, asyncStart);
  if (opening === -1) {
    return `no test named '${example.title}'`;
  }
  const body = testLines.slice(opening + 1, opening + 1 + example.lines.length);
  return body.join('\n') === example.lines.join('\n')
    ? undefined
    : `the test '${example.title}' does not open with the block's code`;
}

const sources = readdirSync(srcDir, { recursive: true, encoding: 'utf8' }).filter(
  (name) => name.endsWith('.ts') && !name.endsWith('.test.ts'),
);
const found = sources.flatMap((name) => examplesIn(name, readFileSync(join(srcDir, name), 'utf8')));
const examples = found.filter((entry): entry is Example => typeof entry !== 'string');
const malformed = found.filter((entry): entry is string => typeof entry === 'string');
const titles = examples.map((example) => example.title);
const repeated = titles
  .filter((title, index) => titles.indexOf(title) !== index)
  .map((title) => `@example ${title}: the title is given to more than one block`);
const testLines = readFileSync(examplesFile, 'utf8')
  .split('\n')
  .map((line) => line.trim());
const failures = [
  ...malformed,
  ...repeated,
  ...examples.flatMap((example) => {
    const why = mismatch(example, testLines);
    return why === undefined ? [] : [`${example.file}: @example ${example.title}: ${why}`];
  }),
];

if (examples.length === 0 || failures.length > 0) {
  process.stderr.write(
    `check-documented-examples: refused\n${examples.length === 0 ? 'no @example blocks found\n' : ''}${failures.join('\n')}\n`,
  );
  process.exitCode = 1;
} else {
  process.stdout.write(
    `check-documented-examples: OK (${String(examples.length)} @example blocks run exactly by src/examples.integration.test.ts)\n`,
  );
}

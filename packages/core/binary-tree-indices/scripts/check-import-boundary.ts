/**
 * Validator: this workspace's own ESLint config applies an import boundary
 * that bites, to every production source file.
 *
 * For each production file in `src/` (test files excepted), it asks ESLint,
 * through the workspace's real `eslint.config.ts`, which
 * `no-restricted-imports` entry applies to that file. Then it runs exactly
 * that entry on in-memory fixtures: a Node built-in, a workspace package and
 * a path with a `..` segment, also behind a leading `./`, must be refused, and
 * a `./` path admitted. A missing entry, a narrowed `files` glob or a
 * weakened pattern fails it.
 *
 * The rule set's own refusals, in every import form, are pinned by the ESLint
 * plugin's `primitive-boundary.integration.test.ts`; this proves the unit is
 * protected by it. It is a validator, not a test, because loading the real
 * config reads files. It starts no process, writes nothing and builds
 * nothing. `pnpm lint` runs it after ESLint, so the gate and CI reach it.
 */
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { ESLint, Linter } from 'eslint';
import { z } from 'zod';

const workspaceDir = resolve(import.meta.dirname, '..');
const RULE = 'no-restricted-imports';

/** The rule entry as ESLint resolves it: a severity and its patterns. */
const ResolvedBoundaryEntry = z.tuple([
  z.literal(2),
  z
    .object({
      patterns: z.array(z.object({ regex: z.string(), message: z.string() }).loose()).min(1),
    })
    .loose(),
]);

const ResolvedConfig = z.object({ rules: z.record(z.string(), z.unknown()) }).loose();

const FORBIDDEN = [
  'node:fs',
  '@oaknational/result',
  '../outside.js',
  './../outside.js',
  './nested/../../outside.js',
] as const;
const LAWFUL = ['./outcomes.js'] as const;

function productionSourceFiles(): readonly string[] {
  const files = readdirSync(join(workspaceDir, 'src'), {
    recursive: true,
    encoding: 'utf8',
  }).filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'));
  assert.ok(files.length > 0, 'src/ holds production source');
  return files.map((name) => join('src', name));
}

function refusedBy(entry: z.infer<typeof ResolvedBoundaryEntry>, specifier: string): boolean {
  const messages = new Linter().verify(`import value from '${specifier}';\nexport { value };\n`, {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    rules: { [RULE]: ['error', entry[1]] },
  });
  return messages.some((message) => message.ruleId === RULE);
}

const eslint = new ESLint({ cwd: workspaceDir });
for (const file of productionSourceFiles()) {
  const config = ResolvedConfig.parse(await eslint.calculateConfigForFile(file));
  const entry = ResolvedBoundaryEntry.safeParse(config.rules[RULE]);
  assert.ok(entry.success, `${file}: the import boundary entry is applied`);
  for (const specifier of FORBIDDEN) {
    assert.ok(refusedBy(entry.data, specifier), `${file}: '${specifier}' is refused`);
  }
  for (const specifier of LAWFUL) {
    assert.ok(!refusedBy(entry.data, specifier), `${file}: '${specifier}' is admitted`);
  }
  process.stdout.write(`import boundary applied and biting: ${file}\n`);
}

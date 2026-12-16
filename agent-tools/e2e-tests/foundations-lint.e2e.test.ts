import { existsSync } from 'node:fs';
import path from 'node:path';

import { ESLint } from 'eslint';
import { beforeAll, describe, expect, it } from 'vitest';

/**
 * What the lint refuses by reading the disk: a manifest, or the file behind an
 * import. Each text is linted as a file of a real package, under that package's
 * own configuration, and is never written there.
 */

const REPO = path.resolve(import.meta.dirname, '../..');
const PLUGIN_BUILD = path.join(REPO, 'packages/core/oak-eslint/dist/index.js');

beforeAll(() => {
  if (!existsSync(PLUGIN_BUILD)) {
    throw new Error(
      `${PLUGIN_BUILD} is not built. Run pnpm --filter @oaknational/eslint-plugin-standards build.`,
    );
  }
});

/** Lints a text as a file of a package, and says what was reported on each line. */
async function reports(eslint: ESLint, file: string, text: string) {
  const results = await eslint.lintText(text, { filePath: file });
  expect(results).toHaveLength(1);
  return results.flatMap((result) =>
    result.messages.map((message) => ({ rule: message.ruleId, line: message.line })),
  );
}

describe('an import in a core package', () => {
  const eslint = new ESLint({ cwd: path.join(REPO, 'packages/core/openapi-zod-client-adapter') });

  it.each([
    ['a type of a package listed for development alone', "import type { Mock } from 'vitest';"],
    ['a type of a package it does not list', "import type { Options } from 'prettier';"],
    ['a value of a package it does not list', "import { format } from 'prettier';"],
  ])('is refused: %s', async (_, code) => {
    const text = `// The import is on the second line.\n${code}\n`;
    expect(await reports(eslint, 'src/endpoint-types.ts', text)).toContainEqual({
      rule: 'import-x/no-extraneous-dependencies',
      line: 2,
    });
  });

  it.each([
    [
      'a type of a declared peer',
      "import type { OpenAPIObject } from 'openapi3-ts/oas30';\n\nexport type Documents = readonly OpenAPIObject[];\n",
    ],
    [
      'a value of a declared peer',
      "import { OpenApiBuilder } from 'openapi3-ts/oas30';\n\nexport const builder = new OpenApiBuilder();\n",
    ],
  ])('passes: %s', async (_, text) => {
    expect(await reports(eslint, 'src/endpoint-types.ts', text)).toStrictEqual([]);
  });
});

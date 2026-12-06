/**
 * Under-the-hood MCP content generator.
 *
 * Reads the orientation skill — its canonical file
 * (`.agent/skills/orientation/under-the-hood/SKILL-CANONICAL.md`) and every
 * markdown file in the `references` folder beside it — classifies every
 * section against the total allow/exclude lists in `sections.ts` (the
 * derivation is `buildDigest` in `digest.ts`), and emits
 * the served digest as a committed generated module in the MCP app
 * (`apps/oak-curriculum-mcp-streamable-http/src/generated/oak-under-the-hood-content.ts`).
 *
 * Generation is out-of-band-and-committed (the `build:widget` embed
 * precedent): the app build never reads `.agent/` — a cross-workspace
 * build-time read would be invisible to the app's turbo input set and go
 * silently stale. Drift is caught by `--check` (wired into
 * `repo-validators:check`), which regenerates in memory and compares
 * bytewise against the committed module — a recompute, never a recorded
 * assertion. All fallible steps return `Result` (ADR-088); the CLI is the
 * single boundary that translates errors to exit codes.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { err, isErr, ok, type Result } from '@oaknational/result';

import { toLfText } from '../core/lf-text.js';

import { CANONICAL_SKILL_PATH, REFERENCES_DIR_PATH } from './canonical-parser.js';
import { buildDigest, type ReferenceFile, type SectionClassification } from './digest.js';
import { EXCLUDED_SECTION_HEADINGS, SERVED_SECTION_HEADINGS } from './sections.js';

/** Repo-relative path of the emitted generated module. */
export const GENERATED_MODULE_PATH =
  'apps/oak-curriculum-mcp-streamable-http/src/generated/oak-under-the-hood-content.ts';

const CANONICAL_CLASSIFICATION: SectionClassification = {
  served: SERVED_SECTION_HEADINGS,
  excluded: EXCLUDED_SECTION_HEADINGS,
};

/** Renders the generated TypeScript module for a digest. */
export function renderGeneratedModule(digest: string): string {
  return `/**
 * GENERATED FILE — DO NOT EDIT
 *
 * The under-the-hood orientation digest served by the oak-under-the-hood MCP
 * tool: the audience-independent sections of the canonical skill
 * (\`${CANONICAL_SKILL_PATH}\`), selected by the total section classification
 * in \`agent-tools/src/under-the-hood-content-generate/sections.ts\`.
 *
 * Re-generate: \`pnpm under-the-hood-content:generate\` (repo root).
 * Drift gate: \`pnpm --filter @oaknational/agent-tools validate-under-the-hood-content\`.
 */
export const OAK_UNDER_THE_HOOD_ORIENTATION = ${JSON.stringify(digest)} as const;
`;
}

/**
 * The generator's filesystem seam. Required (no default): the CLI passes
 * `NODE_FILE_IO`; tests inject simple fakes as arguments (testing-strategy
 * §Integration — the classifier is the boundary, not the tool).
 */
export interface GeneratorFileIo {
  /** Resolves undefined when the file cannot be read. */
  readonly readTextFile: (path: string) => Promise<string | undefined>;
  /**
   * The names of the `.md` files directly in a folder, sorted; none when it
   * cannot be listed. Subfolders and other files are not read.
   */
  readonly listMarkdownFiles: (path: string) => Promise<readonly string[]>;
  /** May reject; the generator translates the failure to Err at this boundary. */
  readonly writeTextFile: (path: string, content: string) => Promise<void>;
}

/** The production seam over node:fs. */
export const NODE_FILE_IO: GeneratorFileIo = {
  readTextFile: async (path: string): Promise<string | undefined> => {
    try {
      // LF-normalised at the read edge (see toLfText) so generation and
      // staleness checks judge CONTENT — the generated module is composed
      // and written LF regardless.
      return toLfText(await readFile(path, 'utf8'));
    } catch {
      return undefined;
    }
  },
  listMarkdownFiles: async (path: string): Promise<readonly string[]> => {
    try {
      const entries = await readdir(path, { withFileTypes: true });
      return entries
        .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b));
    } catch {
      // A folder that cannot be listed reads as empty, and that cannot pass
      // unnoticed: a classified heading whose section lives there is then
      // missing from the skill, which fails generation.
      return [];
    }
  },
  writeTextFile: async (path: string, content: string): Promise<void> => {
    await writeFile(path, content, 'utf8');
  },
};

/** Generates the module from the repo's copy of the skill and writes it. */
export async function generateContentModule(
  repoRoot: string,
  io: GeneratorFileIo,
): Promise<Result<string, string>> {
  const module = await renderFromRepo(repoRoot, io);
  if (isErr(module)) {
    return module;
  }
  const outputPath = join(repoRoot, GENERATED_MODULE_PATH);
  try {
    await io.writeTextFile(outputPath, module.value);
  } catch (error: unknown) {
    return err(
      `Cannot write ${GENERATED_MODULE_PATH}: ` +
        `${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return ok(outputPath);
}

/** Regenerates in memory and reports drift against the committed module. */
export async function checkContentModule(
  repoRoot: string,
  io: GeneratorFileIo,
): Promise<{ readonly ok: boolean; readonly detail: string }> {
  const expected = await renderFromRepo(repoRoot, io);
  if (isErr(expected)) {
    return { ok: false, detail: expected.error };
  }
  const outputPath = join(repoRoot, GENERATED_MODULE_PATH);
  const actual = await io.readTextFile(outputPath);
  if (actual === undefined) {
    return { ok: false, detail: `Missing generated module: ${GENERATED_MODULE_PATH}` };
  }
  if (actual !== expected.value) {
    return { ok: false, detail: `Generated module is stale: ${GENERATED_MODULE_PATH}` };
  }
  return { ok: true, detail: 'Under-the-hood content module is up to date.' };
}

async function renderFromRepo(
  repoRoot: string,
  io: GeneratorFileIo,
): Promise<Result<string, string>> {
  const canonical = await io.readTextFile(join(repoRoot, CANONICAL_SKILL_PATH));
  if (canonical === undefined) {
    return err(`Cannot read canonical skill: ${CANONICAL_SKILL_PATH}`);
  }
  const references: ReferenceFile[] = [];
  for (const name of await io.listMarkdownFiles(join(repoRoot, REFERENCES_DIR_PATH))) {
    const path = `${REFERENCES_DIR_PATH}/${name}`;
    const text = await io.readTextFile(join(repoRoot, path));
    if (text === undefined) {
      return err(`Cannot read the skill's reference file: ${path}`);
    }
    references.push({ path, text });
  }
  const digest = buildDigest({ canonical, references }, CANONICAL_CLASSIFICATION);
  if (isErr(digest)) {
    return digest;
  }
  return ok(renderGeneratedModule(digest.value));
}

/**
 * A canonical skill file's two parts: the leading YAML frontmatter block
 * and the body below it.
 *
 * The frontmatter CONTRACT (the Agent Skills schema, what it strips, what
 * it refuses) lives in `canonical-frontmatter.ts`; this module owns where
 * the frontmatter ends and the body begins, so the generator, the drift
 * checker and the skill-form validator all split a canonical the same way.
 */
import { err } from '@oaknational/result';
import { parse as parseYaml } from 'yaml';

import { validateAgentSkillsFrontmatter, type FrontmatterRead } from './canonical-frontmatter.js';

/** The leading frontmatter block: an opening fence line, the YAML, a closing fence line. */
const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/**
 * Extract the leading YAML frontmatter block from a markdown file body and
 * validate it against the Agent Skills frontmatter schema
 * (`canonical-frontmatter.ts`, which owns the contract and documents what
 * it admits, strips, and refuses).
 *
 * Every refusal carries a REASON — no frontmatter fence, unreadable YAML,
 * or a field the specification does not admit — because the operator-facing
 * end of this path is a CLI line naming what to fix. The generator and the
 * drift checker both fail loudly on a refused canonical rather than
 * emitting a projection that disagrees with its source.
 */
export function parseFrontmatter(text: string): FrontmatterRead {
  const fenceMatch = FRONTMATTER_BLOCK.exec(text);
  if (fenceMatch === null) {
    return err('no YAML frontmatter fence');
  }
  const yamlBody = fenceMatch[1] ?? '';
  let parsed: unknown;
  try {
    parsed = parseYaml(yamlBody);
  } catch (error) {
    // A malformed YAML block is a refusal like any other, never a crash
    // through the CLI's top-level catch: the operator needs the skill named
    // alongside the parse error, not a bare YAMLParseError.
    return err(
      `unreadable YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return validateAgentSkillsFrontmatter(parsed);
}

/**
 * The body of a canonical whose frontmatter {@link parseFrontmatter} has
 * read: every byte below the closing fence line, as written. A later `---`
 * line is a thematic break in the body, never a second fence.
 *
 * @param text - The whole canonical file, frontmatter included.
 * @returns The text below the frontmatter block.
 */
export function canonicalBody(text: string): string {
  return text.replace(FRONTMATTER_BLOCK, '');
}

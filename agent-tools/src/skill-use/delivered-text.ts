/**
 * The entries of a session record that put text in front of the agent
 * without the agent's own tool call saying what it was: a loaded skill's
 * text the platform delivered, and what a tool call returned.
 *
 * @remarks
 * The platform delivers a loaded skill's text in two ways. When a skill
 * loads, a `user` entry marked `isMeta` carries a text block whose first
 * line says where the skill sits, its last path segment being the adapter's
 * name. After a compaction, an `attachment` entry of type `invoked_skills`
 * hands the loaded skills back, each with its name and the same content.
 *
 * A tool call's result comes back in a `user` entry as a `tool_result`
 * block that names the call it answers.
 *
 * Each block is read on its own, so a block of a shape the scan does not
 * read drops only itself. The text is handed to the scan to be judged and
 * goes no further: no use line carries it.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import type { Entry } from './entry.js';
import { BASE_DIRECTORY_PREFIX } from './skill-text.js';

/** A loaded skill's text as the platform delivered it. */
export interface DeliveredSkillText {
  /** The adapter's name: the estate's prefix and the skill's leaf id, for one of the estate's skills. */
  readonly name: string;
  readonly text: string;
}

/** What one tool call returned. */
export interface ToolResult {
  /** The id of the call the result answers. */
  readonly id: string;
  /** What the call returned; `undefined` when the call failed, and what came back is an error's text. */
  readonly text: string | undefined;
}

const textBlockSchema = z.object({ type: z.literal('text'), text: z.string() });

const reattachedSkillSchema = z.object({ name: z.string(), content: z.string() });

const toolResultBlockSchema = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  content: z.unknown().optional(),
  is_error: z.boolean().optional(),
});

/** The texts of a content's text blocks; the content itself when it is text. */
function textsOf(content: unknown): readonly string[] {
  if (typeof content === 'string') {
    return [content];
  }
  if (!Array.isArray(content)) {
    return [];
  }
  const texts: string[] = [];
  for (const block of content) {
    const parsed = textBlockSchema.safeParse(block);
    if (parsed.success) {
      texts.push(parsed.data.text);
    }
  }
  return texts;
}

/** A text the platform delivered when a skill loaded, named by the last segment of the folder its first line gives; nothing for any other text. */
function deliveredAtLoad(text: string): DeliveredSkillText | undefined {
  if (!text.startsWith(BASE_DIRECTORY_PREFIX)) {
    return undefined;
  }
  const folder = (text.split('\n')[0] ?? '').slice(BASE_DIRECTORY_PREFIX.length).trim();
  const name = folder.split(/[/\\]/u).findLast((segment) => segment !== '');
  return name === undefined ? undefined : { name, text };
}

/** The skills an attachment hands back after a compaction. */
function reattached(skills: unknown): readonly DeliveredSkillText[] {
  if (!Array.isArray(skills)) {
    return [];
  }
  const delivered: DeliveredSkillText[] = [];
  for (const skill of skills) {
    const parsed = reattachedSkillSchema.safeParse(skill);
    if (parsed.success) {
      delivered.push({ name: parsed.data.name, text: parsed.data.content });
    }
  }
  return delivered;
}

/**
 * The loaded skills' texts an entry delivers to the agent.
 *
 * @param entry - A parsed entry.
 * @returns One item per skill text the entry delivers: from a meta `user`
 *   entry's text blocks that open with the line saying where a skill sits,
 *   and from an `invoked_skills` attachment's skills. None for any other
 *   entry.
 */
export function skillTextsDeliveredBy(entry: Entry): readonly DeliveredSkillText[] {
  if (entry.type === 'user' && entry.isMeta === true) {
    return deliveredAtLoadIn(entry.message?.content);
  }
  return entry.type === 'attachment' && entry.attachment?.type === 'invoked_skills'
    ? reattached(entry.attachment.skills)
    : [];
}

/** The skill texts among a meta entry's text blocks. */
function deliveredAtLoadIn(content: unknown): readonly DeliveredSkillText[] {
  const delivered: DeliveredSkillText[] = [];
  for (const text of textsOf(content)) {
    const skillText = deliveredAtLoad(text);
    if (skillText !== undefined) {
      delivered.push(skillText);
    }
  }
  return delivered;
}

/**
 * The tool results a `user` entry carries.
 *
 * @param entry - A parsed entry.
 * @returns One item per `tool_result` block, in the entry's order; none
 *   when the entry is not a `user` entry or its content holds no such block.
 */
export function toolResultsOf(entry: Entry): readonly ToolResult[] {
  const content = entry.message?.content;
  if (entry.type !== 'user' || !Array.isArray(content)) {
    return [];
  }
  const results: ToolResult[] = [];
  for (const block of content) {
    const parsed = toolResultBlockSchema.safeParse(block);
    if (parsed.success) {
      const failed = parsed.data.is_error === true;
      results.push({
        id: parsed.data.tool_use_id,
        text: failed ? undefined : textsOf(parsed.data.content).join('\n'),
      });
    }
  }
  return results;
}

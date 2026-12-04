/**
 * A Codex record's `response_item` line: one item of the model's exchange, a
 * message, a tool call or what a call returned.
 *
 * @remarks
 * A closed schema over an open record: only the fields the scan reads are
 * validated, and an item of a type the scan does not know still parses.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import type { CodexLine } from './codex-line.js';

const responseItemSchema = z.object({
  type: z.string(),
  name: z.string().optional(),
  call_id: z.string().optional(),
  arguments: z.string().optional(),
  input: z.string().optional(),
  role: z.string().optional(),
  content: z.unknown().optional(),
  output: z.unknown().optional(),
});

/** One item of the model's exchange, narrowed to what the scan reads. */
export type ResponseItem = z.infer<typeof responseItemSchema>;

/**
 * The item a line carries.
 *
 * @param line - A record line.
 * @returns The item of a `response_item` line; otherwise `undefined`.
 */
export function responseItemOf(line: CodexLine): ResponseItem | undefined {
  return line.type === 'response_item'
    ? responseItemSchema.safeParse(line.payload).data
    : undefined;
}

const textBlockSchema = z.object({ text: z.string() });

/**
 * The texts an item's content holds.
 *
 * @param content - A message's content or a call's output.
 * @returns The texts of its blocks; the text itself when it is text.
 */
export function textsOf(content: unknown): readonly string[] {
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

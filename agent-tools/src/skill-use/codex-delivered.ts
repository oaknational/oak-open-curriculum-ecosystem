/**
 * A skill's text the platform delivered to a Codex agent.
 *
 * @remarks
 * When the owner names a skill with `$<name>`, the platform may put the
 * skill's file in front of the agent as a user message wrapped in `<skill>`,
 * with the file's name and path. The wrapped file is the adapter's, so
 * whether it carries the skill's text is judged as a read of that file is.
 *
 * @packageDocumentation
 */

import type { CodexLine } from './codex-line.js';
import { responseItemOf, textsOf } from './codex-response-item.js';

/** A skill's file the platform put in front of the agent. */
export interface DeliveredSkillFile {
  /** The path of the file delivered, as the platform names it. */
  readonly path: string;
  /** The file's text. */
  readonly text: string;
}

const SKILL_FILE = /^<skill>\s*<name>[^<]*<\/name>\s*<path>([^<]*)<\/path>(.*)$/su;
const SKILL_CLOSE = '</skill>';

/**
 * The skill files a line delivers.
 *
 * @param line - A record line.
 * @returns One item for each `<skill>` block of a user message; none for any
 *   other line.
 */
export function codexSkillFilesDeliveredBy(line: CodexLine): readonly DeliveredSkillFile[] {
  const item = responseItemOf(line);
  if (item?.type !== 'message' || item.role !== 'user') {
    return [];
  }
  const delivered: DeliveredSkillFile[] = [];
  for (const text of textsOf(item.content)) {
    const file = skillFileIn(text);
    if (file !== undefined) {
      delivered.push(file);
    }
  }
  return delivered;
}

/** The skill file a `<skill>` block wraps, when the text is one. */
function skillFileIn(text: string): DeliveredSkillFile | undefined {
  const match = SKILL_FILE.exec(text.trim());
  if (match === null) {
    return undefined;
  }
  const [, path = '', body = ''] = match;
  return {
    path,
    text: body.endsWith(SKILL_CLOSE) ? body.slice(0, -SKILL_CLOSE.length) : body,
  };
}

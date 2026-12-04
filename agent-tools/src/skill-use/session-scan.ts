/**
 * What one session record says about the use of skills.
 *
 * @remarks
 * Lines in, use lines out. The scan reads a record once, front to back, and
 * yields a line for each use of a current skill: an owner's typed command or
 * mention, an agent's call, and a read or a shell command over a skill's
 * text. Text the platform delivered for a loaded skill, and what a tool call
 * returned, yield no line: they settle whether a skill's text was held. A
 * name that carries the estate's prefix and is no skill now is
 * counted by name and yields no line. The steps and what they decide are in
 * `session-scan-state.ts`.
 *
 * The lines carry everything but `authoring`, which is a fact about the whole
 * session (a main record and its sub-agents' records together) and is set by
 * the caller from the skills each record edited.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import { skillTextsDeliveredBy, toolResultsOf } from './delivered-text.js';
import {
  isCompactionBoundary,
  ownerPromptText,
  parseEntry,
  toolUsesOf,
  type Entry,
} from './entry.js';
import { isLogTime, type UseLine } from './log-line.js';
import { readOwnerPrompt } from './owner-prompt.js';
import {
  closeStretch,
  newScanState,
  takeCompaction,
  takeOwnerPrompt,
  type ScanContext,
  type ScanState,
} from './session-scan-state.js';
import { takeToolUse } from './session-scan-tools.js';
import { takeDeliveredText, takeResult } from './text-held.js';

export type { ScanContext } from './session-scan-state.js';

/** What one record says about the use of skills. */
export interface SessionScan {
  /** One line per use of a current skill, in time order, `authoring` not yet set. */
  readonly events: readonly UseLine[];
  /** The skills the record edited a file of. */
  readonly authored: ReadonlySet<string>;
  /** The names met that carry the prefix and are no skill now, with how often each was met. */
  readonly notSkillsNow: ReadonlyMap<string, number>;
  /** The entries that are a prompt the owner typed; stacked commands are one each. */
  readonly ownerPrompts: number;
  /** The lines the owner typed: stacked commands are one line. */
  readonly ownerLines: number;
  /** The compactions of a main record. */
  readonly compactions: number;
  /** The first working directory an entry of the record names; `undefined` when none does. */
  readonly cwd: string | undefined;
}

/**
 * Scan one session record.
 *
 * @param context - The current skills, the session the record belongs to and
 *   whether the record is a sub-agent's.
 * @param lines - The record's lines; a line that is not an entry is passed
 *   over. A rejection of the iteration propagates.
 * @returns What the record says.
 */
export async function scanSessionRecord(
  context: ScanContext,
  lines: AsyncIterable<string>,
): Promise<SessionScan> {
  const state = newScanState(context);
  let cwd: string | undefined;
  for await (const line of lines) {
    const entry = parseEntry(line);
    if (entry !== undefined) {
      cwd ??= entry.cwd;
      takeEntry(state, entry);
    }
  }
  closeStretch(state);
  return {
    events: [...state.events].sort((left, right) => compareText(left.at, right.at)),
    authored: state.authored,
    notSkillsNow: state.notSkillsNow,
    ownerPrompts: state.ownerPrompts,
    ownerLines: state.ownerLines,
    compactions: state.compactions,
    cwd,
  };
}

/**
 * Take one entry. An entry that carries no time, or text that is no time, is
 * passed over: every entry of the conversation (a prompt, an assistant's
 * message, a compaction) is timed, the vendor's bookkeeping entries are not,
 * a use line is nothing without the time it happened, and what goes into a
 * log as a time must be one.
 */
function takeEntry(state: ScanState, entry: Entry): void {
  const at = entry.timestamp;
  if (at === undefined || !isLogTime(at)) {
    return;
  }
  if (state.context.subagentRecord || entry.isSidechain === true) {
    toolUsesOf(entry).forEach((use) => {
      takeToolUse(state, at, use, 'subagent');
    });
    return;
  }
  const prompt = ownerPromptText(entry);
  if (prompt !== undefined) {
    const { command, mentions } = readOwnerPrompt(prompt);
    const commands = command === undefined ? [] : [command];
    takeOwnerPrompt(state, { promptId: entry.promptId, at }, { commands, mentions });
    return;
  }
  if (isCompactionBoundary(entry)) {
    takeCompaction(state);
    return;
  }
  skillTextsDeliveredBy(entry).forEach((delivered) => {
    takeDeliveredText(state.held, state.context.population, delivered);
  });
  toolResultsOf(entry).forEach((result) => {
    takeResult(state.held, state.context.population, result);
  });
  toolUsesOf(entry).forEach((use) => {
    takeToolUse(state, at, use, 'agent');
  });
}

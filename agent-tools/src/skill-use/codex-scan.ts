/**
 * What one Codex session record says about the use of skills.
 *
 * @remarks
 * The Codex counterpart of `session-scan.ts`: lines in, the same
 * {@link SessionScan} out, through the same steps (`session-scan-state.ts`,
 * `session-scan-tools.ts`, `text-held.ts`). Only the reading of a line is
 * Codex's own (`codex-line.ts`, `codex-tools.ts`).
 *
 * How a use is read:
 *
 * - the owner names a skill in a prompt. `$<name>` is the platform's own way
 *   to invoke a skill and is a `command`; `/<name>`, which Codex gives no
 *   meaning, is a `mention`. One message is one owner prompt and its names
 *   are one typed line;
 * - an agent opens a skill's file with a shell command: a `shell` line.
 *   Codex records no call of a skill and has no read tool, so no line is a
 *   `call` or a `read`, and none carries `prompted`;
 * - the text was read when a command printed the skill's file, or the
 *   platform delivered it, in that stretch of the session;
 * - a patch over a skill's file marks the skill as one the record worked on.
 *
 * A sub-agent's record yields its shell lines and its edits, with nothing
 * derived. A line whose time is no time is passed over, as an entry is in a
 * Claude Code record; a line that is no record line is counted.
 *
 * @packageDocumentation
 */

import { compareText } from './compare-text.js';
import {
  isCodexCompaction,
  readCodexLine,
  threadOf,
  userMessageOf,
  type CodexLine,
} from './codex-line.js';
import { codexSkillFilesDeliveredBy } from './codex-delivered.js';
import { codexCallNotRead, codexToolResultOf, codexToolUsesOf } from './codex-tools.js';
import { isLogTime } from './log-line.js';
import { mentionsIn } from './owner-prompt.js';
import {
  closeStretch,
  newScanState,
  takeCompaction,
  takeOwnerPrompt,
  type ScanContext,
  type ScanState,
} from './session-scan-state.js';
import { takeToolUse } from './session-scan-tools.js';
import type { SessionScan } from './session-scan.js';
import { skillNamed } from './skill-population.js';
import { takeDeliveredFile, takeResult } from './text-held.js';

/** What a scan of a Codex record is told about it. */
export interface CodexScanContext extends ScanContext {
  /** Whether a person typed the thread's prompts. */
  readonly ownerTyped: boolean;
}

/** What one Codex record says about the use of skills. */
export interface CodexRecordScan extends SessionScan {
  /** The lines that are no record line: text that is not JSON, or JSON of another shape. */
  readonly linesNotRead: number;
  /** The tool calls of a form the reader does not read: no use is read from one. */
  readonly callsNotRead: number;
}

/**
 * Scan one Codex session record.
 *
 * @param context - The current skills, the session the record belongs to,
 *   whether the record is a sub-agent's and whether a person typed its
 *   prompts.
 * @param lines - The record's lines. A rejection of the iteration propagates.
 * @returns What the record says.
 */
export async function scanCodexRecord(
  context: CodexScanContext,
  lines: AsyncIterable<string>,
): Promise<CodexRecordScan> {
  const state = newScanState(context);
  let cwd: string | undefined;
  let linesNotRead = 0;
  let callsNotRead = 0;
  for await (const text of lines) {
    const reading = readCodexLine(text);
    if (reading.kind === 'line') {
      cwd ??= threadOf(reading.line)?.cwd;
      callsNotRead += codexCallNotRead(reading.line) ? 1 : 0;
      takeLine(state, context.ownerTyped, reading.line);
    } else if (reading.kind === 'not-read') {
      linesNotRead += 1;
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
    linesNotRead,
    callsNotRead,
  };
}

function takeLine(state: ScanState, ownerTyped: boolean, line: CodexLine): void {
  if (!isLogTime(line.at)) {
    return;
  }
  if (state.context.subagentRecord) {
    codexToolUsesOf(line).forEach((use) => {
      takeToolUse(state, line.at, use, 'subagent');
    });
    return;
  }
  const message = ownerTyped ? userMessageOf(line) : undefined;
  if (message !== undefined) {
    takeOwnerMessage(state, { promptId: message.id ?? line.at, at: line.at }, message.text);
    return;
  }
  if (isCodexCompaction(line)) {
    takeCompaction(state);
    return;
  }
  takeAgentLine(state, line);
}

function takeAgentLine(state: ScanState, line: CodexLine): void {
  const population = state.context.population;
  codexSkillFilesDeliveredBy(line).forEach((delivered) => {
    takeDeliveredFile(state.held, population, delivered);
  });
  const result = codexToolResultOf(line);
  if (result !== undefined) {
    takeResult(state.held, population, result);
  }
  codexToolUsesOf(line).forEach((use) => {
    takeToolUse(state, line.at, use, 'agent');
  });
}

/** A dollar sign that starts a token, and the lower-case hyphenated name after it: how a prompt invokes a skill. */
const INVOCATION = /(?<![\w$])\$([a-z0-9]+(?:-[a-z0-9]+)*)/gu;

/**
 * Take one message the owner typed: one owner prompt, whatever it names.
 * Each skill it invokes is a command of the one typed line, and each it
 * names with a slash a mention. A dollar token invokes a skill only when its
 * name carries the estate's prefix: a shell variable or a price is neither a
 * skill nor a name that is no skill now.
 */
function takeOwnerMessage(
  state: ScanState,
  source: { readonly promptId: string; readonly at: string },
  text: string,
): void {
  const invoked = new Set([...text.matchAll(INVOCATION)].map((match) => match[1] ?? ''));
  const commands = [...invoked].filter(
    (name) => skillNamed(state.context.population, name).kind !== 'other',
  );
  takeOwnerPrompt(state, source, { commands, mentions: mentionsIn(text) });
}

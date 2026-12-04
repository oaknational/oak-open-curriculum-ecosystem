/**
 * The state one scan of a session record carries, and the steps that move it.
 *
 * @remarks
 * A main record is read as a run of turns. A turn opens with an owner line:
 * the entries one typed line produced, which share a prompt id (a line of
 * stacked commands is one entry per command). What the line asks for is
 * decided over the whole line, so a skill typed as a command and also named
 * in the arguments is one command.
 *
 * Whether a skill's text was read is decided per stretch of the session:
 * from its start, or the compaction before, to the next compaction or the
 * record's end. An ask or a call has its text read when the main agent held
 * it anywhere in the same stretch (`text-held.ts` says how), whatever prompts lie
 * between: an owner who types again mid-turn has not stopped the agent
 * reading, and a compaction has taken the text away. What the owner named
 * in the turn outlives a compaction and ends only with the owner's next line.
 *
 * A sub-agent's entries move none of this. Its tool calls are read as its
 * own, with nothing derived.
 *
 * @packageDocumentation
 */

import type { OwnerWhen, UseLine } from './log-line.js';
import { skillNamed, type SkillPopulation } from './skill-population.js';
import { forgetText, newTextHeld, type TextHeld } from './text-held.js';

/** What a scan is told about the record it reads. */
export interface ScanContext {
  readonly population: SkillPopulation;
  /** The session the record belongs to, as the log names it. */
  readonly session: string;
  /** Whether the record is a sub-agent's: every entry in it is then the sub-agent's. */
  readonly subagentRecord: boolean;
}

/** The owner line a turn opened with, while the turn is open. */
interface OwnerLine {
  readonly promptId: string | undefined;
  readonly when: OwnerWhen;
  /** The skills typed as commands, each with the time of the entry that carried it. */
  readonly commands: Map<string, string>;
  /** The skills named in passing, each with the time of the first entry that named it. */
  readonly mentions: Map<string, string>;
  /** The names met in the line that carry the prefix and are no skill now. */
  readonly notSkillsNow: Set<string>;
}

/** A main agent's skill call whose turn is still open. */
interface PendingCall {
  readonly at: string;
  readonly skill: string;
  readonly prompted: boolean;
}

/** The state of one scan. */
export interface ScanState {
  readonly context: ScanContext;
  readonly events: UseLine[];
  readonly authored: Set<string>;
  readonly notSkillsNow: Map<string, number>;
  readonly seenToolUses: Set<string>;
  /** The skill text the main agent holds since the last compaction. */
  readonly held: TextHeld;
  /** Where in `events` the open stretch's asks and calls lie. */
  readonly undecided: number[];
  /** The skills the owner named in the turn that is open. */
  readonly namedInTurn: Set<string>;
  readonly pendingCalls: PendingCall[];
  line: OwnerLine | undefined;
  compactedSinceOwnerLine: boolean;
  ownerPrompts: number;
  ownerLines: number;
  compactions: number;
}

/**
 * @param context - What the scan is told about its record.
 * @returns The empty state a scan starts from.
 */
export function newScanState(context: ScanContext): ScanState {
  return {
    context,
    events: [],
    authored: new Set(),
    notSkillsNow: new Map(),
    seenToolUses: new Set(),
    held: newTextHeld(),
    undecided: [],
    namedInTurn: new Set(),
    pendingCalls: [],
    line: undefined,
    compactedSinceOwnerLine: false,
    ownerPrompts: 0,
    ownerLines: 0,
    compactions: 0,
  };
}

/**
 * Close the open stretch, at a compaction or the record's end: the open turn
 * closes, and each ask and call learns whether its skill's text was read.
 *
 * @param state - The scan's state.
 */
export function closeStretch(state: ScanState): void {
  closeTurn(state);
  for (const index of state.undecided.splice(0)) {
    const event = state.events[index];
    if (event !== undefined) {
      state.events[index] = { ...event, text_read: state.held.skills.has(event.skill) };
    }
  }
}

/** Add an ask or a call whose `text_read` is set when the stretch closes. */
function pushUndecided(state: ScanState, event: UseLine): void {
  state.undecided.push(state.events.length);
  state.events.push(event);
}

/** Close the open turn: decide what its owner line asked for, and release its calls. */
function closeTurn(state: ScanState): void {
  const line = state.line;
  if (line !== undefined) {
    state.line = undefined;
    for (const [skill, at] of line.commands) {
      pushUndecided(state, ownerAsk(state, line.when, 'command', { skill, at }));
    }
    for (const [skill, at] of line.mentions) {
      if (!line.commands.has(skill)) {
        pushUndecided(state, ownerAsk(state, line.when, 'mention', { skill, at }));
      }
    }
  }
  for (const call of state.pendingCalls.splice(0)) {
    const session = state.context.session;
    pushUndecided(state, { ...call, session, by: 'agent', how: 'call', text_read: false });
  }
}

function ownerAsk(
  state: ScanState,
  when: OwnerWhen,
  how: 'command' | 'mention',
  named: { readonly skill: string; readonly at: string },
): UseLine {
  return {
    at: named.at,
    session: state.context.session,
    by: 'owner',
    how,
    skill: named.skill,
    when,
    text_read: false,
  };
}

/**
 * Take a compaction: the open stretch closes, and the text read so far is gone.
 *
 * @param state - The scan's state.
 */
export function takeCompaction(state: ScanState): void {
  closeStretch(state);
  forgetText(state.held);
  state.compactedSinceOwnerLine = true;
  state.compactions += 1;
}

/**
 * Take one owner prompt: it joins the open owner line when it shares that
 * line's prompt id, and otherwise closes the turn and opens the next.
 *
 * @param state - The scan's state.
 * @param source - The prompt id and time of the entry that carried the prompt.
 * @param prompt - The names the prompt types as commands, and those it mentions.
 */
export function takeOwnerPrompt(
  state: ScanState,
  source: { readonly promptId: string | undefined; readonly at: string },
  prompt: { readonly commands: readonly string[]; readonly mentions: readonly string[] },
): void {
  state.ownerPrompts += 1;
  const line = ownerLineFor(state, source.promptId);
  for (const name of prompt.commands) {
    nameInLine(state, line, line.commands, { name, at: source.at });
  }
  for (const name of prompt.mentions) {
    nameInLine(state, line, line.mentions, { name, at: source.at });
  }
}

function ownerLineFor(state: ScanState, promptId: string | undefined): OwnerLine {
  const open = state.line;
  if (open !== undefined && promptId !== undefined && open.promptId === promptId) {
    return open;
  }
  closeTurn(state);
  state.namedInTurn.clear();
  const line: OwnerLine = {
    promptId,
    when: whenOfNextLine(state),
    commands: new Map(),
    mentions: new Map(),
    notSkillsNow: new Set(),
  };
  state.line = line;
  state.ownerLines += 1;
  state.compactedSinceOwnerLine = false;
  return line;
}

function whenOfNextLine(state: ScanState): OwnerWhen {
  if (state.ownerLines === 0) {
    return 'first';
  }
  return state.compactedSinceOwnerLine ? 'after-compaction' : 'later';
}

function nameInLine(
  state: ScanState,
  line: OwnerLine,
  into: Map<string, string>,
  named: { readonly name: string; readonly at: string },
): void {
  const skill = skillNamed(state.context.population, named.name);
  if (skill.kind === 'skill') {
    state.namedInTurn.add(skill.id);
    if (!into.has(skill.id)) {
      into.set(skill.id, named.at);
    }
  } else if (skill.kind === 'not-a-skill-now' && !line.notSkillsNow.has(skill.name)) {
    line.notSkillsNow.add(skill.name);
    countNotSkillNow(state, skill.name);
  }
}

/**
 * Count one meeting of a name that carries the prefix and is no skill now.
 *
 * @param state - The scan's state.
 * @param name - The name as it was typed or called.
 */
export function countNotSkillNow(state: ScanState, name: string): void {
  state.notSkillsNow.set(name, (state.notSkillsNow.get(name) ?? 0) + 1);
}

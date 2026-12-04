/**
 * The counts a set of use lines comes to: the ones a reader acts on.
 *
 * @remarks
 * Pure: lines in, counts out. How often the owner asked for the skill and how
 * often its text then went unread, how often the agent reached for it
 * unasked, and how often its text was read at all.
 *
 * @packageDocumentation
 */

import type { UseLine } from './log-line.js';

/** The counts of one row. */
export interface UseCounts {
  /** Owner asks: typed commands and mentions. */
  readonly ownerAsks: number;
  /** Of the owner asks, those after which the main agent did not read the skill's text. */
  readonly ownerAsksTextNotRead: number;
  /** Of the owner asks, those made mid-session: neither the first of the session nor the first after a compaction. */
  readonly ownerAsksLater: number;
  /** The main agent's calls in a turn where the owner had not named the skill. */
  readonly callsUnprompted: number;
  /** The main agent's calls in a turn where the owner had named the skill. */
  readonly callsPrompted: number;
  /** The main agent's reads of the skill's text. */
  readonly agentReads: number;
  /** The main agent's shell commands over the skill's text. */
  readonly agentShell: number;
  /** Every line of a sub-agent: its calls, reads and shell commands. */
  readonly subagentLines: number;
}

type Tally = { -readonly [Count in keyof UseCounts]: UseCounts[Count] };

function emptyTally(): Tally {
  return {
    ownerAsks: 0,
    ownerAsksTextNotRead: 0,
    ownerAsksLater: 0,
    callsUnprompted: 0,
    callsPrompted: 0,
    agentReads: 0,
    agentShell: 0,
    subagentLines: 0,
  };
}

/**
 * Count the use a set of lines records.
 *
 * @param lines - Log lines, of one skill or of several.
 * @returns The counts.
 */
export function countUse(lines: readonly UseLine[]): UseCounts {
  const tally = emptyTally();
  for (const line of lines) {
    if (line.by === 'subagent') {
      tally.subagentLines += 1;
    } else if (line.by === 'owner') {
      tallyAsk(tally, line);
    } else {
      tallyAgent(tally, line);
    }
  }
  return tally;
}

function tallyAsk(tally: Tally, line: UseLine): void {
  tally.ownerAsks += 1;
  if (line.text_read === false) {
    tally.ownerAsksTextNotRead += 1;
  }
  if (line.when === 'later') {
    tally.ownerAsksLater += 1;
  }
}

function tallyAgent(tally: Tally, line: UseLine): void {
  if (line.how === 'read') {
    tally.agentReads += 1;
  } else if (line.how === 'shell') {
    tally.agentShell += 1;
  } else if (line.how === 'call') {
    tally[line.prompted === true ? 'callsPrompted' : 'callsUnprompted'] += 1;
  }
}

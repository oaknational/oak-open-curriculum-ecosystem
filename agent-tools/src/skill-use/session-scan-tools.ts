/**
 * How one scan takes a tool call: a skill call, a read or a shell command
 * over a skill's text, or an edit of a skill's file.
 *
 * @remarks
 * The main agent's call waits for its turn to close, when whether the skill's
 * text was read is decided (see `session-scan-state.ts`). Its reads count
 * towards that, and so does a shell command that prints the text (`cat`,
 * `head` and the like); a shell command that only names the path is a
 * `shell` line and no read. A read or a print of an adapter file counts
 * only when what came back was the skill's text (see `text-held.ts`). A sub-agent's calls and reads are lines at once, with nothing
 * derived, and its reads serve no one's ask. An edit is no line: it marks the
 * skill as one the record worked on.
 *
 * @packageDocumentation
 */

import type { ToolUse } from './entry.js';
import type { UseHow } from './log-line.js';
import { countNotSkillNow, type ScanState } from './session-scan-state.js';
import {
  skillNamed,
  skillsInPaths,
  skillsPrintedBy,
  skillsShownInPaths,
} from './skill-population.js';
import { takeShown } from './text-held.js';

/**
 * Take one tool call, unless the record has already shown it.
 *
 * @param state - The scan's state.
 * @param at - The time of the entry that carried the call.
 * @param use - The tool call.
 * @param by - Whose call it is: the main agent's or a sub-agent's.
 */
export function takeToolUse(
  state: ScanState,
  at: string,
  use: ToolUse,
  by: 'agent' | 'subagent',
): void {
  if (alreadySeen(state, use.id)) {
    return;
  }
  if (use.kind === 'call') {
    takeCall(state, at, use.text, by);
    return;
  }
  const skills = skillsInPaths(state.context.population, use.text);
  if (use.kind === 'edit') {
    skills.forEach((skill) => state.authored.add(skill));
    return;
  }
  takeTextUse(state, { at, by, how: use.kind }, skills);
  if (by === 'agent') {
    // The Read tool always shows the file; a shell command only when it prints it.
    const population = state.context.population;
    const shown = use.kind === 'read' ? skillsShownInPaths : skillsPrintedBy;
    takeShown(state.held, use.id, shown(population, use.text));
  }
}

function alreadySeen(state: ScanState, id: string | undefined): boolean {
  if (id === undefined) {
    return false;
  }
  if (state.seenToolUses.has(id)) {
    return true;
  }
  state.seenToolUses.add(id);
  return false;
}

function takeCall(state: ScanState, at: string, name: string, by: 'agent' | 'subagent'): void {
  const skill = skillNamed(state.context.population, name);
  if (skill.kind === 'not-a-skill-now') {
    countNotSkillNow(state, skill.name);
  }
  if (skill.kind !== 'skill') {
    return;
  }
  if (by === 'agent') {
    state.pendingCalls.push({ at, skill: skill.id, prompted: state.namedInTurn.has(skill.id) });
    return;
  }
  state.events.push({ at, session: state.context.session, by, how: 'call', skill: skill.id });
}

function takeTextUse(
  state: ScanState,
  use: { readonly at: string; readonly by: 'agent' | 'subagent'; readonly how: UseHow },
  skills: readonly string[],
): void {
  for (const skill of skills) {
    state.events.push({
      at: use.at,
      session: state.context.session,
      by: use.by,
      how: use.how,
      skill,
    });
  }
}

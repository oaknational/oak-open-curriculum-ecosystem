/**
 * The skills whose text the main agent holds in the open stretch of a
 * session, and the ways a skill's text comes to be held.
 *
 * @remarks
 * A stretch runs from the session's start, or the compaction before, to the
 * next compaction or the record's end. Within it the agent holds a skill's
 * text once any of these has happened:
 *
 * - it read the canonical file, or a file beside it in the skill's folder,
 *   with the read tool or a shell command that prints;
 * - the platform delivered the skill's text, when the skill loaded or when
 *   loaded skills were handed back after a compaction, as its text or as its
 *   adapter file, and what it delivered was the text and not the old pointer
 *   to it;
 * - it read or printed a file in the skill's adapter folder, and what came
 *   back was the skill's text and not the old pointer.
 *
 * The last is decided when the call's result arrives, so the call waits by
 * its id. A call that carries no id, a call that failed, and a call whose
 * result the record never holds show no text. One command that prints
 * several adapter files returns them as one text: each file in it is judged
 * on its own and serves the skill its frontmatter names, and a result that
 * cannot be told apart never makes a pointer the text (`skill-text.ts`). A
 * compaction takes everything held away, the waiting calls included.
 *
 * @packageDocumentation
 */

import type { DeliveredSkillText } from './delivered-text.js';
import { skillNamed, skillsInPaths, type SkillPopulation } from './skill-population.js';
import { adapterFilesShownIn, deliveryCarriesSkillText } from './skill-text.js';

/** What the main agent holds in the open stretch. */
export interface TextHeld {
  /** The skills whose text the agent holds. */
  readonly skills: Set<string>;
  /** The calls over adapter files whose results have not arrived: each call's id, and the skills it named. */
  readonly awaited: Map<string, readonly string[]>;
}

/** @returns Nothing held: what a stretch opens with. */
export function newTextHeld(): TextHeld {
  return { skills: new Set(), awaited: new Map() };
}

/**
 * Take the platform's delivery of a loaded skill's text.
 *
 * @param held - What the agent holds.
 * @param population - The current skills.
 * @param delivered - The adapter's name and the text delivered.
 */
export function takeDeliveredText(
  held: TextHeld,
  population: SkillPopulation,
  delivered: DeliveredSkillText,
): void {
  const skill = skillNamed(population, delivered.name);
  if (skill.kind === 'skill' && deliveryCarriesSkillText(delivered.text)) {
    held.skills.add(skill.id);
  }
}

/**
 * Take the platform's delivery of a skill's file, named by its path: the
 * skill holds its text when the file carries the text and not the old
 * pointer to it.
 *
 * @param held - What the agent holds.
 * @param population - The current skills.
 * @param delivered - The file's path and its text.
 */
export function takeDeliveredFile(
  held: TextHeld,
  population: SkillPopulation,
  delivered: { readonly path: string; readonly text: string },
): void {
  const shown = adapterFilesShownIn(delivered.text);
  if (shown.kind === 'files' ? shown.withText.size > 0 : shown.isText) {
    skillsInPaths(population, delivered.path).forEach((skill) => held.skills.add(skill));
  }
}

/**
 * Take the main agent's read, or printing shell command, over skill files.
 *
 * @param held - What the agent holds.
 * @param id - The call's id, when the record gives one.
 * @param shown - The skills whose canonical folder the call showed, and the
 *   skills whose adapter folder it showed.
 */
export function takeShown(
  held: TextHeld,
  id: string | undefined,
  shown: { readonly fromCanonical: readonly string[]; readonly fromAdapter: readonly string[] },
): void {
  shown.fromCanonical.forEach((skill) => held.skills.add(skill));
  if (id !== undefined && shown.fromAdapter.length > 0) {
    held.awaited.set(id, shown.fromAdapter);
  }
}

/**
 * Take what a tool call returned: a waiting call over adapter files learns
 * whether it showed the skill's text.
 *
 * @param held - What the agent holds.
 * @param population - The current skills.
 * @param result - The id of the call the result answers, and what the
 *   call returned; `undefined` when it failed.
 */
export function takeResult(
  held: TextHeld,
  population: SkillPopulation,
  result: { readonly id: string; readonly text: string | undefined },
): void {
  const awaited = held.awaited.get(result.id);
  held.awaited.delete(result.id);
  if (awaited !== undefined && result.text !== undefined) {
    skillsShownBy(population, awaited, result.text).forEach((skill) => held.skills.add(skill));
  }
}

/** The awaited skills whose text a result showed. */
function skillsShownBy(
  population: SkillPopulation,
  awaited: readonly string[],
  text: string,
): readonly string[] {
  const shown = adapterFilesShownIn(text);
  if (shown.kind === 'unsplit') {
    return shown.isText ? awaited : [];
  }
  const withText = new Set<string>();
  for (const name of shown.withText) {
    const skill = skillNamed(population, name);
    if (skill.kind === 'skill') {
      withText.add(skill.id);
    }
  }
  return awaited.filter((skill) => withText.has(skill));
}

/**
 * Take a compaction: nothing is held after it.
 *
 * @param held - What the agent holds.
 */
export function forgetText(held: TextHeld): void {
  held.skills.clear();
  held.awaited.clear();
}
